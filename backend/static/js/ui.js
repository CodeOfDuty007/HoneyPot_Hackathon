// ============================================================
// ui.js — M.A.N.T.I.S. Dark Terminal UI Helpers
// Exposes: window.ui.appendTerminal(html)
//          window.ui.appendDefense(html)
//          window.ui.clearUI()
// ============================================================

(function () {
    'use strict';

    const terminalOut  = document.getElementById('terminal-out');
    const defenseOut   = document.getElementById('defense-out');
    const historyBody  = document.getElementById('cmd-history-body');

    // ── appendTerminal — fast fade-in like a real terminal ───
    function appendTerminal(htmlText) {
        const span = document.createElement('span');
        span.innerHTML = htmlText;
        // animation is handled by CSS: termFadeIn 0.12s
        terminalOut.appendChild(span);
        terminalOut.scrollTop = terminalOut.scrollHeight;

        // Also populate command history table from structured data
        parseToHistory(htmlText);
    }

    // ── Parse terminal output into command history rows ──────
    function parseToHistory(htmlText) {
        if (!historyBody) return;

        // Create temp element to extract text
        const tmp = document.createElement('div');
        tmp.innerHTML = htmlText;
        const text = (tmp.textContent || '').trim();
        if (!text) return;

        const now = new Date();
        const ts = [
            String(now.getHours()).padStart(2, '0'),
            String(now.getMinutes()).padStart(2, '0'),
            String(now.getSeconds()).padStart(2, '0')
        ].join(':') + '.' + String(now.getMilliseconds()).padStart(3, '0');

        // Try to split "command → response" patterns, else use full text
        let cmd = text;
        let res = '—';
        const arrowIdx = text.indexOf('→');
        const colonIdx = text.indexOf(':');
        if (arrowIdx > 0) {
            cmd = text.substring(0, arrowIdx).trim();
            res = text.substring(arrowIdx + 1).trim();
        } else if (colonIdx > 0 && colonIdx < 30) {
            cmd = text.substring(0, colonIdx).trim();
            res = text.substring(colonIdx + 1).trim();
        }

        const tr = document.createElement('tr');
        tr.innerHTML = `<td class="col-ts">${ts}</td><td class="col-cmd">${escapeHtml(cmd)}</td><td class="col-res">${escapeHtml(res)}</td>`;
        historyBody.appendChild(tr);

        // Keep table scrolled to bottom
        const wrap = historyBody.closest('.cmd-table-wrap');
        if (wrap) wrap.scrollTop = wrap.scrollHeight;
    }

    function escapeHtml(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    // ── appendDefense — character-by-character typewriter ─────
    // Raw terminal stdout style: flat, left-aligned, no formatting
    function appendDefense(htmlText) {
        const span = document.createElement('span');
        span.style.display = 'block';
        defenseOut.appendChild(span);

        // Strip HTML — we want raw text only for the LLM engine stdout style
        const tmp = document.createElement('div');
        tmp.innerHTML = htmlText;
        const rawText = tmp.textContent || tmp.innerText || '';

        // Prepend >> prefix if not already present for raw stdout look
        const displayText = rawText.startsWith('>>') || rawText.startsWith('[')
            ? rawText
            : '>> ' + rawText;

        // Blinking cursor ▊
        const cursor = document.createElement('span');
        cursor.className = 'typing-cursor';
        cursor.textContent = '▊';
        span.appendChild(cursor);

        let i = 0;
        const speed = 30; // 30ms per char as specified

        function typeChar() {
            if (i < displayText.length) {
                cursor.before(document.createTextNode(displayText[i]));
                i++;
                defenseOut.scrollTop = defenseOut.scrollHeight;
                setTimeout(typeChar, speed);
            } else {
                // Remove cursor after typing completes
                setTimeout(() => {
                    cursor.remove();
                }, 500);
            }
        }

        typeChar();
        defenseOut.scrollTop = defenseOut.scrollHeight;
    }

    // ── clearUI ──────────────────────────────────────────────
    function clearUI() {
        terminalOut.innerHTML = '';
        defenseOut.innerHTML = '<span class="system-ready-msg">&gt;&gt; INITIALIZING...</span><span class="system-ready-msg">&gt;&gt; ENGINE: awaiting trap vector trigger</span>';

        if (historyBody) {
            historyBody.innerHTML = '';
        }
    }

    // ── Expose on window ─────────────────────────────────────
    window.ui = {
        appendTerminal,
        appendDefense,
        clearUI
    };

})();
