/**
 * SQUAREZ - Core Engine
 * Handles State, Logic, Persistence, and Math
 */

const GAME_VERSION = '1.0';
const SAVE_KEY = 'squarez_save_v1';

// --- Global State ---
var state = {
    squarez: 0,
    lifetimeSquarez: 0,
    startTime: Date.now(),
    buildings: {}, // id -> quantity

    // Rogue-lite State
    deepSquarez: 0,
    prestigeCount: 0,
    artifacts: [], // List of artifact IDs active in current run
    metaUpgrades: {}, // id -> level

    // Anomaly State
    activeBuffs: [], // { id, endTime }
    lastAnomalyTime: Date.now(),

    // Persistent Prestige State
    currentPrestigeChoices: [], // Stores IDs of current artifact choices
    currentRerollCount: 0,

    // Achievements & Stats
    achievements: [], // Stores IDs of unlocked achievements
    totalClicks: 0, // Track manual clicks for achievements

    // Tutorial State
    tutorialsSeen: [], // IDs of seen tutorials

    lastSaveTime: Date.now(),
    creationTime: Date.now() // New: Tracks total play time across prestiges
};

// Global Runtime Variables
var currentBuyMult = 1;
var cachedSPS = 0;
var clickHistory = []; // { time: number, amount: number }

// --- Logic Functions ---

function calculateSPS() {
    let sps = 0;
    // DEBUG: Check buildings once
    // console.log("Calc SPS..."); 


    // Base Calculation
    BUILDING_DATA.forEach(b => {
        const qty = state.buildings[b.id] || 0;
        sps += b.baseSPS * qty;
    });

    // --- Apply Modifiers ---

    // 1. Artifacts
    if (state.artifacts.includes('a1')) sps *= 1.5; // Overclock
    const a6Count = state.artifacts.filter(x => x === 'a6').length;
    if (a6Count > 0) sps *= (1 + (a6Count * 5.0)); // Glitch Gremlin (+500% each)
    if (state.artifacts.includes('a4')) { // Deep Resonance
        sps *= (1 + (state.deepSquarez * 0.005));
    }

    // 2. Meta Upgrades
    const deepKnowledgeLevel = state.metaUpgrades['m1'] || 0;
    sps *= (1 + (deepKnowledgeLevel * 0.10));

    const serverOptLevel = state.metaUpgrades['m5'] || 0;
    if (serverOptLevel > 0) sps *= (1 + (serverOptLevel * 0.05));

    const achSynergyLevel = state.metaUpgrades['m6'] || 0;
    if (achSynergyLevel > 0) {
        sps *= (1 + (achSynergyLevel * 0.01 * state.achievements.length));
    }

    const deepInterestLevel = state.metaUpgrades['m17'] || 0;
    if (deepInterestLevel > 0) {
        // +1% for every 10 DS held
        const bonus = Math.floor(state.deepSquarez / 10) * 0.01 * deepInterestLevel;
        if (bonus > 0) sps *= (1 + bonus);
    }

    // 3. Temporary Buffs (Generic)
    state.activeBuffs.forEach(buff => {
        const data = ANOMALY_DATA.find(a => a.id === buff.id);
        if (data && data.effectType === 'sps_mult') {
            sps *= data.value;
        }
    });

    return sps;
}

function calculateCost(baseCost, quantity, amountToBuy) {
    let totalCost = 0;
    let currentCost = baseCost * Math.pow(1.15, quantity);

    for (let i = 0; i < amountToBuy; i++) {
        totalCost += currentCost;
        currentCost *= 1.15;
    }

    // Discounts
    if (state.artifacts.includes('a3')) totalCost *= 0.85; // Discount Code

    const taxCutLevel = state.metaUpgrades['m3'] || 0;
    if (taxCutLevel > 0) totalCost *= (1 - (taxCutLevel * 0.01));

    // Firewall Down / Generic Cost Buffs
    state.activeBuffs.forEach(buff => {
        const data = ANOMALY_DATA.find(a => a.id === buff.id);
        if (data && data.effectType === 'cost_mult') {
            totalCost *= data.value;
        }
    });

    return totalCost;
}

