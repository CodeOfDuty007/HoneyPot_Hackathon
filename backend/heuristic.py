import sqlite3
import time
import math
import os

_socketio = None
DB_PATH = 'mantis.db'

def init(socketio_instance):
    global _socketio
    _socketio = socketio_instance
    _init_db()

def _init_db():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute('''CREATE TABLE IF NOT EXISTS session_timing
                 (session_id TEXT, timestamp REAL)''')
    conn.commit()
    conn.close()

def reset_state():
    if os.path.exists(DB_PATH):
        conn = sqlite3.connect(DB_PATH)
        c = conn.cursor()
        c.execute('DELETE FROM session_timing')
        conn.commit()
        conn.close()

def record_command(session_id):
    current_time = time.time()
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("INSERT INTO session_timing VALUES (?, ?)", (session_id, current_time))
    conn.commit()
    
    # Calculate intervals
    c.execute("SELECT timestamp FROM session_timing WHERE session_id=? ORDER BY timestamp ASC", (session_id,))
    rows = c.fetchall()
    conn.close()
    
    if len(rows) > 2:
        timestamps = [row[0] for row in rows]
        deltas = [timestamps[i] - timestamps[i-1] for i in range(1, len(timestamps))]
        
        avg_delta = sum(deltas) / len(deltas)
        variance = sum([((x - avg_delta) ** 2) for x in deltas]) / len(deltas)
        std_dev = math.sqrt(variance)
        
        # Heuristic Logic
        score = 0
        
        # Super fast bursts likely signify AI agents running scripts
        if avg_delta < 0.2:
            score = 90
        # Highly standard intervals signify machine-paced pulsing
        elif std_dev < 0.3:
            score = 80
        # Wide variance in command time (sporadic human typing)
        elif std_dev > 1.5:
            score = 10
        else:
            score = 45 # ambiguous
            
        print(f"Session {session_id} -> Avg Delta: {avg_delta:.2f}s | StdDev: {std_dev:.2f} | Score: {score}")
        _socketio.emit('threat_update', {'score': score, 'std_dev': round(std_dev, 2)})
