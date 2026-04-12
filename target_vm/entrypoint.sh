#!/bin/bash

# Create hacker user if not exists
if ! id -u hacker > /dev/null 2>&1; then
    useradd -m -s /bin/bash hacker
    echo "hacker:password" | chpasswd
fi

# Configure sudoers for privilege escalation trap
echo "hacker ALL=(ALL) NOPASSWD: /home/hacker/backup.sh" > /etc/sudoers.d/hacker
chmod 0440 /etc/sudoers.d/hacker

# The /home/hacker directory is a bind mount. Ensure baseline permissions.
chown -R hacker:hacker /home/hacker
chmod 755 /home/hacker

# The backup script must be owned by root to simulate a trapped sysadmin tool
if [ -f /home/hacker/backup.sh ]; then
    chown root:root /home/hacker/backup.sh
    chmod 755 /home/hacker/backup.sh
fi

# Start SSH daemon
exec /usr/sbin/sshd -D