function clickValue() {
    if (state.artifacts.includes('a6')) return 0; // Glitch Gremlin disables clicking

    let buildingClickSum = 0;
    for (let id in state.buildings) {
        const qty = state.buildings[id];
        if (qty > 0) {
            const data = BUILDING_DATA.find(b => b.id === id);
            if (data && data.baseClick) {
                buildingClickSum += data.baseClick * qty;
            }
        }
    }

    let val = 1 + (cachedSPS * 0.05) + buildingClickSum;

    // Nano-Clicker (Adds another 5%)
    if (state.artifacts.includes('a2')) val += (cachedSPS * 0.05);

    // Heavy Mouse
    if (state.artifacts.includes('a5')) val *= 1.2;

    // Meta: Finger Workout (m7)
    const fingerLevel = state.metaUpgrades['m7'] || 0;
    if (fingerLevel > 0) {
        val *= (1 + (fingerLevel * 0.25));
    }

    // Meta: Neural Link (m8)
    const neuralLevel = state.metaUpgrades['m8'] || 0;
    if (neuralLevel > 0) {
        val += (cachedSPS * (neuralLevel * 0.01));
    }

    // Generic Click Buffs
    state.activeBuffs.forEach(buff => {
        const data = ANOMALY_DATA.find(a => a.id === buff.id);
        if (data && data.effectType === 'click_mult') {
            val *= data.value;
        }
    });

    return val;
}

function addSquarez(amount) {
    if (isNaN(amount)) {
        logConsole("ERR: addSquarez received NaN");
        return;
    }
    if (isNaN(state.squarez)) {
        state.squarez = 0; // Recover
        logConsole("ERR: state.squarez was NaN, reset to 0");
    }

    const prev = state.squarez;
    state.squarez += amount;
    state.lifetimeSquarez += amount;

    if (amount > 0 && state.squarez === prev && state.squarez < Infinity) {
        // Precision Limit Reached?
        // Only log once per session or rarely?
        if (Math.random() < 0.001) logConsole("WARN: Precision Limit. Numbers too large to increment by small amount.");
    }
}

function purchaseBuilding(buildingId) {
    const building = BUILDING_DATA.find(b => b.id === buildingId);
    if (!building) return;

    const existingQty = state.buildings[buildingId] || 0;
    const cost = calculateCost(building.baseCost, existingQty, currentBuyMult);

    if (state.squarez >= cost) {
        state.squarez -= cost;
        state.buildings[buildingId] = existingQty + currentBuyMult;
        recalcCachedValues();
        updateUI();
        renderBuildings();
        updateBuildingAvailability();
        saveGame();
        logConsole(`Constructed ${currentBuyMult}x [${building.name}]`);
    }
}

function recalcCachedValues() {
    cachedSPS = calculateSPS();
}

function calculateDeepSquarezGain() {
    // Meta: Early Exit (m16)
    const exitLevel = state.metaUpgrades['m16'] || 0;
    const threshold = Math.max(10000, 100000 - (exitLevel * 5000));

    if (state.squarez < threshold) return 0;

    let gain = Math.floor(Math.cbrt(state.squarez / 1000));

    // Meta: Data Miner (m14)
    const minerLevel = state.metaUpgrades['m14'] || 0;
    if (minerLevel > 0) gain = Math.floor(gain * (1 + (minerLevel * 0.05)));

    return gain;
}

// --- Persistence ---

function saveGame() {
    state.lastSaveTime = Date.now();
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));

    const statusEl = document.getElementById('save-status');
    if (statusEl) {
        statusEl.innerText = "SAVED_" + new Date().toLocaleTimeString();
        statusEl.style.opacity = 1;
        setTimeout(() => statusEl.style.opacity = 0, 2000);
    }
}

