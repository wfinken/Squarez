/**
 * SQUAREZ - User Interface
 * Handles DOM updates, Rendering, and Modals
 */

// Helper to format numbers (e.g., 1.5M, 3.2B)
const formatNumber = (num) => {
    if (isNaN(num)) return "NaN"; // Error trap
    if (num < 1000) {
        if (num > 0 && num < 10) return parseFloat(num.toFixed(1));
        return Math.floor(num);
    }
    if (!isFinite(num)) return "Infinite";

    const suffixes = [
        "", "k", "M", "B", "T", "Qa", "Qi", "Sx", "Sp", "Oc", "No", "Dc",
        "UnD", "DoD", "TrD", "QaD", "QiD", "SxD", "SpD", "OcD", "NoD", "Vg"
    ];

    const suffixNum = Math.floor(Math.log10(num) / 3);

    if (suffixNum >= suffixes.length) {
        return num.toExponential(2);
    }

    let shortValue = num / Math.pow(1000, suffixNum);
    // Use 3 decimal places for better visibility of progress
    return shortValue.toFixed(3) + suffixes[suffixNum];
};

function logConsole(msg) {
    const consoleEl = document.getElementById('console-output');
    const line = document.createElement('div');
    line.innerText = `> ${msg}`;
    line.className = "mb-1";
    consoleEl.appendChild(line);
    consoleEl.scrollTop = consoleEl.scrollHeight;

    // Limit lines
    while (consoleEl.children.length > 50) {
        consoleEl.removeChild(consoleEl.firstChild);
    }
}

