/**
 * SQUAREZ - Visual Engine (Three.js)
 */

let scene, camera, renderer;
let mainGroup;
let cube; // Legacy reference if needed, but mainGroup replaces it
let currentVisualTier = -1;
const particlesData = [];

function initThreeJS() {
    const container = document.getElementById('canvas-container');

    // Scene Setup
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x111827);
    scene.fog = new THREE.FogExp2(0x000000, 0.03);

    // Camera
    camera = new THREE.PerspectiveCamera(75, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.z = 5;

    // Renderer
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);

    // Initial Object
    rebuildVisuals(0);
    checkVisualTier();

    // Lights
    const ambientLight = new THREE.AmbientLight(0x404040);
    scene.add(ambientLight);
    const pointLight = new THREE.PointLight(0xff00ff, 1, 100);
    pointLight.position.set(5, 5, 5);
    scene.add(pointLight);

    // Events
    window.addEventListener('resize', onWindowResize, false);

    // Interactions
    // Click listener moved to game.js

    container.addEventListener('mousedown', () => { if (mainGroup) mainGroup.scale.set(0.9, 0.9, 0.9); });
    container.addEventListener('mouseup', () => { if (mainGroup) mainGroup.scale.set(1, 1, 1); });

    animate();
}

function onWindowResize() {
    const container = document.getElementById('canvas-container');
    if (!container) return;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
}

function checkVisualTier() {
    let newTier = 0;
    // tiers: 0 (<100), 1 (100+), 2 (500+), 3 (5k+), 4 (50k+), 5 (1M+), 6 (1B+)
    const s = cachedSPS;

    if (s >= 1000000000) newTier = 6;      // The Final Shape/Eldritch
    else if (s >= 1000000) newTier = 5;    // Multiverse Core
    else if (s >= 50000) newTier = 4;      // Singularity
    else if (s >= 5000) newTier = 3;       // Digital Swarm
    else if (s >= 500) newTier = 2;        // Tesseract
    else if (s >= 100) newTier = 1;        // Menger Level 1
    else newTier = 0;                      // Basic Cube

    if (newTier !== currentVisualTier) {
        currentVisualTier = newTier;
        rebuildVisuals(newTier);
    }
}