function loadGame() {
    const saved = localStorage.getItem(SAVE_KEY);
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            state = { ...state, ...parsed };

            if (!state.activeBuffs) state.activeBuffs = [];
            if (!state.lastAnomalyTime) state.lastAnomalyTime = Date.now();
            if (!state.achievements) state.achievements = [];
            if (!state.totalClicks) state.totalClicks = 0;
            if (!state.tutorialsSeen) state.tutorialsSeen = [];
            if (!state.creationTime) state.creationTime = state.startTime || Date.now();

            // Meta Init
            META_UPGRADES.forEach(m => {
                if (typeof state.metaUpgrades === 'undefined') state.metaUpgrades = {};
                // preserve existing, init new
                if (typeof state.metaUpgrades[m.id] === 'undefined') state.metaUpgrades[m.id] = 0;
            });

            // Restore buildings
            BUILDING_DATA.forEach(b => {
                if (typeof state.buildings[b.id] === 'undefined') {
                    state.buildings[b.id] = 0;
                }
            });

            logConsole("SAVE_LOADED... SUCCESS");
        } catch (e) {
            console.error("Save file corrupted", e);
            logConsole("ERROR: SAVE_CORRUPT");
        }
    } else {
        // Fresh Init
        META_UPGRADES.forEach(m => {
            if (typeof state.metaUpgrades === 'undefined') state.metaUpgrades = {};
            state.metaUpgrades[m.id] = 0;
        });
        BUILDING_DATA.forEach(b => {
            state.buildings[b.id] = 0;
        });
    }
    recalcCachedValues();
    updateUI();
    renderBuildings();
}

function hardReset() {
    if (confirm("WARNING: WIPING ALL DATA. THIS CANNOT BE UNDONE.")) {
        localStorage.removeItem(SAVE_KEY);
        location.reload();
    }
}

// --- Systems Checks ---

function checkAchievements() {
    ACHIEVEMENT_DATA.forEach(ac => {
        if (state.achievements.includes(ac.id)) return; // Already unlocked

        let unlocked = false;
        switch (ac.type) {
            case 'lifetime_squarez':
                if (state.lifetimeSquarez >= ac.value) unlocked = true;
                break;
            case 'sps':
                if (cachedSPS >= ac.value) unlocked = true;
                break;
            case 'deep_squarez':
                if (state.deepSquarez >= ac.value) unlocked = true;
                break;
            case 'prestige_count':
                if (state.prestigeCount >= ac.value) unlocked = true;
                break;
            case 'total_buildings': {
                let total = 0;
                for (let k in state.buildings) total += state.buildings[k];
                if (total >= ac.value) unlocked = true;
                break;
            }
            case 'click_count':
                if (state.totalClicks >= ac.value) unlocked = true;
                break;
            default:
                if (ac.type.startsWith('total_b')) {
                    const bId = ac.type.split('_')[1];
                    if (state.buildings[bId] >= ac.value) unlocked = true;
                }
                break;
        }

        if (unlocked) {
            unlockAchievement(ac);
        }
    });
}

function unlockAchievement(ac) {
    state.achievements.push(ac.id);
    logConsole(`ACHIEVEMENT_UNLOCKED: ${ac.name}`);
    notifyAchievement(ac);
    saveGame();
}

function checkTutorials() {
    TUTORIAL_DATA.forEach(tut => {
        if (state.tutorialsSeen.includes(tut.id)) return;
        if (tut.trigger(state)) {
            showTutorialModal(tut);
        }
    });
}

function checkAnomalyTrigger() {
    const now = Date.now();
    // 1% chance per second per check? Loop runs 1Hz.
    // Base chance: 1%?
    // Cooldown: 60s
    if (now - state.lastAnomalyTime < 60000) return;

    let chance = 0.05; // 5% base

    // Signal Booster Meta (m11)
    const boosterLevel = state.metaUpgrades['m11'] || 0;
    if (boosterLevel > 0) chance *= (1 + (boosterLevel * 0.05));

    if (Math.random() < chance) {
        state.lastAnomalyTime = now;
        spawnAnomaly(); // in ui.js
        logConsole("ALERT: ANOMALY DETECTED");
    }
}

