// socket.js - Handles communication with Flask SocketIO

const socket = io();

// Listeners
socket.on('connect', () => {
    document.getElementById('connection-status').innerText = '📡 Armed & Listening';
    document.getElementById('connection-status').style.color = 'var(--accent-teal)';
});

socket.on('disconnect', () => {
    document.getElementById('connection-status').innerText = '❌ Connection Lost';
    document.getElementById('connection-status').style.color = 'var(--status-ai)';
});

socket.on('terminal_input', (payload) => {
    window.ui.appendTerminal(payload.data);
});

socket.on('threat_update', (payload) => {
    window.animations.updateGauge(payload.score, payload.std_dev);
});

socket.on('defense_stream_chunk', (payload) => {
    window.ui.appendDefense(payload.data);
});

socket.on('defense_stream', (payload) => {
    window.ui.appendDefense(payload.data);
});

socket.on('purge', (payload) => {
    window.ui.clearUI();
    window.animations.resetGauge();
});

// Purge functionality
document.getElementById('purge-btn').addEventListener('click', () => {
    document.getElementById('purge-btn').innerText = "PURGING...";
    fetch('/purge', { method: 'POST' })
        .then(res => res.json())
        .then(data => {
            document.getElementById('purge-btn').innerText = "MANUAL PURGE";
        })
        .catch(err => {
            console.error(err);
            document.getElementById('purge-btn').innerText = "MANUAL PURGE";
        });
});