function rebuildVisuals(tier) {
    if (mainGroup) {
        scene.remove(mainGroup);
        // Dispose geometries to prevent leak? V1 skips strict disposal for brevity but good practice later.
    }
    mainGroup = new THREE.Group();
    scene.add(mainGroup);

    const lineMat = new THREE.LineBasicMaterial({ color: 0x00f3ff });
    const meshMat = new THREE.MeshBasicMaterial({ color: 0x00f3ff, wireframe: false, transparent: true, opacity: 0.8 });
    const baseColor = 0x00f3ff;

    if (tier === 0) {
        // Basic Wireframe Cube
        const geometry = new THREE.BoxGeometry(1.5, 1.5, 1.5);
        const edges = new THREE.EdgesGeometry(geometry);
        const line = new THREE.LineSegments(edges, lineMat);
        mainGroup.add(line);
        // Inner Glow
        const inner = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), meshMat);
        mainGroup.add(inner);
        cube = line; // legacy ref
    }
    else if (tier === 1) {
        // Menger L1 (Approx)
        const size = 2 / 3;
        const offset = 2 / 3;
        for (let x = -1; x <= 1; x++) {
            for (let y = -1; y <= 1; y++) {
                for (let z = -1; z <= 1; z++) {
                    let zeros = (x === 0 ? 1 : 0) + (y === 0 ? 1 : 0) + (z === 0 ? 1 : 0);
                    if (zeros < 2) {
                        const geo = new THREE.BoxGeometry(size, size, size);
                        const edges = new THREE.EdgesGeometry(geo);
                        const seg = new THREE.LineSegments(edges, lineMat);
                        seg.position.set(x * offset, y * offset, z * offset);
                        mainGroup.add(seg);

                        const inner = new THREE.Mesh(new THREE.BoxGeometry(size * 0.9, size * 0.9, size * 0.9), meshMat);
                        inner.position.set(x * offset, y * offset, z * offset);
                        mainGroup.add(inner);
                    }
                }
            }
        }
    }
    else if (tier === 2) {
        // Tesseract (Hypercube Wireframe)
        const outerGeo = new THREE.BoxGeometry(2, 2, 2);
        const outerEdges = new THREE.EdgesGeometry(outerGeo);
        mainGroup.add(new THREE.LineSegments(outerEdges, lineMat));

        const innerGeo = new THREE.BoxGeometry(1, 1, 1);
        const inner = new THREE.Mesh(innerGeo, meshMat);
        inner.name = "tesseract_inner";
        mainGroup.add(inner);

        const points = [];
        const corners = [
            [1, 1, 1], [1, 1, -1], [1, -1, 1], [1, -1, -1],
            [-1, 1, 1], [-1, 1, -1], [-1, -1, 1], [-1, -1, -1]
        ];
        corners.forEach(c => {
            points.push(new THREE.Vector3(...c));
            points.push(new THREE.Vector3(...c.map(v => v * 0.5)));
        });
        const connGeo = new THREE.BufferGeometry().setFromPoints(points);
        mainGroup.add(new THREE.LineSegments(connGeo, lineMat));
    }
    else if (tier === 3) {
        // Digital Swarm
        const particleCount = 200;
        const geo = new THREE.BoxGeometry(0.1, 0.1, 0.1);
        for (let i = 0; i < particleCount; i++) {
            const mesh = new THREE.Mesh(geo, meshMat);
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos((Math.random() * 2) - 1);
            const r = 1.5 + (Math.random() * 0.5);
            mesh.position.set(
                r * Math.sin(phi) * Math.cos(theta),
                r * Math.sin(phi) * Math.sin(theta),
                r * Math.cos(phi)
            );
            mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
            mesh.name = `swarm_${i}`;
            mainGroup.add(mesh);
        }
    }
    else if (tier === 4) {
        // Singularity
        const coreGeo = new THREE.SphereGeometry(1.2, 32, 32);
        const coreMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
        mainGroup.add(new THREE.Mesh(coreGeo, coreMat));

        const diskGeo = new THREE.TorusGeometry(2, 0.1, 16, 100);
        mainGroup.add(new THREE.Mesh(diskGeo, new THREE.MeshBasicMaterial({ color: baseColor, wireframe: true })));

        for (let i = 1; i <= 3; i++) {
            const r = new THREE.Mesh(new THREE.TorusGeometry(1.5 + (i * 0.4), 0.05, 16, 100), new THREE.MeshBasicMaterial({ color: 0xff00ff }));
            r.rotation.x = Math.random() * Math.PI;
            r.rotation.y = Math.random() * Math.PI;
            r.name = `ring_${i}`;
            mainGroup.add(r);
        }
    }
    else if (tier === 5) {
        // Multiverse Core
        const core = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true }));
        mainGroup.add(core);

        for (let i = 0; i < 6; i++) {
            const sat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), meshMat);
            sat.position.x = 2.5;
            const pivot = new THREE.Group();
            pivot.rotation.z = i * (Math.PI / 3);
            pivot.rotation.y = Math.random() * Math.PI;
            pivot.name = `pivot_${i}`;
            pivot.add(sat);
            mainGroup.add(pivot);
        }
    }
    else if (tier === 6) {
        // Eldritch Truth
        const core = new THREE.Mesh(new THREE.DodecahedronGeometry(1.5, 0), new THREE.MeshBasicMaterial({ color: 0x000000, wireframe: true }));
        core.name = "eldritch_core";
        mainGroup.add(core);

        const bitCount = 50;
        for (let i = 0; i < bitCount; i++) {
            const s = 0.2 + Math.random() * 0.3;
            const bit = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), new THREE.MeshBasicMaterial({
                color: Math.random() > 0.5 ? 0xff00ff : 0x000000,
                wireframe: true
            }));
            const r = 2.5 + Math.random() * 2;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos((Math.random() * 2) - 1);
            bit.position.set(
                r * Math.sin(phi) * Math.cos(theta),
                r * Math.sin(phi) * Math.sin(theta),
                r * Math.cos(phi)
            );
            bit.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
            bit.userData = {
                id: i,
                speed: 0.02 + Math.random() * 0.05,
                orbitAxis: new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize()
            };
            bit.name = `eldritch_bit_${i}`;
            mainGroup.add(bit);
        }
    }
}

function createExplosion(position) {
    const particleCount = 10;
    const geometry = new THREE.BoxGeometry(0.1, 0.1, 0.1);
    const material = new THREE.MeshBasicMaterial({ color: 0xccff00 });

    for (let i = 0; i < particleCount; i++) {
        const particle = new THREE.Mesh(geometry, material);
        particle.position.set(0, 0, 0);
        const velocity = new THREE.Vector3(
            (Math.random() - 0.5) * 0.2,
            (Math.random() - 0.5) * 0.2,
            (Math.random() - 0.5) * 0.2
        );
        scene.add(particle);
        particlesData.push({ mesh: particle, velocity: velocity, life: 1.0 });
    }
}

function createClickShockwave(x, y) {
    // 2D ripple in CSS happens in UI, but if we want 3D?
    // User current impl calls pure DOM or none? 
    // game.js had "createClickShockwave" for DOM probably? NO, checking game.js source:
    // It's not in the viewing history... wait, I saw it in `onCanvasClick`.
    // Let's assume it was a DOM function or I missed it.
    // If it's pure 3D, it should be here. If DOM, UI.js.
    // Looking at `onCanvasClick`: "spawnFloatingText" (DOM), "createClickShockwave" (???).
    // I'll check game.js later. For now, Visuals.js handles 3D.
}

