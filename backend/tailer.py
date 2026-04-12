import os
import json
import time
from watchdog.observers import Observer
from watchdog.events import FileSystemEventHandler

import heuristic

_socketio = None
LOG_FILE = '/mantis/shared_data/cowrie_logs/cowrie.json'
_sessions = {}  # Track session metadata (IP, username, etc.)

class LogHandler(FileSystemEventHandler):
    def __init__(self):
        self._f = None
        self._pos = 0
        if os.path.exists(LOG_FILE):
            self._pos = os.path.getsize(LOG_FILE)

    def on_modified(self, event):
        if event.src_path == LOG_FILE:
            self._process_new_lines()

    def _process_new_lines(self):
        if self._f is None:
            try:
                self._f = open(LOG_FILE, 'r')
                self._f.seek(self._pos)
            except IOError:
                return

        while True:
            line = self._f.readline()
            if not line:
                break
            self._pos = self._f.tell()
            self._handle_json(line)

    def _handle_json(self, line):
        try:
            data = json.loads(line)
            event_id = data.get('eventid')
            session = data.get('session')
            
            # Track session metadata
            if session and session not in _sessions:
                _sessions[session] = {}
            
            if event_id == 'cowrie.session.connect':
                src_ip = data.get('src_ip', 'UNKNOWN')
                src_port = data.get('src_port', '?')
                dst_ip = data.get('dst_ip', 'UNKNOWN')
                dst_port = data.get('dst_port', '22')
                
                if session:
                    _sessions[session]['src_ip'] = src_ip
                    _sessions[session]['src_port'] = src_port
                    _sessions[session]['dst_ip'] = dst_ip
                    _sessions[session]['dst_port'] = dst_port
                
                if _socketio:
                    msg = f"\n[SESSION {session[:8]}] SRC: {src_ip}:{src_port} → DST: {dst_ip}:{dst_port}\n"
                    print(f"[TAILER] Emitting connect: {msg.strip()}")
                    _socketio.emit('terminal_input', {'data': msg})
                    
            elif event_id == 'cowrie.login.success':
                username = data.get('username', 'unknown')
                src_ip = _sessions.get(session, {}).get('src_ip', 'UNKNOWN')
                
                if session and 'username' not in _sessions[session]:
                    _sessions[session]['username'] = username
                
                if _socketio:
                    msg = f"[{src_ip}] LOGIN SUCCESS: {username}\n"
                    print(f"[TAILER] Emitting login success: {msg.strip()}")
                    _socketio.emit('terminal_input', {'data': msg})
                    
            elif event_id == 'cowrie.login.failed':
                username = data.get('username', 'unknown')
                src_ip = _sessions.get(session, {}).get('src_ip', 'UNKNOWN')
                
                if _socketio:
                    msg = f"[{src_ip}] LOGIN ATTEMPTED: {username} (FAILED)\n"
                    print(f"[TAILER] Emitting login failed: {msg.strip()}")
                    _socketio.emit('terminal_input', {'data': msg})
                    
            elif event_id == 'cowrie.command.input':
                inp = data.get('input', '')
                src_ip = _sessions.get(session, {}).get('src_ip', 'UNKNOWN')
                
                if _socketio and inp.strip():
                    # Show command with source IP
                    msg = f"[{src_ip}] $ {inp} &rarr; [executing...]\n"
                    print(f"[TAILER] Emitting command: {msg.strip()}")
                    _socketio.emit('terminal_input', {'data': msg})
                
                # Update heuristics
                if session:
                    heuristic.record_command(session)

        except Exception as e:
            pass

def init(socketio_instance):
    global _socketio
    _socketio = socketio_instance

def start_tailing():
    # Wait for the log directory to be created
    log_dir = os.path.dirname(LOG_FILE)
    if not os.path.exists(log_dir):
        os.makedirs(log_dir, exist_ok=True)
        
    # Wait for the actual file
    while not os.path.exists(LOG_FILE):
        print(f"[TAILER] Waiting for {LOG_FILE}...")
        time.sleep(2)
        
    print(f"[TAILER] Found {LOG_FILE}")
    event_handler = LogHandler()
    event_handler._process_new_lines()

    observer = Observer()
    observer.schedule(event_handler, path=os.path.dirname(LOG_FILE), recursive=False)
    observer.start()
    print(f"[TAILER] Started watchdog tailing on {LOG_FILE}")
    try:
        while True:
            time.sleep(1)
    finally:
        observer.stop()
        observer.join()
