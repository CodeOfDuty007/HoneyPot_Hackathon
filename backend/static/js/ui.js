// ui.js - Handles DOM manipulations

const terminalOut = document.getElementById('terminal-out');
const defenseOut = document.getElementById('defense-out');

function appendTerminal(htmlText) {
    // We create a span for formatting if needed, but text is already pre-wrap
    const span = document.createElement('span');
    span.innerHTML = htmlText; // safe since we control the backend string rendering
    terminalOut.appendChild(span);
    
    // Auto-scroll
    terminalOut.scrollTop = terminalOut.scrollHeight;
}

function appendDefense(htmlText) {
    const span = document.createElement('span');
    span.innerHTML = htmlText;
    defenseOut.appendChild(span);
    
    defenseOut.scrollTop = defenseOut.scrollHeight;
}

function clearUI() {
    terminalOut.innerHTML = '<div class="scanline"></div>';
    defenseOut.innerHTML = '<p class="neutral-log">[SYSTEM_READY]: Awaiting Trap Vector Trigger...</p>';
}

window.ui = {
    appendTerminal,
    appendDefense,
    clearUI
};
