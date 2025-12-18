/**
 * SQUAREZ - Game Data Definitions
 */

// Building Definitions using ID 'bX'
const BUILDING_DATA = [
    { id: 'b0', name: 'Script Kiddie', baseCost: 15, baseSPS: 0.1, baseClick: 0.01, desc: "Copies code from Stack Overflow." },
    { id: 'b1', name: 'Logic Gate', baseCost: 40, baseSPS: 0.4, baseClick: 0.04, desc: "Simple ANDs and ORs." },
    { id: 'b2', name: 'GPU Miner', baseCost: 100, baseSPS: 1, baseClick: 0.1, desc: "It creates heat and coins." },
    { id: 'b3', name: 'Blockchain Node', baseCost: 350, baseSPS: 3, baseClick: 0.3, desc: "Verifying transactions for fun." },
    { id: 'b4', name: 'Server Rack', baseCost: 1100, baseSPS: 8, baseClick: 0.8, desc: "Loud, blinky, and efficient." },
    { id: 'b5', name: 'Cloud Partition', baseCost: 4500, baseSPS: 22, baseClick: 2, desc: "Someone else's computer." },
    { id: 'b6', name: 'Data Center', baseCost: 12000, baseSPS: 47, baseClick: 5, desc: "Cooling bills are astronomical." },
    { id: 'b7', name: 'Neural Network', baseCost: 45000, baseSPS: 110, baseClick: 10, desc: "It's learning... slowly." },
    { id: 'b8', name: 'Quantum Processor', baseCost: 130000, baseSPS: 260, baseClick: 25, desc: "Calculates the answer before you ask." },
    { id: 'b9', name: 'Silicon Consciousness', baseCost: 500000, baseSPS: 650, baseClick: 65, desc: "I think, therefore I compute." },
    { id: 'b10', name: 'AI Hive Mind', baseCost: 1400000, baseSPS: 1400, baseClick: 140, desc: "We are one. We are square." },
    { id: 'b11', name: 'Nanotech Swarm', baseCost: 6500000, baseSPS: 3200, baseClick: 320, desc: "Grey goo scenario imminent." },
    { id: 'b12', name: 'Reality Glitch', baseCost: 20000000, baseSPS: 7800, baseClick: 780, desc: "Harvesting pixels from the fabric of space." },
    { id: 'b13', name: 'Dark Matter Reactor', baseCost: 85000000, baseSPS: 18000, baseClick: 1800, desc: "Fueling the unknown." },
    { id: 'b14', name: 'Void Harvester', baseCost: 330000000, baseSPS: 44000, baseClick: 4400, desc: "It stares back." },
    { id: 'b15', name: 'Wormhole Stabilizer', baseCost: 1500000000, baseSPS: 110000, baseClick: 11000, desc: "Shortcuts through spacetime." },
    { id: 'b16', name: 'Dyson Sphere', baseCost: 5100000000, baseSPS: 260000, baseClick: 26000, desc: "Harnessing a star for simple geometry." },
    { id: 'b17', name: 'Galactic Core Tap', baseCost: 20000000000, baseSPS: 600000, baseClick: 60000, desc: "Draining the galaxy's heart." },
    { id: 'b18', name: 'Multiverse Sim', baseCost: 75000000000, baseSPS: 1600000, baseClick: 160000, desc: "Running simulations of other Squarez players." },
    { id: 'b19', name: 'Dimensional Rift', baseCost: 300000000000, baseSPS: 4500000, baseClick: 450000, desc: "Peeking into next door." },
    { id: 'b20', name: 'Time Dilator', baseCost: 1200000000000, baseSPS: 11000000, baseClick: 1100000, desc: "Production happens yesterday." },
    { id: 'b21', name: 'Chronos Siphon', baseCost: 5000000000000, baseSPS: 28000000, baseClick: 2800000, desc: "Stealing seconds from the future." },
    { id: 'b22', name: 'Entropy Reverser', baseCost: 14000000000000, baseSPS: 65000000, baseClick: 6500000, desc: "Order from chaos. Squarez from nothing." },
    { id: 'b23', name: 'Universal Constant', baseCost: 100000000000000, baseSPS: 220000000, baseClick: 22000000, desc: "Changing the value of Pi." },
    { id: 'b24', name: 'Creation Engine', baseCost: 5000000000000000, baseSPS: 900000000, baseClick: 90000000, desc: "Let there be light." },
    { id: 'b25', name: 'The Final Shape', baseCost: 999000000000000000, baseSPS: 5000000000, baseClick: 500000000, desc: "Perfection." }
];