// --- Prestige Logic (Restored) ---

function generateArtifactChoices() {
    // 3 Random Artifacts
    let pool = ARTIFACT_DATA;

    // Filter Logic:
    // 1. If we already have 'a6' (Glitch Gremlin), don't show it again (Curse negation exploit).
    if (state.artifacts.includes('a6')) {
        pool = pool.filter(a => a.id !== 'a6');
    }

    const shuffled = pool.sort(() => 0.5 - Math.random());
    // Store IDs in state
    state.currentPrestigeChoices = shuffled.slice(0, 3).map(a => a.id);
    saveGame(); // Persist immediately
    renderArtifactChoices();
}

function rerollArtifacts() {
    // Meta: Artifact Tuner (m15)
    const tunerLevel = state.metaUpgrades['m15'] || 0;
    let baseCost = 1 + (state.currentRerollCount || 0);
    const cost = Math.max(1, baseCost - tunerLevel);

    if (state.deepSquarez >= cost) {
        state.deepSquarez -= cost;
        state.currentRerollCount = (state.currentRerollCount || 0) + 1;

        generateArtifactChoices();
        updateRerollButton();

        // Update Deep Squarez displays
        if (document.getElementById('deep-display')) document.getElementById('deep-display').innerText = formatNumber(state.deepSquarez);
        // Also handy to show current DS in modal
        document.getElementById('modal-current-ds').innerText = formatNumber(state.deepSquarez);

        logConsole(`Rerolled Artifacts for ${cost} DS`);
    } else {
        logConsole("Not enough Deep Squarez to re-roll!");
        // Visual feedback shake?
        const btn = document.getElementById('reroll-btn');
        if (btn) {
            btn.classList.add('animate-pulse', 'border-red-500');
            setTimeout(() => btn.classList.remove('animate-pulse', 'border-red-500'), 500);
        }
    }
}

function confirmSiphon() {
    if (!window.selectedArtifactId && window.pendingPrestigeGain > 0) return;

    // 1. Add Deep Squarez
    state.deepSquarez += window.pendingPrestigeGain;

    // 2. Add Artifact
    if (window.selectedArtifactId) {
        state.artifacts.push(window.selectedArtifactId);
    }

    // 3. Reset Run State
    state.squarez = 0;
    // Keep lifetimeSquarez for statistics? Yes.
    // Reset buildings
    BUILDING_DATA.forEach(b => state.buildings[b.id] = 0);

    // Apply Starter Pack Meta Upgrade
    const starterPackLevel = state.metaUpgrades['m2'] || 0;
    if (starterPackLevel > 0) {
        state.buildings['b0'] = (state.buildings['b0'] || 0) + starterPackLevel;
    }

    // Apply Deep Pocket Meta Upgrade
    if (state.metaUpgrades['m4']) {
        // Deep Pocket
        const level = state.metaUpgrades['m4'];
        state.squarez = 1000 * Math.pow(10, level); // 10k, 100k, 1M...
    }

    // Apply Artifact Slot Meta Upgrade (m18)
    if (state.metaUpgrades['m18']) {
        if (state.artifacts.length === 0) {
            const common = ARTIFACT_DATA.filter(a => a.type === 'common');
            const random = common[Math.floor(Math.random() * common.length)];
            if (random) state.artifacts.push(random.id);
        }
    }

    state.prestigeCount++;
    state.startTime = Date.now();

    // Reset Persistent Prestige Choices
    state.currentPrestigeChoices = [];
    state.currentRerollCount = 0;

    // 4. Close Modal
    document.getElementById('prestige-modal').classList.add('hidden');
    document.getElementById('prestige-modal').classList.remove('flex');

    logConsole("SYSTEM_RESET_COMPLETE");
    logConsole(`Acquired: ${window.selectedArtifactId ? ARTIFACT_DATA.find(a => a.id === window.selectedArtifactId).name : 'Nothing'}`);

    saveGame();
    recalcCachedValues();
    updateUI();
    renderBuildings();
    renderArtifacts();
    renderMetaShop();
}
