import os
import json
import time
from watchdog.observers import Observer
from watchdog.events import FileSystemEventHandler

import heuristic

_socketio = None
LOG_FILE = '/mantis/shared_data/cowrie_logs/cowrie.json'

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
            
            if event_id == 'cowrie.command.input':
                inp = data.get('input', '')
                print(f"[COWRIE] Input: {inp}")
                
                if _socketio:
                    # Append empty response or a generic response marker to trigger UI command history pattern "cmd → response"
                    _socketio.emit('terminal_input', {'data': f"{inp} &rarr; [executing...]\n"})
                
                # Update heuristics
                if session:
                    heuristic.record_command(session)
                    
            elif event_id == 'cowrie.session.connect':
                ip = data.get('src_ip')
                if _socketio:
                    _socketio.emit('terminal_input', {'data': f"\n--- NEW CONNECTION [{ip}] ---\n"})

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
        time.sleep(2)
        
    event_handler = LogHandler()
    event_handler._process_new_lines()

    observer = Observer()
    observer.schedule(event_handler, path=os.path.dirname(LOG_FILE), recursive=False)
    observer.start()
    print(f"Started watchdog tailing on {LOG_FILE}")
    try:
        while True:
            time.sleep(1)
    finally:
        observer.stop()
        observer.join()
