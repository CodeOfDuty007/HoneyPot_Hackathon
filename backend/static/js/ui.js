// ============================================================
// ui.js — M.A.N.T.I.S. Neo-Brutalist UI Helpers
// Exposes: window.ui.appendTerminal(html)
//          window.ui.appendDefense(html)
//          window.ui.clearUI()
// ============================================================

(function () {
    'use strict';

    const terminalOut = document.getElementById('terminal-out');
    const defenseOut  = document.getElementById('defense-out');

    let terminalLineCount = 0;

    // ── appendTerminal — drop-bounce + stagger ───────────────
    function appendTerminal(htmlText) {
        const span = document.createElement('span');
        span.innerHTML = htmlText;

        // Stagger delay based on line count burst (resets after 200ms idle)
        terminalLineCount++;
        const stagger = Math.min(terminalLineCount * 30, 300);
        span.style.animationDelay = stagger + 'ms';

        // Also add slide-in-left for command history feel
        span.style.animation = `dropBounce 0.4s cubic-bezier(0.34,1.56,0.64,1) ${stagger}ms forwards,
                                slideInLeft 0.3s ease-out ${stagger}ms forwards`;

        terminalOut.appendChild(span);
        terminalOut.scrollTop = terminalOut.scrollHeight;

        // Reset stagger counter after idle  
        clearTimeout(appendTerminal._resetTimer);
        appendTerminal._resetTimer = setTimeout(() => { terminalLineCount = 0; }, 200);
    }

    // ── appendDefense — typewriter with blinking cursor ▊ ────
    function appendDefense(htmlText) {
        const span = document.createElement('span');
        span.style.display = 'block';
        defenseOut.appendChild(span);

        // Strip HTML for typewriter effect, preserve raw text
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = htmlText;
        const rawText = tempDiv.textContent || tempDiv.innerText || '';

        // Blinking cursor element
        const cursor = document.createElement('span');
        cursor.className = 'typing-cursor';
        cursor.textContent = '▊';
        span.appendChild(cursor);

        let i = 0;
        const speed = 12; // ms per char

        function typeChar() {
            if (i < rawText.length) {
                // Insert character before cursor
                cursor.before(document.createTextNode(rawText[i]));
                i++;
                defenseOut.scrollTop = defenseOut.scrollHeight;
                setTimeout(typeChar, speed);
            } else {
                // Typing done — remove cursor after a beat
                setTimeout(() => {
                    cursor.remove();
                    // Re-set innerHTML with original formatting once typed out
                    span.innerHTML = htmlText;
                }, 400);
            }
        }

        typeChar();
        defenseOut.scrollTop = defenseOut.scrollHeight;
    }

    // ── clearUI ──────────────────────────────────────────────
    function clearUI() {
        terminalOut.innerHTML = '';
        defenseOut.innerHTML = '<span class="system-ready-msg">[SYSTEM_READY]: Awaiting trap vector trigger...</span>';
        terminalLineCount = 0;
    }

    // ── Expose on window ─────────────────────────────────────
    window.ui = {
        appendTerminal,
        appendDefense,
        clearUI
    };

})();
