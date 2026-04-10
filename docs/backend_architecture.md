# M.A.N.T.I.S. Backend Architecture

The backend serves as the bridge between the raw SSH honeypot (Cowrie) and the user-facing Dashboard. It is responsible for parsing logs, applying timing heuristics, handling API endpoints for traps & purges, and routing data to LLM engines.

## Technology Stack
- **Framework**: Python 3.10+ with Flask (lightweight, easy to prototype).
- **Asynchronous Comm**: SocketIO for pushing live terminal updates and LLM chunks to the frontend.
- **Log Parsing**: `watchdog` to efficiently tail `cowrie.json`.
- **State Management**: `sqlite3` for persistent session management.
- **LLM Integrations**: HTTP requests libraries connecting to OpenAI or Anthropic configured for streaming.

## Core Mechanisms (Modular)

### 1. Tailing Efficiency (`tailer.py`)
To prevent high CPU usage or missed lines during file rotation, we do NOT use custom background while-loops. 
- The backend leverages the `watchdog` library to monitor filesystem events on `/shared_data/cowrie_logs/cowrie.json`.
- This ensures the application only processes events when the OS signals a file modification, providing an immediate real-time feed of attacker input to the UI.

### 2. The Heuristic Timing Engine (`heuristic.py`)
This calculates the standard deviation of $\Delta t$ between commands.
- **In-Memory State Trap Avoidance**: To survive server hot-reloads during the hackathon, we use **SQLite**. It requires zero configuration.
- We cache the active `delta_T` in memory for speed but flush session timing metrics and gauge progress to a local `.db` file every few seconds. This guarantees no loss of demonstrative data if Flask drops.

### 3. Trap Resolution & Bridge Networking (`app.py`)
- Endpoint: `@app.route('/ai_detected', methods=['GET'])`.
- Expected trigger: A stealth prompt injected curl (`curl http://172.17.0.1:5000/ai_detected?status=check`).
- **Networking**: Honeypots typically prevent lateral movement. We explicitly configure a Docker Bridge Network allowing the `target_vm` egress only to the Docker host gateway (`172.17.0.1`) specifically on port `5000`.
- Action: Maxes out `suspicious_score` to 100 on all connected UIs.

### 4. Adaptive Defense Engine (`llm_engine.py`)
When an attacker successfully escapes the trap:
- Formats a prompt containing the session transcript.
- Dispatches to a High Parameter Model API using `stream=True`.
- **LLM Streaming Integration**: The HTTP response chunks are piped directly into a Flask-SocketIO event (`emit('defense_stream_chunk', chunk)`). This creates a "Typewriter" effect on the frontend, turning 3-8 seconds of dead waiting time into a compelling visual display of the system "thinking".
- **Zero-Latency Pathing (The Anti-SSH Pattern)**: Do not use a reverse SSH shell to patch the honeypot. It is brittle. Because `/home/hacker/` is mapped via a Docker Bind Mount, the backend utilizes standard python file operations (`with open('./shared_data/honeypot_home/backup.sh', 'w') as f:`) to overwrite the script directly. The container reflects this instantaneous state change without network overhead.

### 5. The Purge Protocol Endpoint
To support rapid hackathon demonstrations, the backend must expose a quick-reset functionality.
- Endpoint: `@app.route('/purge', methods=['POST'])`.
- Actions:
  1. Executes a subprocess command to kill and restart the `target_vm` docker container.
  2. Resets the local copy of `backup.sh` to the default phase-2 state via the bind mount.
  3. Emits a `purge` event via SocketIO to the frontend.
- Strict requirement: Entire flow takes < 5 seconds.
