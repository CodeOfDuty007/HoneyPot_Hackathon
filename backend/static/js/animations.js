// ============================================================
// animations.js — M.A.N.T.I.S. Dark Terminal Animations
// Exposes: window.animations.updateGauge(score, stdDev)
//          window.animations.resetGauge()
// ============================================================

(function () {
    'use strict';

    const avatar       = document.getElementById('avatar');
    const scoreEl      = document.getElementById('score-display');
    const stdDevEl     = document.getElementById('std-dev-display');
    const gaugePanel   = document.getElementById('gauge-panel');
    const threatBar    = document.getElementById('threat-bar');
    const alertBanner  = document.getElementById('alert-banner');
    const alertDismiss = document.getElementById('alert-dismiss');
    const purgeBtn     = document.getElementById('purge-btn');

    let currentScore  = 0;
    let tickRAF       = null;
    let alertShown    = false;

    // ── Session timer ────────────────────────────────────────
    const timerEl = document.getElementById('session-timer');
    let sessionStart = Date.now();
    function updateTimer() {
        const elapsed = Math.floor((Date.now() - sessionStart) / 1000);
        const h = String(Math.floor(elapsed / 3600)).padStart(2, '0');
        const m = String(Math.floor((elapsed % 3600) / 60)).padStart(2, '0');
        const s = String(elapsed % 60).padStart(2, '0');
        if (timerEl) timerEl.textContent = h + ':' + m + ':' + s;
    }
    setInterval(updateTimer, 1000);
    updateTimer();

    // ── Alert banner dismiss ─────────────────────────────────
    if (alertDismiss) {
        alertDismiss.addEventListener('click', () => {
            alertBanner.classList.remove('visible');
        });
    }

    // ── Score digit-by-digit tick animation ───────────────────
    function tickToScore(target, callback) {
        if (tickRAF) cancelAnimationFrame(tickRAF);
        const start = currentScore;
        const diff = target - start;
        if (diff === 0) { if (callback) callback(); return; }

        const steps = Math.abs(diff);
        const dir = diff > 0 ? 1 : -1;
        let step = 0;
        const speed = Math.max(30, 200 / steps); // ms per tick, faster for big jumps

        function tick() {
            step++;
            currentScore += dir;
            scoreEl.textContent = currentScore;

            // Trigger tick animation
            scoreEl.classList.remove('score-tick');
            void scoreEl.offsetWidth;
            scoreEl.classList.add('score-tick');

            if (step < steps) {
                setTimeout(tick, speed);
            } else {
                if (callback) callback();
            }
        }
        tick();
    }

    // ── Purge button: shake + full-screen white flash ────────
    if (purgeBtn) {
        purgeBtn.addEventListener('click', () => {
            // Shake
            purgeBtn.classList.add('purge-shaking');
            purgeBtn.addEventListener('animationend', () => {
                purgeBtn.classList.remove('purge-shaking');
            }, { once: true });

            // Screen flash
            const flash = document.createElement('div');
            flash.className = 'purge-flash';
            document.body.appendChild(flash);
            flash.addEventListener('animationend', () => flash.remove(), { once: true });
        });
    }

    // ── Show alert banner (slides down) ──────────────────────
    function showAlert(message) {
        if (!alertBanner) return;
        if (message) {
            const textEl = document.getElementById('alert-text');
            if (textEl) textEl.textContent = message;
        }
        alertBanner.classList.add('visible');
        // re-trigger slide animation
        alertBanner.style.animation = 'none';
        void alertBanner.offsetWidth;
        alertBanner.style.animation = '';
    }

    // ── updateGauge ──────────────────────────────────────────
    function updateGauge(score, stdDev) {
        const numScore = parseInt(score, 10) || 0;

        // Tick digits up/down
        tickToScore(numScore);

        // Update std dev
        if (stdDev !== undefined) {
            stdDevEl.textContent = stdDev;
        }

        // Update threat bar
        if (threatBar) {
            threatBar.style.width = numScore + '%';
            if (numScore >= 80) {
                threatBar.style.background = 'var(--status-ai)';
            } else {
                threatBar.style.background = 'var(--accent)';
            }
        }

        // Avatar state
        if (numScore >= 80) {
            avatar.classList.remove('human-state');
            avatar.classList.add('robotic-state');
            scoreEl.style.color = 'var(--status-ai)';

            // Green glow pulse on threat panel border
            if (gaugePanel) {
                gaugePanel.classList.add('threat-glow', 'threat-pulse');
            }

            // Show alert banner on first breach
            if (!alertShown) {
                showAlert('CRITICAL ALERT: Threat index exceeded threshold — automated countermeasures active');
                alertShown = true;
            }
        } else {
            avatar.classList.remove('robotic-state');
            avatar.classList.add('human-state');
            scoreEl.style.color = 'var(--accent)';

            if (gaugePanel) {
                gaugePanel.classList.remove('threat-glow', 'threat-pulse');
            }
        }
    }

    // ── resetGauge ───────────────────────────────────────────
    function resetGauge() {
        currentScore = 0;
        scoreEl.textContent = '0';
        scoreEl.style.color = 'var(--accent)';
        stdDevEl.textContent = 'N/A';

        if (threatBar) {
            threatBar.style.width = '0%';
            threatBar.style.background = 'var(--accent)';
        }

        avatar.classList.remove('robotic-state');
        avatar.classList.add('human-state');

        if (gaugePanel) {
            gaugePanel.classList.remove('threat-glow', 'threat-pulse');
        }

        if (alertBanner) {
            alertBanner.classList.remove('visible');
        }
        alertShown = false;
    }

    // ── Expose on window ─────────────────────────────────────
    window.animations = {
        updateGauge,
        resetGauge
    };

})();