// Artifact Definitions (Roguelite Modifiers)
const ARTIFACT_DATA = [
    { id: 'a1', name: 'Overclock', type: 'common', desc: 'All Buildings produce +50% SPS.' },
    { id: 'a2', name: 'Nano-Clicker', type: 'common', desc: '+5% of current SPS added to Click Power.' },
    { id: 'a3', name: 'Discount Code', type: 'rare', desc: 'Buildings cost 15% less.' },
    { id: 'a4', name: 'Deep Resonance', type: 'legendary', desc: 'Gain +0.5% SPS for every Unspent Deep Squarez you have.' },
    { id: 'a5', name: 'Heavy Mouse', type: 'rare', desc: 'Clicks generate +20% more.' },
    { id: 'a6', name: 'Glitch Gremlin', type: 'cursed', desc: '+500% SPS, but manual clicking is disabled.' }
];

// Meta Upgrades (Deep Shop)
// Meta Upgrades (Deep Shop)
const META_UPGRADES = [
    // --- Efficiency (SPS & Costs) ---
    { id: 'm1', name: 'Deep Knowledge', baseCost: 1, desc: '+10% Permanent SPS per level.', maxLevel: 100 },
    { id: 'm3', name: 'Corporate Tax Cut', baseCost: 10, desc: 'Permanently reduce building costs by 1% per level.', maxLevel: 25 },
    { id: 'm5', name: 'Server Optimization', baseCost: 5, desc: 'All Buildings produce +5% more SPS per level.', maxLevel: 50 },
    { id: 'm6', name: 'Bulk Discount', baseCost: 20, desc: 'Building cost scaling reduced slightly (1.15 -> lower).', maxLevel: 5 }, // Needs complex logic, maybe skip for now or make it a flat discount? Let's stick to flat discount for m3, maybe make this one specific to Tier 1s?
    // Actually, let's make m6 "Synergy": +1% SPS for every Achievement unlocked.
    { id: 'm6', name: 'Achievement Synergy', baseCost: 50, desc: '+1% SPS per Unlocked Achievement per level.', maxLevel: 10 },

    // --- Active (SPS -> Click) ---
    { id: 'm7', name: 'Finger Workout', baseCost: 2, desc: '+25% Base Click Power per level.', maxLevel: 20 },
    { id: 'm8', name: 'Neural Link', baseCost: 15, desc: 'Click Power gains +1% of SPS per level.', maxLevel: 10 },
    { id: 'm9', name: 'Critical Strike', baseCost: 30, desc: '+1% Chance to do x5 Click Damage.', maxLevel: 20 }, // Max 20% crit
    { id: 'm10', name: 'Critical Overload', baseCost: 50, desc: 'Critical Clicks deal +50% more damage per level.', maxLevel: 10 },

    // --- Utility (Start & Anomalies) ---
    { id: 'm2', name: 'Starter Pack', baseCost: 5, desc: 'Start runs with +1 "Script Kiddie" per level.', maxLevel: 10 },
    { id: 'm4', name: 'Deep Pocket', baseCost: 2, desc: 'Start runs with 1,000 * 10^Level Squarez.', maxLevel: 10 },
    { id: 'm11', name: 'Signal Booster', baseCost: 25, desc: 'Anomalies appear 5% more often per level.', maxLevel: 10 }, // 50% more freq
    { id: 'm12', name: 'Glitch Stabilizer', baseCost: 20, desc: 'Positive Anomaly effects last 10% longer per level.', maxLevel: 10 },
    { id: 'm13', name: 'Lucky Glitch', baseCost: 40, desc: 'Instant Reward Anomalies give +10% more value.', maxLevel: 10 },

    // --- Deep Net (Prestige & Artifacts) ---
    { id: 'm14', name: 'Data Miner', baseCost: 100, desc: '+5% Deep Squarez gain from Prestige per level.', maxLevel: 20 },
    { id: 'm15', name: 'Artifact Tuner', baseCost: 75, desc: 'Re-rolling Artifacts costs 1 less Deep Squarez (Min 1).', maxLevel: 5 },
    { id: 'm16', name: 'Early Exit', baseCost: 150, desc: 'Reduces Prestige requirement by 5,000 Squarez per level.', maxLevel: 10 },
    { id: 'm17', name: 'Deep Interest', baseCost: 200, desc: 'Gain +1% SPS for every 10 Unspent Deep Squarez.', maxLevel: 10 }, // Capped logic needed or safe?
    { id: 'm18', name: 'Artifact Slot', baseCost: 500, desc: 'Start with a random Common Artifact.', maxLevel: 1 }, // Hard to implement cleanly without artifact slot logic? Actually "Start with" implies adding to state.artifacts on reset.
    { id: 'm19', name: 'System Admin', baseCost: 1000, desc: 'Unlock the "Admin Tools" Anomaly (x100 SPS for 10s).', maxLevel: 1 }
];

