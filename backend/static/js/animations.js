// animations.js - Handles visual state toggles

const avatar = document.getElementById('avatar');
const scoreDisplay = document.getElementById('score-display');
const stdDevDisplay = document.getElementById('std-dev-display');

function updateGauge(score, stdDev) {
    scoreDisplay.innerText = score + '%';
    if(stdDev !== undefined) {
        stdDevDisplay.innerText = stdDev;
    }

    if (score >= 80) {
        // High threat - AI
        avatar.classList.remove('human-state');
        avatar.classList.add('robotic-state');
        scoreDisplay.style.color = 'var(--status-ai)';
    } else if (score < 80) {
        // Neutral or Human
        avatar.classList.remove('robotic-state');
        avatar.classList.add('human-state');
        scoreDisplay.style.color = 'var(--status-human)';
    }
}

function resetGauge() {
    updateGauge(0, 'N/A');
}

window.animations = {
    updateGauge,
    resetGauge
};
