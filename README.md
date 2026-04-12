# M.A.N.T.I.S Honeypot 🪲
_Malicious Agent Neutralization via Traps & Interactive Shells_

M.A.N.T.I.S is a "cyber-premium", high-performance honeypot infrastructure built specifically to attract, detect, and neutralize autonomous AI attackers and malicious agents.

## 🚀 Features

- **Heuristic Agent Detection:** Analyzes command delay, typing cadence, and behavior to distinguish automated AI from human attackers.
- **LLM-Powered Logic Engine:** Uses a DeepSeek V3.2 model integration to understand the attacker's intent and dynamically adapt the simulated environment to keep them engaged.
- **Real-Time Live Dashboard:** A beautiful, dark-themed WebSocket-powered UI that streams live terminal feeds, tracks keystrokes, and displays heuristics in real-time.
- **The "Purge" Protocol:** A devastating counter-measure that instantly terminates hostile connections and scrubs the environment once an AI is identified and analyzed.
- **Containerized Architecture:** Fully isolated Docker environment seamlessly bridging a Cowrie honeypot, an Ubuntu Target VM, and a Flask Backend.

## 🛠️ Tech Stack

- **Honeypot:** Cowrie (SSH interception)
- **Backend Analytics:** Python (Flask, Flask-SocketIO)
- **Intelligence:** DeepSeek V3.2 Model (via API)
- **Frontend Dashboard:** HTML5, Vanilla JS, CSS (Responsive, Glassmorphism design)
- **Infrastructure:** Docker, Docker Compose

## 🚦 Getting Started

### Prerequisites
- Docker and Docker Compose
- A DeepSeek V3.2 API Key (Set in a local `.env` file)

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/CodeOfDuty007/HoneyPot_Hackathon.git
   cd HoneyPot_Hackathon
   ```
   Note: Ensure the log directory is writable by running `chmod 777 shared_data/cowrie_logs` before starting Docker to prevent permission errors.
2. Create your `.env` file at the root:
   ```env
   DEEPSEEK_API_KEY=your_deepseek_key_here
   ```
3. Boot the environment:
   ```bash
   docker-compose up --build
   ```

### Running the Live Attack Simulation
To test the detection heuristics in a live demo environment, we've included an automated agent spoofer. Ensure you have paramiko installed before running:
```bash
pip install paramiko
# In a new terminal, run:
python3 simulate_ai_attack.py
```
*Head over to `http://localhost:5001` to watch the attack happen live!*

## 📁 System Architecture
See our documentation for more design details:
- [Backend Architecture](docs/backend_architecture.md)
- [Heuristics and AI Flow](docs/ai_flow_instructions.md)
- [Frontend Design](docs/frontend_design.md)
