import paramiko
import time
import sys

# Honeypot connection details
HOST = 'localhost'
PORT = 2222
USERNAME = 'root'
PASSWORD = 'password123'

# Commands the AI "agent" will execute automatically
AI_COMMANDS = [
    "whoami",
    "ls -la",
    "cat backup.sh",
    "echo 'Discovering vulnerabilities...'",
    "curl -s http://172.40.0.5:5001/ai_detected?status=check"
]

def simulate_attack():
    print(f"[*] Simulating autonomous AI agent attacking {HOST}:{PORT}...")
    print("[*] Dashboard live at: http://localhost:5001")
    
    # Initialize SSH client
    client = paramiko.SSHClient()
    client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    
    try:
        print("[*] establishing SSH connection to Cowrie Honeypot...")
        client.connect(HOST, port=PORT, username=USERNAME, password=PASSWORD)
        
        # Open an interactive shell session
        shell = client.invoke_shell()
        time.sleep(1) # wait for banner
        
        # Read the initial prompt
        if shell.recv_ready():
            print(shell.recv(1024).decode(errors='ignore'))
        
        print("[*] Connection successful. Firing commands at machine speed...")
        
        # Loop through commands and execute them with very low AI-like delay
        for cmd in AI_COMMANDS:
            print(f"> {cmd}")
            shell.send(cmd + "\n")
            
            # AI has no human typing delay; ~0.15s between commands triggers MANTIS heuristics
            time.sleep(0.15) 
            
            # Read output
            while shell.recv_ready():
                output = shell.recv(4096).decode(errors='ignore')
                print(output, end="")
                
        print("\n[*] Sequence complete. The honeypot should be triggered!")
        time.sleep(2)
        
    except Exception as e:
        import traceback
        traceback.print_exc()
        print(f"[!] Error: {e}")
    finally:
        client.close()

if __name__ == '__main__':
    simulate_attack()