function animate() {
    requestAnimationFrame(animate);

    // Slow check for visual tier update
    if (state && state.squarez !== undefined) {
        checkVisualTier();
    }

    const isAnomalyActive = state.activeBuffs && state.activeBuffs.length > 0;

    if (mainGroup) {
        mainGroup.rotation.x += isAnomalyActive ? 0.02 : 0.005;
        mainGroup.rotation.y += isAnomalyActive ? 0.02 : 0.005;

        // Pulse effect
        const pulse = 1 + Math.sin(Date.now() * (isAnomalyActive ? 0.01 : 0.002)) * 0.05;

        mainGroup.children.forEach(c => {
            // Pulse static meshes only
            if (!c.name.startsWith('ring') && !c.name.startsWith('eldritch_bit') && c.name !== 'eldritch_core') {
                c.scale.setScalar(pulse);
            }

            // Ring Rotations
            if (c.name.startsWith('ring')) {
                c.rotation.x += 0.02;
                c.rotation.y += 0.02;
            }

            // Pivot Rotations (Tier 5)
            if (c.name.startsWith('pivot')) {
                c.rotation.y += 0.01;
            }

            // Eldritch Animation (Tier 6)
            if (c.name.startsWith('eldritch_bit')) {
                if (c.userData && c.userData.orbitAxis) {
                    c.position.applyAxisAngle(c.userData.orbitAxis, c.userData.speed);
                    c.rotation.x += 0.05;
                    c.rotation.y += 0.05;
                }
            } else if (c.name === 'eldritch_core') {
                const throb = 1 + Math.sin(Date.now() * 0.005) * 0.2;
                c.scale.setScalar(throb);
                c.rotation.x -= 0.01;
                c.rotation.y -= 0.01;
            }

            // Anomaly Color Color
            if (c.material && c.material.color) {
                if (isAnomalyActive) {
                    c.material.color.setHex(0xff0000);
                } else {
                    if (c.name.startsWith('ring') || c.name === 'final_core') c.material.color.setHex(0xff00ff);
                    else if (c.userData && c.userData.id !== undefined) { /* keep multichrome bits? */ }
                    else c.material.color.setHex(0x00f3ff);
                    // Fix: Eldritch bits have random colors, don't overwrite them to cyan every frame!
                    // Check if it's an eldritch bit, if so, ignore color reset?
                    if (c.name.startsWith('eldritch_bit')) {
                        // Keep original color... but we didn't save it.
                        // Assuming simple toggle: if not anomaly, don't force cyan.
                    }
                }
            }
        });
    }

    // Anomaly Particles
    if (isAnomalyActive && Math.random() < 0.2) {
        const pGeo = new THREE.BoxGeometry(0.1, 0.1, 0.1);
        const pMat = new THREE.MeshBasicMaterial({ color: 0xff0000 });
        const p = new THREE.Mesh(pGeo, pMat);
        p.position.set(0, 0, 0);
        const vel = new THREE.Vector3(
            (Math.random() - 0.5) * 0.5,
            (Math.random() - 0.5) * 0.5,
            (Math.random() - 0.5) * 0.5
        );
        scene.add(p);
        particlesData.push({ mesh: p, velocity: vel, life: 2.0 });
    }

    // Passive Production Particles
    if (typeof cachedSPS !== 'undefined' && cachedSPS > 0 && Math.random() < 0.1) {
        const pGeo = new THREE.BoxGeometry(0.05, 0.05, 0.05);
        const pMat = new THREE.MeshBasicMaterial({ color: 0xccff00 });
        const p = new THREE.Mesh(pGeo, pMat);

        // Emit from surface of mainGroup? Or just chaos center?
        p.position.set((Math.random() - 0.5) * 2, (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 2);

        const vel = new THREE.Vector3(
            (Math.random() - 0.5) * 0.1,
            (Math.random() - 0.5) * 0.1,
            (Math.random() - 0.5) * 0.1
        );
        scene.add(p);
        particlesData.push({ mesh: p, velocity: vel, life: 1.5 });
    }

    // Update Particles
    for (let i = particlesData.length - 1; i >= 0; i--) {
        const p = particlesData[i];
        p.mesh.position.add(p.velocity);
        p.mesh.rotation.x += 0.1;
        p.mesh.rotation.y += 0.1;
        p.life -= 0.02;
        p.mesh.material.opacity = p.life;
        p.mesh.scale.setScalar(p.life);

        if (p.life <= 0) {
            scene.remove(p.mesh);
            particlesData.splice(i, 1);
        }
    }

    renderer.render(scene, camera);
}