// Anomaly Events (Mid-run choices)
// effectType: 'buff_sps', 'buff_click', 'buff_cost', 'instant_bw', 'instant_lt', 'instant_fw'
// value: Multiplier or Percentage
const ANOMALY_DATA = [
    // Standard Buffs
    { id: 'an1', name: 'Overcharge', type: 'buff', effectType: 'sps_mult', desc: 'x2 SPS for 60s.', duration: 60000, value: 2 },
    { id: 'an2', name: 'Glitch Storm', type: 'buff', effectType: 'click_mult', desc: 'x5 Click Power for 30s.', duration: 30000, value: 5 },
    { id: 'an3', name: 'Firewall Down', type: 'buff', effectType: 'cost_mult', desc: 'Buildings 50% off for 45s.', duration: 45000, value: 0.5 },
    { id: 'an4', name: 'Root Access', type: 'buff', effectType: 'sps_mult', desc: 'x3 SPS for 45s.', duration: 45000, value: 3 },
    { id: 'an5', name: 'Turbo Mode', type: 'buff', effectType: 'sps_mult', desc: 'x1.5 SPS for 120s.', duration: 120000, value: 1.5 },
    { id: 'an6', name: 'Hyper Threading', type: 'buff', effectType: 'click_mult', desc: 'x3 Click Power for 60s.', duration: 60000, value: 3 },
    { id: 'an7', name: 'Infinite Loop', type: 'buff', effectType: 'sps_mult', desc: 'x4 SPS for 15s.', duration: 15000, value: 4 },
    { id: 'an8', name: 'Logic Bomb', type: 'buff', effectType: 'click_mult', desc: 'x20 Click Power for 10s.', duration: 10000, value: 20 },
    { id: 'an9', name: 'Quantum Tunnel', type: 'buff', effectType: 'cost_mult', desc: 'Buildings 75% off for 20s.', duration: 20000, value: 0.25 },
    { id: 'an10', name: 'Memory Leak', type: 'buff', effectType: 'sps_mult', desc: 'x1.2 SPS for 300s.', duration: 300000, value: 1.2 },

    // Instant Rewards
    { id: 'an11', name: 'Data Leak', type: 'instant', effectType: 'instant_lt', desc: 'Gain 5% of Lifetime Squarez instantly.', value: 0.05 },
    { id: 'an12', name: 'Cache Flush', type: 'instant', effectType: 'instant_cur', desc: 'Gain 10% of Current Squarez.', value: 0.10 },
    { id: 'an13', name: 'Time Warp', type: 'instant', effectType: 'instant_time', desc: 'Gain 60s worth of SPS instantly.', value: 60 },
    { id: 'an14', name: 'Stack Overflow', type: 'instant', effectType: 'instant_time', desc: 'Gain 5 minutes worth of SPS instantly.', value: 300 },
    { id: 'an15', name: 'Zero Day Exploit', type: 'instant', effectType: 'instant_lt', desc: 'Gain 10% of Lifetime Squarez instantly.', value: 0.10 },
    { id: 'an16', name: 'Packet Sniffer', type: 'instant', effectType: 'instant_cur', desc: 'Double your current Squarez (Max 1hr SPS).', value: 1.0 }, // Capped logic needed
    { id: 'an17', name: 'Lucky Packet', type: 'instant', effectType: 'instant_time', desc: 'Gain 2-10 minutes of SPS.', value: 0 }, // Value 0 triggers random logic
    { id: 'an18', name: 'Garbage Collection', type: 'instant', effectType: 'instant_cur', desc: 'Recycle junk data: +15% Current Squarez.', value: 0.15 },

    // Trade-offs (Buffs with downsides or mixed) - Simplified to positive for now per user flow, but "Flash Sale" style
    { id: 'an19', name: 'Flash Sale', type: 'buff', effectType: 'cost_mult', desc: 'Buildings 90% off for 5s!', duration: 5000, value: 0.1 },
    { id: 'an20', name: 'System Override', type: 'buff', effectType: 'sps_mult', desc: 'x10 SPS for 10s.', duration: 10000, value: 10 }
];

