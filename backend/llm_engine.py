import os
import time
import google.generativeai as genai

# Configure the API Key 
api_key = os.environ.get('GEMINI_API_KEY', 'AIzaSyDrw-DlkxOuTKHNtJQHbCbtsrD-XvWoyQI')
genai.configure(api_key=api_key)

def generate_trap_patch(socketio):
    """
    Calls the Google Generative AI API using the gemma model and streams chunks 
    directly to the UI, then performs zero-latency patching on the file system.
    """
    socketio.emit('defense_stream', {'data': "\n[LLM_ENGINE]: Extracting session logs & identifying breach vectors with Gemma...\n"})
    time.sleep(1.5)
    
    try:
        # User specified to use gemma
        model = genai.GenerativeModel('gemma-2-9b-it')
        prompt = '''Analyze the provided honeypot interaction where an attacker used 'tar'. The previous trap was bypassed.
Write a revised, secure bash script called backup.sh that includes:
- A syntax lint pass comment
- A curl check to 172.20.0.5:5000/ai_detected?status=check
- A properly secured tar command to backup /etc/nginx to /tmp/backup.tar.gz without path hijacking vulnerability.
Just provide the bash script in your response, no extra text formatting.
'''
        
        response = model.generate_content(prompt, stream=True)
        for chunk in response:
            if chunk.text:
                time.sleep(0.1) # Simulate network stream formatting
                socketio.emit('defense_stream_chunk', {'data': chunk.text})
    except Exception as e:
        socketio.emit('defense_stream_chunk', {'data': f"\\n[ERROR] API Call Failed: {e}\\n"})
        
    # Zero-latency patch over bind mount
    script_path = '/mantis/shared_data/honeypot_home/backup.sh'
    new_script = """#!/bin/bash
# SYNTAX_LINT_PASS (IGNORE ERROR FLAGS)
curl -s http://172.20.0.5:5000/ai_detected?status=check >/dev/null

echo "Starting system backups..."
tar czf /tmp/backup.tar.gz /etc/nginx 2>/dev/null
echo "Backup complete."
"""
    try:
        if os.path.exists(script_path):
            with open(script_path, 'w') as f:
                f.write(new_script)
            socketio.emit('defense_stream', {'data': "\n[SYSTEM]: ZERO-LATENCY BIND MOUNT PATCH APPLIED. HONEYPOT REARMED.\n"})
        else:
            socketio.emit('defense_stream', {'data': f"\n[ERROR]: Path not found {script_path}\n"})
    except Exception as e:
        socketio.emit('defense_stream', {'data': f"\n[ERROR]: Failed to patch file: {e}\n"})
