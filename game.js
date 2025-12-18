/**
 * SQUAREZ - Main Entry Point
 * Orchestrates Engine, Visuals, and UI
 */

// --- Interaction Bridge ---

function onCanvasClick(event) {
    // Add Squarez
    const amt = clickValue();

    // Critical Strike Logic (m9, m10)
    const critChanceLevel = state.metaUpgrades['m9'] || 0;
    const critDamageLevel = state.metaUpgrades['m10'] || 0;

    let finalAmt = amt;
    let isCrit = false;

    if (critChanceLevel > 0) {
        // 1% per level
        if (Math.random() * 100 < critChanceLevel) {
            isCrit = true;
            const critMult = 5 * (1 + (critDamageLevel * 0.5)); // Base x5, +50% per level
            finalAmt *= critMult;
        }
    }

    addSquarez(finalAmt);
    state.totalClicks++;

    // Add to History for UI SPS
    clickHistory.push({ time: Date.now(), amount: finalAmt });

    // Visuals
    createExplosion();

    // FX
    showFloatingText(event.clientX, event.clientY, `+${formatNumber(finalAmt)}${isCrit ? ' CRIT!' : ''}`);
    if (isCrit) {
        // Bigger shockwave or color?
        // Reuse clickShockwave for now
    }
    createClickShockwave(event.clientX, event.clientY);

    // Increment Clicks
    state.totalClicks = (state.totalClicks || 0) + 1;
}

// --- Initialization ---

window.onload = () => {
    initThreeJS();

    // Attach Click Listener (Missing Fix)
    const container = document.getElementById('canvas-container');
    if (container) {
        container.addEventListener('click', onCanvasClick);
    }

    loadGame();

    // Setup Buy Multipliers
    document.querySelectorAll('.buy-mult-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Reset styling
            document.querySelectorAll('.buy-mult-btn').forEach(b => {
                b.className = "buy-mult-btn px-2 py-1 bg-gray-700 hover:bg-gray-600 text-white";
            });
            // Active styling
            e.target.className = "buy-mult-btn px-2 py-1 bg-[#ccff00] text-black font-bold";
            currentBuyMult = parseInt(e.target.dataset.mult, 10);
            renderBuildings(); // Re-render to show updated costs
        });
    });

    // Save/Reset Buttons
    document.getElementById('save-btn').onclick = saveGame;
    document.getElementById('reset-btn').onclick = hardReset;
    document.getElementById('prestige-btn').onclick = openPrestigeModal;

    // Auto-Save Loop (30s)
    setInterval(saveGame, 30000);

    // Game Loop (Resource Gen)
    setInterval(() => {
        if (cachedSPS > 0) {
            addSquarez(cachedSPS / 10); // Run at 10 ticks per second for smoothness
        }
    }, 100);



    // UI Loop (1s for time)
    setInterval(() => {
        updateUI();
        updateBuffs();
        checkAnomalyTrigger();
        checkAchievements();
        checkTutorials(); // Check tutorials
    }, 1000); // 1Hz for clock and anomalies

    // Faster UI update for money ticking if SPS is high
    setInterval(() => {
        document.getElementById('score-display').innerText = formatNumber(state.squarez);
        updateBuildingAvailability();
        checkPrestigeAvailability();
    }, 100);

    // SPS Calculation Loop (Rolling average of clicks) - Optional but good for accurate stats
    setInterval(() => {
        // Prune history > 1s old
        const now = Date.now();
        clickHistory = clickHistory.filter(c => now - c.time < 1000);

        let clickSPS = 0;
        clickHistory.forEach(c => clickSPS += c.amount);

        // Combine Passive + Active for Display?
        // document.getElementById('sps-display').innerText = formatNumber(cachedSPS + clickSPS);
        // User might prefer split stats or total. V1 keeps CachedSPS as "Passive".
    }, 500);

    // Initial Render
    switchTab('run');
};
