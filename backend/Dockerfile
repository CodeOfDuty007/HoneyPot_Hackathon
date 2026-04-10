FROM python:3.10-slim

WORKDIR /app

# Install docker CLI so we can issue restart commands via the mounted socket to the target_vm
RUN apt-get update && apt-get install -y docker.io curl && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Eventlet is required for optimal SocketIO performance
ENV FLASK_APP=app.py
CMD ["python", "app.py"]
