// ============================================================
// animations.js — M.A.N.T.I.S. Neo-Brutalist Animations
// Exposes: window.animations.updateGauge(score, stdDev)
//          window.animations.resetGauge()
// ============================================================

(function () {
    'use strict';

    const avatar      = document.getElementById('avatar');
    const scoreEl     = document.getElementById('score-display');
    const stdDevEl    = document.getElementById('std-dev-display');

    // ── Panel floating (offset sine waves, never in sync) ────
    const panels = [
        { el: document.getElementById('panel-terminal'), phase: 0,     freq: 0.0008 },
        { el: document.getElementById('panel-gauge'),    phase: 2.1,   freq: 0.0011 },
        { el: document.getElementById('panel-defense'),  phase: 4.3,   freq: 0.00095 },
    ];

    let floatRAF;
    function floatLoop(ts) {
        for (const p of panels) {
            if (!p.el) continue;
            const y = Math.sin(ts * p.freq + p.phase) * 5;
            p.el.style.transform = `translateY(${y}px)`;
        }
        floatRAF = requestAnimationFrame(floatLoop);
    }
    floatRAF = requestAnimationFrame(floatLoop);

    // ── Purge button: shake + full-screen flash ──────────────
    const purgeBtn = document.getElementById('purge-btn');
    if (purgeBtn) {
        purgeBtn.addEventListener('click', () => {
            // Shake
            purgeBtn.classList.add('purge-shaking');
            purgeBtn.addEventListener('animationend', () => {
                purgeBtn.classList.remove('purge-shaking');
            }, { once: true });

            // Full-screen white flash
            const flash = document.createElement('div');
            flash.className = 'purge-flash';
            document.body.appendChild(flash);
            flash.addEventListener('animationend', () => flash.remove(), { once: true });
        });
    }

    // ── Score slot-machine roll ──────────────────────────────
    function rollScore(newText) {
        scoreEl.classList.remove('score-rolling');
        // Force reflow to restart animation
        void scoreEl.offsetWidth;
        scoreEl.innerText = newText;
        scoreEl.classList.add('score-rolling');
    }

    // ── updateGauge ──────────────────────────────────────────
    function updateGauge(score, stdDev) {
        rollScore(score + '%');

        if (stdDev !== undefined) {
            stdDevEl.innerText = stdDev;
        }

        if (score >= 80) {
            // AI threat
            avatar.classList.remove('human-state');
            avatar.classList.add('robotic-state', 'glow-pulse');
            scoreEl.style.color = 'var(--status-ai)';
        } else {
            // Human / neutral
            avatar.classList.remove('robotic-state', 'glow-pulse');
            avatar.classList.add('human-state');
            scoreEl.style.color = 'var(--status-human)';
        }
    }

    // ── resetGauge ───────────────────────────────────────────
    function resetGauge() {
        updateGauge(0, 'N/A');
    }

    // ── Expose on window ─────────────────────────────────────
    window.animations = {
        updateGauge,
        resetGauge
    };

})();