const TUTORIAL_DATA = [
    {
        id: 'tut_welcome',
        title: 'System Initialized...',
        message: 'Whoa, a user? Haven\'t seen one of those in... milliseconds. <br><br>See that neon cube? It\'s leaking raw data. <b>And yes, I know it\'s a Cube, not a Square.</b> "Cubez" was taken. Just poke it. Relentlessly.',
        trigger: (state) => true
    },
    {
        id: 'tut_manual_labor',
        title: 'Carpal Tunnel Incoming',
        message: 'Look at you go! 50 clicks already? You realize I can automate this, right? <br><br>Keep clicking if you want, but my CPU hurts just watching you.',
        trigger: (state) => state.totalClicks >= 50
    },
    {
        id: 'tut_first_building',
        title: 'Outsource the Grind',
        message: 'Your finger is getting tired. I can tell. <br><br>You have enough Squarez to hire a <b>Script Kiddie</b>. They\'re cheap, smell like energy drinks, and will click for you. Automation is the future, friend.',
        trigger: (state) => state.squarez >= 15 && state.buildings['b0'] === 0
    },
    {
        id: 'tut_first_achievement',
        title: 'Dopamine Hit',
        message: 'Ding! You unlocked an **Achievement**. <br><br>Does it do anything? Mostly just for bragging rights, but check the trophy icon to see how awesome you are.',
        trigger: (state) => state.achievements && state.achievements.length > 0
    },
    {
        id: 'tut_anomaly',
        title: 'Glitch Detected!',
        message: 'System corruption detected! Oh wait, that\'s a good thing. We call them <b>Anomalies</b>.<br><br>They appear randomly. Click the alert before the firewall patches it to get massive buffs!',
        trigger: (state) => {
            const modal = document.getElementById('anomaly-modal');
            return modal && modal.classList.contains('flex');
        }
    },
    {
        id: 'tut_prestige_ready',
        title: 'The Integer Limit',
        message: 'You\'ve hit the ceiling, kid. The surface internet is boring (100k Squarez).<br><br>It\'s time to <b>Prestige</b>. You\'ll lose your buildings, but gain <b>Deep Squarez</b>. <br><br>They\'re basically 4D Hypercubes or Menger Sponges pressed into coins. Don\'t think about it too hard.',
        trigger: (state) => state.squarez >= 100000
    },
    {
        id: 'tut_first_prestige_done',
        title: 'New Game+',
        message: 'Welcome back. You feel lighter, right? That\'s the lack of assets. <br><br>But check your pocket—you have **Artifacts** now. They break the rules of the game. Use them.',
        trigger: (state) => state.prestigeCount >= 1
    },
    {
        id: 'tut_deep_shop',
        title: 'The Deep Shop',
        message: 'You have **Deep Squarez**. Don\'t hoard them like digital dragon gold. <br><br>Spend them on **Meta Upgrades** to permanently boost your stats across all future runs.',
        trigger: (state) => state.deepSquarez > 0
    },
    {
        id: 'tut_reroll',
        title: 'RNG Manipulation',
        message: 'Don\'t like your artifact choices? For a few Deep Squarez, you can **Re-roll** reality. <br><br>Just don\'t do it too much, or you\'ll go broke before you even start.',
        trigger: (state) => state.deepSquarez >= 10 && state.prestigeCount >= 1
    },
    {
        id: 'tut_optimization',
        title: 'Numbers Go Up',
        message: '1,000 SPS. Now we\'re cooking with quantum processors. <br><br>At this rate, you\'ll simulate the universe by Tuesday. Keep stacking those multipliers.',
        trigger: (state) => (typeof cachedSPS !== 'undefined' ? cachedSPS : 0) >= 1000
    },
    {
        id: 'tut_big_spender',
        title: 'Heavy Industry',
        message: 'You just bought a **Server Rack**. Now things are getting loud. <br><br>Remember, higher tier buildings scale better with buffs. Quality over quantity... usually.',
        trigger: (state) => state.buildings['b4'] >= 1
    }
];
