/**
 * SQUAREZ - Achievement Data
 * Categories: 
 * - lifetime_squarez
 * - sps
 * - deep_squarez
 * - prestige_count
 * - total_buildings
 */

const ACHIEVEMENT_DATA = [
    // --- LIFETIME SQUAREZ (20) ---
    { id: 'ac_lz_1', type: 'lifetime_squarez', value: 100, name: 'Hello World', desc: 'Earn 100 Lifetime Squarez.' },
    { id: 'ac_lz_2', type: 'lifetime_squarez', value: 1000, name: 'Kilobyte', desc: 'Earn 1,000 Lifetime Squarez.' },
    { id: 'ac_lz_3', type: 'lifetime_squarez', value: 10000, name: 'Minor Glitch', desc: 'Earn 10,000 Lifetime Squarez.' },
    { id: 'ac_lz_4', type: 'lifetime_squarez', value: 50000, name: 'Data Stream', desc: 'Earn 50,000 Lifetime Squarez.' },
    { id: 'ac_lz_5', type: 'lifetime_squarez', value: 100000, name: 'Six Figures', desc: 'Earn 100,000 Lifetime Squarez.' },
    { id: 'ac_lz_6', type: 'lifetime_squarez', value: 500000, name: 'Halfway There', desc: 'Earn 500,000 Lifetime Squarez.' },
    { id: 'ac_lz_7', type: 'lifetime_squarez', value: 1000000, name: 'Megabyte', desc: 'Earn 1,000,000 Lifetime Squarez.' },
    { id: 'ac_lz_8', type: 'lifetime_squarez', value: 5000000, name: 'Big Data', desc: 'Earn 5M Lifetime Squarez.' },
    { id: 'ac_lz_9', type: 'lifetime_squarez', value: 10000000, name: 'Data Miner', desc: 'Earn 10M Lifetime Squarez.' },
    { id: 'ac_lz_10', type: 'lifetime_squarez', value: 50000000, name: 'Server Farm', desc: 'Earn 50M Lifetime Squarez.' },
    { id: 'ac_lz_11', type: 'lifetime_squarez', value: 100000000, name: 'Gigabyte', desc: 'Earn 100M Lifetime Squarez.' },
    { id: 'ac_lz_12', type: 'lifetime_squarez', value: 500000000, name: 'Cloud Empire', desc: 'Earn 500M Lifetime Squarez.' },
    { id: 'ac_lz_13', type: 'lifetime_squarez', value: 1000000000, name: 'Billionaire', desc: 'Earn 1 Billion Lifetime Squarez.' },
    { id: 'ac_lz_14', type: 'lifetime_squarez', value: 5000000000, name: 'Five Bill', desc: 'Earn 5 Billion Lifetime Squarez.' },
    { id: 'ac_lz_15', type: 'lifetime_squarez', value: 10000000000, name: 'Terabyte', desc: 'Earn 10 Billion Lifetime Squarez.' },
    { id: 'ac_lz_16', type: 'lifetime_squarez', value: 100000000000, name: 'Database', desc: 'Earn 100 Billion Lifetime Squarez.' },
    { id: 'ac_lz_17', type: 'lifetime_squarez', value: 1000000000000, name: 'Petabyte', desc: 'Earn 1 Trillion Lifetime Squarez.' },
    { id: 'ac_lz_18', type: 'lifetime_squarez', value: 1000000000000000, name: 'Exabyte', desc: 'Earn 1 Quadrillion Lifetime Squarez.' },
    { id: 'ac_lz_19', type: 'lifetime_squarez', value: 1000000000000000000, name: 'Zettabyte', desc: 'Earn 1 Quintillion Lifetime Squarez.' },
    { id: 'ac_lz_20', type: 'lifetime_squarez', value: 999999999999999999999, name: 'Yottabyte', desc: 'Break the integer limit. It\'s full of stars (and cubes).' },

    // --- SPS MILESTONES (20) ---
    { id: 'ac_sps_1', type: 'sps', value: 10, name: 'Slow Start', desc: 'Reach 10 SPS.' },
    { id: 'ac_sps_2', type: 'sps', value: 50, name: 'Picking Up', desc: 'Reach 50 SPS.' },
    { id: 'ac_sps_3', type: 'sps', value: 100, name: 'Triple Digits', desc: 'Reach 100 SPS.' },
    { id: 'ac_sps_4', type: 'sps', value: 500, name: 'Flowing', desc: 'Reach 500 SPS.' },
    { id: 'ac_sps_5', type: 'sps', value: 1000, name: 'Kilo-SPS', desc: 'Reach 1,000 SPS.' },
    { id: 'ac_sps_6', type: 'sps', value: 5000, name: 'High Speed', desc: 'Reach 5,000 SPS.' },
    { id: 'ac_sps_7', type: 'sps', value: 10000, name: 'Broadband', desc: 'Reach 10,000 SPS.' },
    { id: 'ac_sps_8', type: 'sps', value: 50000, name: 'Fiber Optic', desc: 'Reach 50,000 SPS.' },
    { id: 'ac_sps_9', type: 'sps', value: 100000, name: 'Light Speed', desc: 'Reach 100k SPS.' },
    { id: 'ac_sps_10', type: 'sps', value: 500000, name: 'Warp Speed', desc: 'Reach 500k SPS.' },
    { id: 'ac_sps_11', type: 'sps', value: 1000000, name: 'Mega-Processor', desc: 'Reach 1M SPS.' },
    { id: 'ac_sps_12', type: 'sps', value: 5000000, name: 'Supercomputer', desc: 'Reach 5M SPS.' },
    { id: 'ac_sps_13', type: 'sps', value: 10000000, name: 'Hypercomputer', desc: 'Reach 10M SPS.' },
    { id: 'ac_sps_14', type: 'sps', value: 50000000, name: 'Quantum Leap', desc: 'Reach 50M SPS.' },
    { id: 'ac_sps_15', type: 'sps', value: 100000000, name: 'Giga-SPS', desc: 'Reach 100M SPS.' },
    { id: 'ac_sps_16', type: 'sps', value: 500000000, name: 'Simulation Theory', desc: 'Reach 500M SPS.' },
    { id: 'ac_sps_17', type: 'sps', value: 1000000000, name: 'Reality Engine', desc: 'Reach 1 Billion SPS.' },
    { id: 'ac_sps_18', type: 'sps', value: 10000000000, name: 'Universe Simulator', desc: 'Reach 10 Billion SPS.' },
    { id: 'ac_sps_19', type: 'sps', value: 100000000000, name: 'Multiverse Core', desc: 'Reach 100 Billion SPS.' },
    { id: 'ac_sps_20', type: 'sps', value: 1000000000000, name: 'Omniscience', desc: 'Reach 1 Trillion SPS.' },

    // --- BUILDING COUNTS (20) ---
    { id: 'ac_bld_1', type: 'total_buildings', value: 10, name: 'Construction Begins', desc: 'Own 10 Buildings.' },
    { id: 'ac_bld_2', type: 'total_buildings', value: 25, name: 'Expansion', desc: 'Own 25 Buildings.' },
    { id: 'ac_bld_3', type: 'total_buildings', value: 50, name: 'Village', desc: 'Own 50 Buildings.' },
    { id: 'ac_bld_4', type: 'total_buildings', value: 100, name: 'City', desc: 'Own 100 Buildings.' },
    { id: 'ac_bld_5', type: 'total_buildings', value: 150, name: 'Metropolis', desc: 'Own 150 Buildings.' },
    { id: 'ac_bld_6', type: 'total_buildings', value: 200, name: 'Megacity', desc: 'Own 200 Buildings.' },
    { id: 'ac_bld_7', type: 'total_buildings', value: 300, name: 'Planet', desc: 'Own 300 Buildings.' },
    { id: 'ac_bld_8', type: 'total_buildings', value: 400, name: 'System', desc: 'Own 400 Buildings.' },
    { id: 'ac_bld_9', type: 'total_buildings', value: 500, name: 'Sector', desc: 'Own 500 Buildings.' },
    { id: 'ac_bld_10', type: 'total_buildings', value: 600, name: 'Galaxy', desc: 'Own 600 Buildings.' },
    { id: 'ac_bld_11', type: 'total_buildings', value: 700, name: 'Cluster', desc: 'Own 700 Buildings.' },
    { id: 'ac_bld_12', type: 'total_buildings', value: 800, name: 'Supercluster', desc: 'Own 800 Buildings.' },
    { id: 'ac_bld_13', type: 'total_buildings', value: 900, name: 'Filament', desc: 'Own 900 Buildings.' },
    { id: 'ac_bld_14', type: 'total_buildings', value: 1000, name: 'Cosmos', desc: 'Own 1000 Buildings.' },
    { id: 'ac_bld_15', type: 'total_buildings', value: 1200, name: 'Multiverse', desc: 'Own 1200 Buildings.' },
    { id: 'ac_bld_16', type: 'total_buildings', value: 1500, name: 'Dimension', desc: 'Own 1500 Buildings.' },
    { id: 'ac_bld_17', type: 'total_buildings', value: 2000, name: 'Reality', desc: 'Own 2000 Buildings.' },
    { id: 'ac_bld_18', type: 'total_buildings', value: 2500, name: 'Dream', desc: 'Own 2500 Buildings.' },
    { id: 'ac_bld_19', type: 'total_buildings', value: 3000, name: 'Nightmare', desc: 'Own 3000 Buildings.' },
    { id: 'ac_bld_20', type: 'total_buildings', value: 5000, name: 'Limitless', desc: 'Own 5000 Buildings.' },

    // --- PRESTIGE COUNT (10) ---
    { id: 'ac_pr_1', type: 'prestige_count', value: 1, name: 'First Reboot', desc: 'Prestige 1 time.' },
    { id: 'ac_pr_2', type: 'prestige_count', value: 5, name: 'System Admin', desc: 'Prestige 5 times.' },
    { id: 'ac_pr_3', type: 'prestige_count', value: 10, name: 'Frequent Flyer', desc: 'Prestige 10 times.' },
    { id: 'ac_pr_4', type: 'prestige_count', value: 25, name: 'Time Traveler', desc: 'Prestige 25 times.' },
    { id: 'ac_pr_5', type: 'prestige_count', value: 50, name: 'Loop Master', desc: 'Prestige 50 times.' },
    { id: 'ac_pr_6', type: 'prestige_count', value: 100, name: 'Centennial', desc: 'Prestige 100 times.' },
    { id: 'ac_pr_7', type: 'prestige_count', value: 250, name: 'Eternal', desc: 'Prestige 250 times.' },
    { id: 'ac_pr_8', type: 'prestige_count', value: 500, name: 'Immortal', desc: 'Prestige 500 times.' },
    { id: 'ac_pr_9', type: 'prestige_count', value: 750, name: 'Divine', desc: 'Prestige 750 times.' },
    { id: 'ac_pr_10', type: 'prestige_count', value: 1000, name: 'Big Bang', desc: 'Prestige 1000 times.' },

    // --- DEEP SQUAREZ (15) ---
    { id: 'ac_ds_1', type: 'deep_squarez', value: 1, name: 'Going Deep', desc: 'Have 1 Deep Squarez. (It\'s a Hypercube, we checked).' },
    { id: 'ac_ds_2', type: 'deep_squarez', value: 10, name: 'Depths', desc: 'Have 10 Deep Squarez.' },
    { id: 'ac_ds_3', type: 'deep_squarez', value: 50, name: 'Abyss', desc: 'Have 50 Deep Squarez.' },
    { id: 'ac_ds_4', type: 'deep_squarez', value: 100, name: 'VoidWalker', desc: 'Have 100 Deep Squarez.' },
    { id: 'ac_ds_5', type: 'deep_squarez', value: 500, name: 'Deep Diver', desc: 'Have 500 Deep Squarez.' },
    { id: 'ac_ds_6', type: 'deep_squarez', value: 1000, name: 'Pressure', desc: 'Have 1,000 Deep Squarez.' },
    { id: 'ac_ds_7', type: 'deep_squarez', value: 5000, name: 'Crushing', desc: 'Have 5,000 Deep Squarez.' },
    { id: 'ac_ds_8', type: 'deep_squarez', value: 10000, name: 'Submarine', desc: 'Have 10,000 Deep Squarez.' },
    { id: 'ac_ds_9', type: 'deep_squarez', value: 50000, name: 'Leviathan', desc: 'Have 50k Deep Squarez.' },
    { id: 'ac_ds_10', type: 'deep_squarez', value: 100000, name: 'Kraken', desc: 'Have 100k Deep Squarez.' },
    { id: 'ac_ds_11', type: 'deep_squarez', value: 500000, name: 'Cthulhu', desc: 'Have 500k Deep Squarez.' },
    { id: 'ac_ds_12', type: 'deep_squarez', value: 1000000, name: 'Ancient', desc: 'Have 1M Deep Squarez.' },
    { id: 'ac_ds_13', type: 'deep_squarez', value: 10000000, name: 'Eldritch', desc: 'Have 10M Deep Squarez.' },
    { id: 'ac_ds_14', type: 'deep_squarez', value: 100000000, name: 'Cosmic Horror', desc: 'Have 100M Deep Squarez.' },
    { id: 'ac_ds_15', type: 'deep_squarez', value: 1000000000, name: 'The Deep', desc: 'Have 1B Deep Squarez.' },

    // --- BUILDING SPECIFIC (15) ---
    // Script Kiddie specific
    { id: 'ac_spec_1', type: 'total_b0', value: 50, name: 'Copy Paster', desc: 'Own 50 Script Kiddies.' },
    { id: 'ac_spec_2', type: 'total_b0', value: 100, name: 'Stack Overflow', desc: 'Own 100 Script Kiddies.' },

    // Server Rack specific
    { id: 'ac_spec_3', type: 'total_b4', value: 50, name: 'Server Farmer', desc: 'Own 50 Server Racks.' },
    { id: 'ac_spec_4', type: 'total_b4', value: 150, name: 'Data Hoarder', desc: 'Own 150 Server Racks.' },

    // AI Hive Mind specific
    { id: 'ac_spec_5', type: 'total_b10', value: 10, name: 'Assimilation', desc: 'Own 10 AI Hive Minds.' },
    { id: 'ac_spec_6', type: 'total_b10', value: 50, name: 'Resistance is Futile', desc: 'Own 50 AI Hive Minds.' },

    // Dyson Sphere specific
    { id: 'ac_spec_7', type: 'total_b16', value: 1, name: 'Solar Power', desc: 'Build your first Dyson Sphere.' },
    { id: 'ac_spec_8', type: 'total_b16', value: 10, name: 'Star Eater', desc: 'Own 10 Dyson Spheres.' },

    // Final Shape specific
    { id: 'ac_spec_9', type: 'total_b25', value: 1, name: 'The End', desc: 'Own 1 "The Final Shape".' },
    { id: 'ac_spec_10', type: 'total_b25', value: 5, name: 'Perfectionist', desc: 'Own 5 "The Final Shapes".' },

    // Clicker specific
    { id: 'ac_click_1', type: 'click_count', value: 1000, name: 'Tired Finger', desc: 'Click 1,000 times.' },
    { id: 'ac_click_2', type: 'click_count', value: 10000, name: 'Broken Mouse', desc: 'Click 10,000 times.' },
    { id: 'ac_click_3', type: 'click_count', value: 50000, name: 'Auto-Clicker?', desc: 'Click 50,000 times.' },
    { id: 'ac_click_4', type: 'click_count', value: 100000, name: 'Carpal Tunnel', desc: 'Click 100,000 times.' },
    { id: 'ac_click_5', type: 'click_count', value: 1000000, name: 'Robot', desc: 'Click 1,000,000 times.' }
];