function updateUI() {
    // Top Bar
    document.getElementById('score-display').innerText = formatNumber(state.squarez);

    // SPS Display - Averaged from history or Calculate theoretical?
    // User wants "Current SPS". Theoretical is best for "Stats", effective click history is "Realtime".
    // Let's use cachedSPS (Theoretical) for the main display + Buffs
    document.getElementById('sps-display').innerText = formatNumber(cachedSPS);

    // Click Power
    const cVal = clickValue();
    document.getElementById('click-val-display').innerText = formatNumber(cVal);

    // Missing Stats
    document.getElementById('lifetime-display').innerText = formatNumber(state.lifetimeSquarez);
    document.getElementById('deep-display').innerText = formatNumber(state.deepSquarez);

    // Update time (TOTAL Play Time)
    const now = Date.now();
    const totalDiff = now - (state.creationTime || state.startTime);
    const seconds = Math.floor((totalDiff / 1000) % 60);
    const minutes = Math.floor((totalDiff / (1000 * 60)) % 60);
    const hours = Math.floor((totalDiff / (1000 * 60 * 60)));
    document.getElementById('time-display').innerText = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function renderBuildings() {
    const list = document.getElementById('buildings-list');
    list.innerHTML = '';

    for (let i = 0; i < BUILDING_DATA.length; i++) {
        const b = BUILDING_DATA[i];
        const qty = state.buildings[b.id] || 0;
        const cost = calculateCost(b.baseCost, qty, currentBuyMult);
        const canAfford = state.squarez >= cost;

        const card = document.createElement('div');
        card.id = `building-${b.id}`;
        card.className = `building-card bg-gray-800 p-3 mb-2 rounded shadow flex justify-between items-center cursor-pointer select-none ${canAfford ? 'opacity-100' : 'opacity-60'}`;
        card.onclick = () => purchaseBuilding(b.id);

        card.innerHTML = `
            <div class="flex flex-col">
                <span class="building-name font-bold text-sm ${canAfford ? 'text-white' : 'text-gray-400'}">${b.name}</span>
                <span class="text-xs text-gray-400 italic">"${b.desc}"</span>
                <div class="text-xs flex gap-2">
                    <span class="text-[#00f3ff]">SPS: ${formatNumber(b.baseSPS * (qty || 1))} (Base: ${formatNumber(b.baseSPS)})</span>
                    <span class="text-[#ff00ff]">+Click: ${formatNumber(b.baseClick * (qty || 1))} (Base: ${formatNumber(b.baseClick)})</span>
                </div>
            </div>
            <div class="flex flex-col items-end text-right">
                <span class="text-2xl font-bold text-gray-700">${qty}</span>
                <span class="building-cost text-sm font-bold ${canAfford ? 'text-[#ccff00]' : 'text-red-500'}">
                    ${formatNumber(cost)}
                </span>
            </div>
        `;
        list.appendChild(card);

        if (qty === 0) {
            break; // Progressive Reveal
        }
    }
}

function updateBuildingAvailability() {
    // Only used if we want to dynamically show/hide without full render, but `renderBuildings` handles progressive reveal.
    // This function might update opacity/colors of existing cards for performance.

    BUILDING_DATA.forEach(b => {
        const qty = state.buildings[b.id] || 0;
        if (qty === 0 && !document.getElementById(`building-${b.id}`)) return; // Stop if not rendered yet

        const card = document.getElementById(`building-${b.id}`);
        if (card) {
            const cost = calculateCost(b.baseCost, qty, currentBuyMult);
            const canAfford = state.squarez >= cost;

            if (canAfford) {
                card.classList.remove('opacity-60');
                card.classList.add('opacity-100');
            } else {
                card.classList.remove('opacity-100');
                card.classList.add('opacity-60');
            }

            const nameEl = card.querySelector('.building-name');
            if (nameEl) nameEl.className = `building-name font-bold text-sm ${canAfford ? 'text-white' : 'text-gray-400'}`;

            const costEl = card.querySelector('.building-cost');
            if (costEl) {
                costEl.className = `building-cost text-sm font-bold ${canAfford ? 'text-[#ccff00]' : 'text-red-500'}`;
                costEl.innerText = formatNumber(cost);
            }
        }
    });
}

// --- Effects ---

function showFloatingText(x, y, text) {
    const container = document.getElementById('floating-text-container');
    const el = document.createElement('div');
    el.className = 'absolute text-green-400 font-bold text-lg pointer-events-none select-none neon-text-lime shadow-black drop-shadow-md';

    const jitterX = (Math.random() - 0.5) * 30;
    const jitterY = (Math.random() - 0.5) * 30;

    let finalX = x + jitterX;
    let finalY = y + jitterY - 20;

    // Clamp
    const padding = 50;
    finalX = Math.max(padding, Math.min(finalX, window.innerWidth - padding));
    finalY = Math.max(padding, Math.min(finalY, window.innerHeight - padding));

    el.style.left = finalX + 'px';
    el.style.top = finalY + 'px';
    el.innerText = text;
    container.appendChild(el);

    // Animate
    let opacity = 1;
    let top = finalY;
    const anim = setInterval(() => {
        opacity -= 0.02;
        top -= 1; // Float Up
        el.style.opacity = opacity;
        el.style.top = top + 'px';
        if (opacity <= 0) {
            clearInterval(anim);
            el.remove();
        }
    }, 16);
}

function createClickShockwave(x, y) {
    // Example DOM shockwave if desired, currently unused in 3D scene but hook exists
    const el = document.createElement('div');
    el.className = 'absolute border-2 border-[#ccff00] rounded-full pointer-events-none opacity-100';
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.style.width = '10px';
    el.style.height = '10px';
    el.style.transform = 'translate(-50%, -50%)';
    document.body.appendChild(el);

    let scale = 1;
    let opacity = 1;
    const anim = setInterval(() => {
        scale += 0.5;
        opacity -= 0.05;
        el.style.transform = `translate(-50%, -50%) scale(${scale})`;
        el.style.opacity = opacity;
        if (opacity <= 0) {
            clearInterval(anim);
            el.remove();
        }
    }, 16);
}

// --- Modals ---

function showTutorialModal(tut) {
    state.tutorialsSeen.push(tut.id);
    saveGame();

    const modalId = 'tutorial-modal';
    let modal = document.getElementById(modalId);

    if (!modal) {
        modal = document.createElement('div');
        modal.id = modalId;
        modal.className = "fixed inset-0 bg-black/80 z-[200] flex flex-col items-center justify-center p-8 backdrop-blur-sm animate-fade-in";
        document.body.appendChild(modal);
    }

    modal.innerHTML = `
        <div class="bg-gray-900 border-2 border-[#ccff00] p-6 rounded-lg max-w-md w-full shadow-2xl relative animate-scale-up">
            <h2 class="text-2xl font-bold text-[#ccff00] mb-4">${tut.title}</h2>
            <p class="text-gray-300 mb-6">${tut.message}</p>
            <div class="text-right">
                <button onclick="document.getElementById('${modalId}').remove()" 
                    class="bg-[#ccff00] text-black px-4 py-2 font-bold rounded hover:bg-[#b3ff00] transition">
                    ACKNOWLEDGE
                </button>
            </div>
        </div>
    `;
}

function openAchievementsModal() {
    renderAchievementsList();
    const modal = document.getElementById('achievements-modal');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function closeAchievementsModal() {
    const modal = document.getElementById('achievements-modal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
}

function renderAchievementsList() {
    const list = document.getElementById('achievements-list');
    const countDisplay = document.getElementById('achievement-count-display');
    list.innerHTML = '';

    const unlockedCount = state.achievements.length;
    countDisplay.innerText = `${unlockedCount} / ${ACHIEVEMENT_DATA.length}`;

    ACHIEVEMENT_DATA.forEach(ac => {
        const isUnlocked = state.achievements.includes(ac.id);

        const div = document.createElement('div');
        div.className = `p-2 border rounded flex items-center gap-3 ${isUnlocked ? 'bg-gray-800 border-yellow-500' : 'bg-gray-900 border-gray-700 opacity-60'}`;

        div.innerHTML = `
            <div class="text-2xl">${isUnlocked ? '🏆' : '🔒'}</div>
            <div class="flex-grow">
                <div class="font-bold text-xs ${isUnlocked ? 'text-[#ff00ff]' : 'text-gray-500'}">${ac.name}</div>
                <div class="text-[10px] text-gray-400">${ac.desc}</div>
                ${!isUnlocked ? `<div class="text-[10px] text-gray-600 mt-1">Req: ${ac.type} >= ${formatNumber(ac.value)}</div>` : ''}
            </div>
        `;
        list.appendChild(div);
    });
}

function notifyAchievement(ac) {
    const container = document.getElementById('achievement-container');
    if (!container) return;

    const div = document.createElement('div');
    div.className = "flex items-center gap-3 bg-gray-900 border border-[#ff00ff] p-3 rounded shadow-lg mb-2 animate-slide-in text-left pointer-events-none";
    div.style.animation = "fadeIn 0.5s ease-out";

    div.innerHTML = `
        <div class="text-2xl text-[#ccff00]">🏆</div>
        <div>
            <div class="text-xs font-bold text-[#ff00ff]">ACHIEVEMENT UNLOCKED</div>
            <div class="text-sm font-bold text-white">${ac.name}</div>
            <div class="text-[10px] text-gray-400">${ac.desc}</div>
        </div>
    `;

    container.appendChild(div);

    setTimeout(() => {
        div.style.opacity = 0;
        div.style.transition = "opacity 1s";
        setTimeout(() => div.remove(), 1000);
    }, 5000);
}

function switchTab(tabName) {
    ['run', 'artifacts', 'deep'].forEach(t => {
        document.getElementById(`tab-content-${t}`).classList.add('hidden');
        document.getElementById(`tab-content-${t}`).classList.remove('flex');

        const btn = document.getElementById(`tab-btn-${t}`);
        if (t === tabName) {
            btn.className = "tab-btn px-3 py-1 bg-[#ff00ff] text-black";
        } else {
            btn.className = "tab-btn px-3 py-1 bg-gray-800 text-gray-500 hover:text-white";
        }
    });

    document.getElementById(`tab-content-${tabName}`).classList.remove('hidden');
    document.getElementById(`tab-content-${tabName}`).classList.add('flex');

    if (tabName === 'artifacts') renderArtifacts();
    if (tabName === 'deep') renderMetaShop();
}

function renderArtifacts() {
    const list = document.getElementById('active-artifacts-list');
    list.innerHTML = '';

    if (state.artifacts.length === 0) {
        list.innerHTML = '<div class="text-xs text-gray-500 text-center italic mt-4">NO_ARTIFACTS_DETECTED</div>';
        return;
    }

    const counts = {};
    state.artifacts.forEach(id => {
        counts[id] = (counts[id] || 0) + 1;
    });

    Object.keys(counts).forEach(id => {
        const art = ARTIFACT_DATA.find(a => a.id === id);
        const count = counts[id];

        if (art) {
            const div = document.createElement('div');
            div.className = "text-xs border border-gray-700 p-2 bg-gray-800 flex justify-between items-center";

            const badge = count > 1 ? `<span class="bg-[#ccff00] text-black font-bold px-1 rounded ml-2 text-[10px]">x${count}</span>` : '';

            div.innerHTML = `
                <div class="flex flex-col w-full">
                    <div class="flex justify-between items-center mb-1">
                        <span class="text-[#ccff00] font-bold">${art.name}</span>
                        ${badge}
                    </div>
                    <span class="text-gray-400 text-[10px] leading-tight">${art.desc}</span>
                </div>
            `;

            list.appendChild(div);
        }
    });
}

function renderMetaShop() {
    document.getElementById('deep-squarez-display').innerText = formatNumber(state.deepSquarez);

    const list = document.getElementById('meta-upgrades-list');
    list.innerHTML = '';

    META_UPGRADES.forEach(u => {
        const level = state.metaUpgrades[u.id] || 0;
        const cost = u.baseCost * (level + 1);
        const canAfford = state.deepSquarez >= cost;
        const reachedMax = u.maxLevel && level >= u.maxLevel;

        const div = document.createElement('div');
        div.className = `flex justify-between items-center p-2 border border-gray-700 bg-gray-900 ${canAfford && !reachedMax ? 'opacity-100 hover:bg-gray-800 cursor-pointer' : 'opacity-60'} select-none`;
        if (canAfford && !reachedMax) div.onclick = () => buyMetaUpgrade(u.id);

        div.innerHTML = `
            <div class="flex flex-col">
                <span class="text-white font-bold text-xs">${u.name} <span class="text-[#ff00ff]">Lvl ${level}</span></span>
                <span class="text-[10px] text-gray-400">${u.desc}</span>
            </div>
            <div class="text-[#00f3ff] font-bold text-xs">
                ${reachedMax ? "MAX" : formatNumber(cost) + " DS"}
            </div>
        `;
        list.appendChild(div);
    });
}

function buyMetaUpgrade(id) {
    const u = META_UPGRADES.find(m => m.id === id);
    if (!u) return;

    const level = state.metaUpgrades[id] || 0;
    if (u.maxLevel && level >= u.maxLevel) return;

    const cost = u.baseCost * (level + 1);

    if (state.deepSquarez >= cost) {
        state.deepSquarez -= cost;
        state.metaUpgrades[id] = level + 1;
        renderMetaShop();
        recalcCachedValues();
        logConsole(`Meta-Upgrade: ${u.name} -> Lvl ${level + 1}`);
    }
}

function openPrestigeModal() {
    const gain = calculateDeepSquarezGain();
    const btn = document.getElementById('prestige-btn');

    if (gain <= 0 && state.squarez < 100000 && !confirm("You haven't reached the threshold (100k Squarez). Prestige anyway for 0 Deep Squarez?")) return;

    document.getElementById('prestige-gain-display').innerText = formatNumber(gain);

    window.pendingPrestigeGain = gain;

    if (!state.currentPrestigeChoices || state.currentPrestigeChoices.length === 0) {
        state.currentRerollCount = 0;
        generateArtifactChoices();
    } else {
        renderArtifactChoices();
    }

    updateRerollButton();

    document.getElementById('prestige-modal').classList.remove('hidden');
    document.getElementById('prestige-modal').classList.add('flex');
}

function renderArtifactChoices() {
    const selectionContainer = document.getElementById('artifact-selection');
    selectionContainer.innerHTML = '';

    state.currentPrestigeChoices.forEach((artId, index) => {
        const artifact = ARTIFACT_DATA.find(a => a.id === artId);
        if (!artifact) return;

        const div = document.createElement('div');
        div.className = `border border-gray-600 bg-gray-900 p-4 cursor-pointer hover:border-[#00f3ff] transition group relative`;
        div.onclick = () => selectArtifact(index, artifact.id);
        div.id = `artifact-choice-${index}`;

        div.innerHTML = `
            <h3 class="font-bold text-[#ccff00] mb-2">${artifact.name}</h3>
            <p class="text-xs text-gray-400 min-h-[40px]">${artifact.desc}</p>
            <span class="absolute top-2 right-2 text-[10px] uppercase text-gray-600 border border-gray-600 px-1 rounded">${artifact.type}</span>
        `;
        selectionContainer.appendChild(div);
    });

    window.selectedArtifactId = null;
    document.getElementById('confirm-prestige-btn').classList.add('hidden');
}

function selectArtifact(index, artifactId) {
    [0, 1, 2].forEach(i => {
        const el = document.getElementById(`artifact-choice-${i}`);
        el.classList.remove('border-[#00f3ff]', 'bg-gray-800');
        el.classList.add('border-gray-600', 'bg-gray-900');
    });

    const selected = document.getElementById(`artifact-choice-${index}`);
    selected.classList.remove('border-gray-600', 'bg-gray-900');
    selected.classList.add('border-[#00f3ff]', 'bg-gray-800');

    window.selectedArtifactId = artifactId;
    document.getElementById('confirm-prestige-btn').classList.remove('hidden');
}

function updateRerollButton() {
    const tunerLevel = state.metaUpgrades['m15'] || 0;
    let baseCost = 1 + (state.currentRerollCount || 0);
    const cost = Math.max(1, baseCost - tunerLevel);
    const btn = document.getElementById('reroll-btn');
    if (btn) {
        btn.innerText = `RE-ROLL (${cost} DS)`;
        if (state.deepSquarez < cost) {
            btn.classList.add('opacity-50', 'cursor-not-allowed');
            btn.className = btn.className.replace('hover:bg-purple-600', '');
        } else {
            btn.classList.remove('opacity-50', 'cursor-not-allowed');
            if (!btn.className.includes('hover:bg-purple-600')) btn.className += ' hover:bg-purple-600';
        }
    }

    const display = document.getElementById('modal-current-ds');
    if (display) display.innerText = formatNumber(state.deepSquarez);
}

function checkPrestigeAvailability() {
    const btn = document.getElementById('prestige-btn');
    if (!btn) return;

    // Show if gain > 0 OR Squarez > 100k
    const gain = calculateDeepSquarezGain();
    if (gain > 0 || state.squarez >= 100000) {
        btn.classList.remove('hidden');
    } else {
        btn.classList.add('hidden');
    }
}

function updateBuffs() {
    const now = Date.now();

    // Filter expired
    if (state.activeBuffs.length > 0) {
        state.activeBuffs = state.activeBuffs.filter(b => b.endTime > now);
        recalcCachedValues(); // Recalc if any expired
    }

    const container = document.getElementById('active-buffs-container');
    container.innerHTML = '';

    state.activeBuffs.forEach(buff => {
        const data = ANOMALY_DATA.find(a => a.id === buff.id);
        if (!data) return;

        const timeLeft = Math.ceil((buff.endTime - now) / 1000);

        const div = document.createElement('div');
        div.className = "bg-red-900/50 border border-red-500 px-2 py-1 rounded text-xs flex items-center gap-2 animate-pulse";
        div.innerHTML = `
            <span class="font-bold text-red-300">${data.name}</span>
            <span class="text-white">${timeLeft}s</span>
        `;
        container.appendChild(div);
    });
}

function spawnAnomaly() {
    const modal = document.getElementById('anomaly-modal');
    modal.classList.remove('hidden');
    modal.classList.add('flex');

    const container = document.getElementById('anomaly-selection');
    container.innerHTML = '';

    // Pick 3 random
    const shuffled = ANOMALY_DATA.sort(() => 0.5 - Math.random());
    const choices = shuffled.slice(0, 3);

    choices.forEach(an => {
        const div = document.createElement('div');
        div.className = "border border-red-500 bg-gray-900 p-4 cursor-pointer hover:bg-red-900/30 transition text-center";
        div.onclick = () => selectAnomaly(an.id);

        let effectDesc = an.desc;

        div.innerHTML = `
             <h3 class="font-bold text-red-400 mb-1">${an.name}</h3>
             <p class="text-xs text-gray-300">${effectDesc}</p>
        `;
        container.appendChild(div);
    });
}

function selectAnomaly(anId) {
    const data = ANOMALY_DATA.find(a => a.id === anId);
    if (!data) return;

    // Apply Effect
    if (data.type === 'buff') {
        state.activeBuffs.push({
            id: anId,
            endTime: Date.now() + data.duration
        });
        logConsole(`ANOMALY_ACTIVATED: ${data.name}`);
    } else if (data.type === 'instant') {
        applyInstantAnomaly(data);
    }

    recalcCachedValues();
    updateUI();
    saveGame();

    document.getElementById('anomaly-modal').classList.add('hidden');
    document.getElementById('anomaly-modal').classList.remove('flex');
}

function applyInstantAnomaly(data) {
    if (data.effectType === 'instant_lt') {
        const gain = state.lifetimeSquarez * data.value;
        addSquarez(gain);
        logConsole(`ANOMALY: +${formatNumber(gain)} Squarez`);
    } else if (data.effectType === 'instant_cur') {
        const gain = state.squarez * data.value;
        addSquarez(gain);
        logConsole(`ANOMALY: +${formatNumber(gain)} Squarez`);
    } else if (data.effectType === 'instant_time') {
        const gain = cachedSPS * data.value;
        addSquarez(gain);
        logConsole(`ANOMALY: +${formatNumber(gain)} Squarez (Time Warp)`);
    }
}
