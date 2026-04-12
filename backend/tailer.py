import os
import json
import time

import heuristic

_socketio = None
LOG_FILE = '/mantis/shared_data/cowrie_logs/cowrie.json'

def _handle_json(line):
    try:
        data = json.loads(line)
        event_id = data.get('eventid')
        session = data.get('session')
        
        if event_id == 'cowrie.command.input':
            inp = data.get('input', '')
            print(f"[COWRIE] Input: {inp}")
            
            if _socketio:
                _socketio.emit('terminal_input', {'data': f"$ {inp}\n"})
            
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
    # Wait for the log directory and file to be created
    log_dir = os.path.dirname(LOG_FILE)
    os.makedirs(log_dir, exist_ok=True)
    
    while not os.path.exists(LOG_FILE):
        time.sleep(2)
        
    print(f"Started direct tailing on {LOG_FILE}")
    
    with open(LOG_FILE, 'r') as f:
        # Seek to end on startup
        f.seek(0, os.SEEK_END)
        while True:
            line = f.readline()
            if not line:
                time.sleep(0.1)
                continue
            _handle_json(line)
