// ==================== LOBBY 3D COMPLETE ====================
// Lobby 3D dengan toko, tungku, trade meja, altar gacha, papan ranking

import * as THREE from 'three';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { getInventory } from './inventory.js';
import { getCraftingSystem } from './crafting3d.js';
import { getTradeSystem } from './trade.js';
import { getGachaSystem } from './gacha.js';
import { getGuildSystem } from './guild.js';
import { getRankingSystem } from './ranking.js';
import { getDailySystem } from './daily.js';

class Lobby3D {
    constructor(scene, camera, labelRenderer) {
        this.scene = scene;
        this.camera = camera;
        this.labelRenderer = labelRenderer;
        this.controls = null;
        this.playerMesh = null;
        this.npcs = [];
        this.interactableObjects = [];
        
        // Colors
        this.colors = {
            floor: 0x2a1a3e,
            wall: 0x1a0a2e,
            pillar: 0x8866aa,
            gold: 0xffd700,
            wood: 0x8B5A2B,
            shop: 0x2a5a2a,
            fire: 0xff6600
        };
    }
    
    init() {
        this.createFloor();
        this.createWallsAndPillars();
        this.createLighting();
        this.createNPCArea();
        this.createCraftingArea();
        this.createTradeArea();
        this.createGachaArea();
        this.createRankingArea();
        this.createGuildArea();
        this.createDecoration();
        this.createPlayerSpawn();
        this.createParticleEffects();
        
        console.log('🏰 Lobby 3D loaded!');
    }
    
    createFloor() {
        // Main floor circle
        const floorMat = new THREE.MeshStandardMaterial({ color: this.colors.floor, roughness: 0.4, metalness: 0.3 });
        const floor = new THREE.Mesh(new THREE.CylinderGeometry(14, 14, 0.2, 48), floorMat);
        floor.position.y = -0.1;
        floor.receiveShadow = true;
        this.scene.add(floor);
        
        // Concentric rings
        const ringMat = new THREE.MeshStandardMaterial({ color: this.colors.gold, emissive: 0x442200 });
        for (let i = 1; i <= 3; i++) {
            const ring = new THREE.Mesh(new THREE.TorusGeometry(i * 3.5, 0.05, 32, 120), ringMat);
            ring.rotation.x = Math.PI / 2;
            ring.position.y = -0.05;
            this.scene.add(ring);
        }
        
        // Center emblem (7-pointed star)
        const starPoints = [];
        for (let i = 0; i < 7; i++) {
            const angle = (i * 2 * Math.PI / 7) - Math.PI / 2;
            const r1 = 0.8;
            const r2 = 1.2;
            starPoints.push(new THREE.Vector2(Math.cos(angle) * r1, Math.sin(angle) * r1));
            starPoints.push(new THREE.Vector2(Math.cos(angle + Math.PI / 7) * r2, Math.sin(angle + Math.PI / 7) * r2));
        }
        const starShape = new THREE.Shape(starPoints);
        const starGeo = new THREE.ShapeGeometry(starShape);
        const starMat = new THREE.MeshStandardMaterial({ color: this.colors.gold, metalness: 0.8, emissive: 0x442200 });
        const star = new THREE.Mesh(starGeo, starMat);
        star.rotation.x = -Math.PI / 2;
        star.position.y = -0.04;
        star.scale.set(0.4, 0.4, 1);
        this.scene.add(star);
    }
    
    createWallsAndPillars() {
        // Outer pillars (14 pillars around the circle)
        const pillarMat = new THREE.MeshStandardMaterial({ color: this.colors.pillar, metalness: 0.5, roughness: 0.3 });
        for (let i = 0; i < 14; i++) {
            const angle = (i / 14) * Math.PI * 2;
            const radius = 11.5;
            const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.65, 3.5, 8), pillarMat);
            pillar.position.x = Math.cos(angle) * radius;
            pillar.position.z = Math.sin(angle) * radius;
            pillar.position.y = 1.75;
            pillar.castShadow = true;
            this.scene.add(pillar);
            
            // Torch on pillar
            const torchMat = new THREE.MeshStandardMaterial({ color: 0xffaa44, emissive: 0xff4400 });
            const torch = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 0.4, 6), torchMat);
            torch.position.y = 2.8;
            pillar.add(torch);
            
            // Fire effect
            const fireMat = new THREE.MeshStandardMaterial({ color: 0xff6600, emissive: 0xff3300 });
            const fire = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 6), fireMat);
            fire.position.y = 3.0;
            pillar.add(fire);
        }
        
        // 7 Inner pillars (representing 7 floors)
        for (let i = 0; i < 7; i++) {
            const angle = (i / 7) * Math.PI * 2;
            const radius = 8;
            const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.75, 3, 8), pillarMat);
            pillar.position.x = Math.cos(angle) * radius;
            pillar.position.z = Math.sin(angle) * radius;
            pillar.position.y = 1.5;
            pillar.castShadow = true;
            this.scene.add(pillar);
            
            // Floor number label
            const div = document.createElement('div');
            div.textContent = `🏰 FLOOR ${i + 1}`;
            div.style.color = '#ffaa44';
            div.style.fontSize = '12px';
            div.style.fontWeight = 'bold';
            div.style.backgroundColor = 'rgba(0,0,0,0.6)';
            div.style.padding = '3px 8px';
            div.style.borderRadius = '15px';
            div.style.border = '1px solid #ff6600';
            const label = new CSS2DObject(div);
            label.position.set(Math.cos(angle) * 8.5, 2.3, Math.sin(angle) * 8.5);
            this.scene.add(label);
        }
    }
    
    createLighting() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0x404060, 0.6);
        this.scene.add(ambientLight);
        
        // Main directional light
        const dirLight = new THREE.DirectionalLight(0xffccaa, 1);
        dirLight.position.set(10, 20, 5);
        dirLight.castShadow = true;
        dirLight.shadow.mapSize.width = 1024;
        dirLight.shadow.mapSize.height = 1024;
        this.scene.add(dirLight);
        
        // Fill light from below
        const fillLight = new THREE.PointLight(0x4466cc, 0.5);
        fillLight.position.set(0, -2, 0);
        this.scene.add(fillLight);
        
        // Center light
        const centerLight = new THREE.PointLight(0xffaa44, 0.8, 15);
        centerLight.position.set(0, 2, 0);
        this.scene.add(centerLight);
        
        // Dynamic torch lights
        this.torchLights = [];
        for (let i = 0; i < 14; i++) {
            const angle = (i / 14) * Math.PI * 2;
            const radius = 11.5;
            const light = new THREE.PointLight(0xff6600, 0.5, 12);
            light.position.set(Math.cos(angle) * radius, 2.8, Math.sin(angle) * radius);
            this.scene.add(light);
            this.torchLights.push(light);
        }
    }
    
    createNPCArea() {
        // Shop counter
        const counterMat = new THREE.MeshStandardMaterial({ color: 0x2a5a2a, roughness: 0.4 });
        const counter = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1, 1.8), counterMat);
        counter.position.set(-4, 0.5, 3);
        counter.castShadow = true;
        this.scene.add(counter);
        
        // Roof over shop
        const roofMat = new THREE.MeshStandardMaterial({ color: 0x6a3a1a });
        const roof = new THREE.Mesh(new THREE.ConeGeometry(1.4, 0.8, 4), roofMat);
        roof.position.set(-4, 1.2, 3);
        this.scene.add(roof);
        
        // Shop sign
        const signMat = new THREE.MeshStandardMaterial({ color: 0xff6600 });
        const sign = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.2, 0.1), signMat);
        sign.position.set(-4, 1.5, 3.9);
        this.scene.add(sign);
        
        // NPC Vendor
        const npcGroup = this.createNPC(-3.5, 0, 3.5, 0xaa8866, 0xffccaa, "🧙 PEDAGANG");
        this.scene.add(npcGroup);
        
        // NPC label
        const vendorLabel = this.createCSS2DLabel("🏪 TOKO MATERIAL\nRestock setiap 3 menit", -3.5, 1.2, 3.5, "#ffaa44");
        this.scene.add(vendorLabel);
        
        // Floating material displays
        const materials = [
            { name: "Batu Granit", tier: 1, pos: [-4.5, 1.1, 3.2] },
            { name: "Perak Kabut", tier: 2, pos: [-4.2, 1.1, 3.8] },
            { name: "Ruby", tier: 3, pos: [-3.8, 1.1, 4] },
            { name: "Bloodstone", tier: 4, pos: [-3.3, 1.1, 3.7] },
            { name: "Voidite", tier: 5, pos: [-3.5, 1.1, 3.2] }
        ];
        
        materials.forEach(mat => {
            const box = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.4), 
                new THREE.MeshStandardMaterial({ color: this.getTierColor(mat.tier), emissive: mat.tier >= 4 ? 0x442200 : 0x000000 }));
            box.position.set(mat.pos[0], mat.pos[1], mat.pos[2]);
            box.castShadow = true;
            this.scene.add(box);
            this.interactableObjects.push({ mesh: box, type: 'shop', data: mat });
        });
    }
    
    createCraftingArea() {
        // Forge base
        const forgeMat = new THREE.MeshStandardMaterial({ color: 0x444444, metalness: 0.7 });
        const forgeBase = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.4, 1.6), forgeMat);
        forgeBase.position.set(5, 0.2, -2);
        forgeBase.castShadow = true;
        this.scene.add(forgeBase);
        
        // Anvil
        const anvilMat = new THREE.MeshStandardMaterial({ color: 0x666666, metalness: 0.8 });
        const anvilBase = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.3, 0.6), anvilMat);
        anvilBase.position.set(5, 0.5, -2);
        anvilBase.castShadow = true;
        this.scene.add(anvilBase);
        
        const anvilTop = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.5, 0.2, 6), anvilMat);
        anvilTop.position.set(5, 0.7, -2);
        anvilTop.castShadow = true;
        this.scene.add(anvilTop);
        
        // Fire effect
        const fireMat = new THREE.MeshStandardMaterial({ color: 0xff6600, emissive: 0xff3300 });
        const fire = new THREE.Mesh(new THREE.SphereGeometry(0.25, 8, 8), fireMat);
        fire.position.set(5, 0.4, -2);
        this.scene.add(fire);
        
        // Anvil particles
        this.anvilParticles = [];
        for (let i = 0; i < 30; i++) {
            const particle = new THREE.Mesh(new THREE.SphereGeometry(0.03, 4, 4), new THREE.MeshStandardMaterial({ color: 0xffaa44 }));
            particle.visible = false;
            this.scene.add(particle);
            this.anvilParticles.push(particle);
        }
        
        // Crafting label
        const craftLabel = this.createCSS2DLabel("⚒️ TUNGKU CRAFTING ⚒️\nCraft senjata dari material", 5, 1.2, -2, "#ffaa44");
        this.scene.add(craftLabel);
        
        // Interactable area
        const interactArea = new THREE.Mesh(new THREE.BoxGeometry(2, 0.1, 2), new THREE.MeshStandardMaterial({ color: 0xff6600, transparent: true, opacity: 0.3 }));
        interactArea.position.set(5, 0.05, -2);
        this.scene.add(interactArea);
        this.interactableObjects.push({ mesh: interactArea, type: 'crafting', data: null });
    }
    
    createTradeArea() {
        // Table
        const tableMat = new THREE.MeshStandardMaterial({ color: 0x8B5A2B });
        const tableTop = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.15, 1.2), tableMat);
        tableTop.position.set(-2, 0.5, -4);
        tableTop.castShadow = true;
        this.scene.add(tableTop);
        
        // Table legs
        const legMat = new THREE.MeshStandardMaterial({ color: 0x5a3a1a });
        const legPositions = [[-2.7, 0, -4.5], [-2.7, 0, -3.5], [-1.3, 0, -4.5], [-1.3, 0, -3.5]];
        legPositions.forEach(pos => {
            const leg = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.5, 0.15), legMat);
            leg.position.set(pos[0], pos[1] + 0.25, pos[2]);
            leg.castShadow = true;
            this.scene.add(leg);
        });
        
        // Left chair
        this.createChair(-2.8, 0, -3.5, 0);
        // Right chair
        this.createChair(-1.2, 0, -3.5, 0);
        
        // Table cloth
        const clothMat = new THREE.MeshStandardMaterial({ color: 0x8B0000 });
        const cloth = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.05, 1.5), clothMat);
        cloth.position.set(-2, 0.6, -4);
        this.scene.add(cloth);
        
        // Trade label
        const tradeLabel = this.createCSS2DLabel("🤝 AREA TRADE 🤝\nDuduk di kursi untuk trade", -2, 1, -4, "#ffaa44");
        this.scene.add(tradeLabel);
        
        // Interactable chairs
        const leftChairArea = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.1, 0.8), new THREE.MeshStandardMaterial({ color: 0x44ff44, transparent: true, opacity: 0.3 }));
        leftChairArea.position.set(-2.8, 0.05, -3.5);
        this.scene.add(leftChairArea);
        this.interactableObjects.push({ mesh: leftChairArea, type: 'trade_seat', data: 'left' });
        
        const rightChairArea = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.1, 0.8), new THREE.MeshStandardMaterial({ color: 0x44ff44, transparent: true, opacity: 0.3 }));
        rightChairArea.position.set(-1.2, 0.05, -3.5);
        this.scene.add(rightChairArea);
        this.interactableObjects.push({ mesh: rightChairArea, type: 'trade_seat', data: 'right' });
    }
    
    createChair(x, y, z, rotation) {
        const chairMat = new THREE.MeshStandardMaterial({ color: 0x6a4a2a });
        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.1, 0.7), chairMat);
        seat.position.set(x, y + 0.1, z);
        seat.castShadow = true;
        this.scene.add(seat);
        
        const back = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.4, 0.1), chairMat);
        back.position.set(x, y + 0.35, z - 0.35);
        back.castShadow = true;
        this.scene.add(back);
    }
    
    createGachaArea() {
        // Altar base
        const altarMat = new THREE.MeshStandardMaterial({ color: 0x8866cc, metalness: 0.3 });
        const altarBase = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 0.6, 8), altarMat);
        altarBase.position.set(4, 0.3, 4);
        altarBase.castShadow = true;
        this.scene.add(altarBase);
        
        // Altar crystal
        const crystalMat = new THREE.MeshStandardMaterial({ color: 0xff66ff, emissive: 0xff44ff });
        const crystal = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.5, 0.8, 6), crystalMat);
        crystal.position.set(4, 0.8, 4);
        crystal.castShadow = true;
        this.scene.add(crystal);
        
        // Floating orbs around altar
        this.gachaOrbs = [];
        for (let i = 0; i < 7; i++) {
            const angle = (i / 7) * Math.PI * 2;
            const orb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), new THREE.MeshStandardMaterial({ color: 0xff88ff, emissive: 0xff44ff }));
            orb.position.set(4 + Math.cos(angle) * 0.9, 0.6 + Math.sin(angle * 2) * 0.1, 4 + Math.sin(angle) * 0.9);
            this.scene.add(orb);
            this.gachaOrbs.push(orb);
        }
        
        // Beam effect (particle system)
        this.gachaParticles = [];
        for (let i = 0; i < 50; i++) {
            const particle = new THREE.Mesh(new THREE.SphereGeometry(0.05, 4, 4), new THREE.MeshStandardMaterial({ color: 0xff88ff, emissive: 0xff44ff }));
            particle.visible = false;
            this.scene.add(particle);
            this.gachaParticles.push(particle);
        }
        
        // Gacha label
        const gachaLabel = this.createCSS2DLabel("🎲 ALTAR GACHA 🎲\nDapatkan karakter baru!", 4, 1.5, 4, "#ffaa44");
        this.scene.add(gachaLabel);
        
        // Interactable area
        const interactArea = new THREE.Mesh(new THREE.BoxGeometry(2, 0.1, 2), new THREE.MeshStandardMaterial({ color: 0xff66ff, transparent: true, opacity: 0.3 }));
        interactArea.position.set(4, 0.05, 4);
        this.scene.add(interactArea);
        this.interactableObjects.push({ mesh: interactArea, type: 'gacha', data: null });
    }
    
    createRankingArea() {
        // Billboard
        const boardMat = new THREE.MeshStandardMaterial({ color: 0x8B5A2B });
        const board = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.1, 1.6), boardMat);
        board.position.set(-5, 1, -3);
        board.castShadow = true;
        this.scene.add(board);
        
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.8, 0.15), boardMat);
        post.position.set(-5, 0.4, -3);
        post.castShadow = true;
        this.scene.add(post);
        
        // Board screen (glowing)
        const screenMat = new THREE.MeshStandardMaterial({ color: 0x1a1a2e, emissive: 0x113355 });
        const screen = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.05, 1.2), screenMat);
        screen.position.set(-5, 1, -2.2);
        this.scene.add(screen);
        
        // Ranking label
        const rankLabel = this.createCSS2DLabel("🏆 RANKING 🏆\nTop 50 Petualang", -5, 1.3, -2.5, "#ffaa44");
        this.scene.add(rankLabel);
        
        // Interactable area
        const interactArea = new THREE.Mesh(new THREE.BoxGeometry(2, 0.1, 2), new THREE.MeshStandardMaterial({ color: 0xffaa44, transparent: true, opacity: 0.3 }));
        interactArea.position.set(-5, 0.05, -3);
        this.scene.add(interactArea);
        this.interactableObjects.push({ mesh: interactArea, type: 'ranking', data: null });
    }
    
    createGuildArea() {
        // Guild table
        const tableMat = new THREE.MeshStandardMaterial({ color: 0x6a3a1a });
        const table = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.2, 1), tableMat);
        table.position.set(-3, 0.3, -5);
        table.castShadow = true;
        this.scene.add(table);
        
        // Crystal on table
        const crystalMat = new THREE.MeshStandardMaterial({ color: 0x44aaff, emissive: 0x2288cc });
        const crystal = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 0.4, 6), crystalMat);
        crystal.position.set(-3, 0.55, -5);
        this.scene.add(crystal);
        
        // Guild label
        const guildLabel = this.createCSS2DLabel("🏛️ GUILD HALL 🏛️\nBuat atau cari guild", -3, 1, -5, "#44aaff");
        this.scene.add(guildLabel);
        
        // Interactable area
        const interactArea = new THREE.Mesh(new THREE.BoxGeometry(2, 0.1, 2), new THREE.MeshStandardMaterial({ color: 0x44aaff, transparent: true, opacity: 0.3 }));
        interactArea.position.set(-3, 0.05, -5);
        this.scene.add(interactArea);
        this.interactableObjects.push({ mesh: interactArea, type: 'guild', data: null });
    }
    
    createDecoration() {
        // Rugs
        const rugMat = new THREE.MeshStandardMaterial({ color: 0x8B0000, roughness: 0.8 });
        const rugPositions = [[-5, -0.05, 2], [5, -0.05, -1], [0, -0.05, -3]];
        rugPositions.forEach(pos => {
            const rug = new THREE.Mesh(new THREE.BoxGeometry(2, 0.05, 1.5), rugMat);
            rug.position.set(pos[0], pos[1], pos[2]);
            rug.rotation.y = Math.random() * Math.PI;
            rug.receiveShadow = true;
            this.scene.add(rug);
        });
        
        // Flower pots
        const potMat = new THREE.MeshStandardMaterial({ color: 0xaa8866 });
        const plantMat = new THREE.MeshStandardMaterial({ color: 0x44aa44 });
        const potPositions = [[-6, 0, 1], [6, 0, 1], [-6, 0, -2], [6, 0, -2]];
        potPositions.forEach(pos => {
            const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.2, 0.3, 6), potMat);
            pot.position.set(pos[0], pos[1] + 0.15, pos[2]);
            pot.castShadow = true;
            this.scene.add(pot);
            
            const plant = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.35, 4), plantMat);
            plant.position.set(pos[0], pos[1] + 0.45, pos[2]);
            plant.castShadow = true;
            this.scene.add(plant);
        });
        
        // Banners
        const bannerMat = new THREE.MeshStandardMaterial({ color: 0xff6600 });
        const bannerPositions = [[-7, 2, 0], [7, 2, 0], [0, 2, -7], [0, 2, 7]];
        bannerPositions.forEach(pos => {
            const pole = new THREE.Mesh(new THREE.BoxGeometry(0.1, 3, 0.1), new THREE.MeshStandardMaterial({ color: 0xaa8866 }));
            pole.position.set(pos[0], pos[1], pos[2]);
            pole.castShadow = true;
            this.scene.add(pole);
            
            const banner = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.05, 0.8), bannerMat);
            banner.position.set(pos[0], pos[1] + 1.2, pos[2]);
            banner.castShadow = true;
            this.scene.add(banner);
        });
    }
    
    createPlayerSpawn() {
        // Spawn point marker
        const spawnMat = new THREE.MeshStandardMaterial({ color: 0x44ff44, emissive: 0x44ff44, transparent: true, opacity: 0.5 });
        const spawnMarker = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.05, 8), spawnMat);
        spawnMarker.position.set(0, -0.05, 0);
        this.scene.add(spawnMarker);
        
        // Spawn light
        const spawnLight = new THREE.PointLight(0x44ff44, 0.5, 5);
        spawnLight.position.set(0, 1, 0);
        this.scene.add(spawnLight);
        
        this.playerSpawnPoint = { x: 0, y: 0, z: 0 };
    }
    
    createParticleEffects() {
        // Floating dust particles
        this.dustParticles = [];
        for (let i = 0; i < 200; i++) {
            const particle = new THREE.Mesh(new THREE.SphereGeometry(0.03, 4, 4), 
                new THREE.MeshStandardMaterial({ color: 0xffaa66, emissive: 0x442200 }));
            particle.position.set((Math.random() - 0.5) * 24, Math.random() * 4, (Math.random() - 0.5) * 24);
            this.scene.add(particle);
            this.dustParticles.push(particle);
        }
        
        // Candle flames
        this.candleFires = [];
        for (let i = 0; i < 20; i++) {
            const fire = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), 
                new THREE.MeshStandardMaterial({ color: 0xff6600, emissive: 0xff3300 }));
            const angle = Math.random() * Math.PI * 2;
            const radius = 9 + Math.random() * 2;
            fire.position.set(Math.cos(angle) * radius, 0.5, Math.sin(angle) * radius);
            this.scene.add(fire);
            this.candleFires.push(fire);
        }
    }
    
    createNPC(x, y, z, bodyColor, skinColor, name) {
        const group = new THREE.Group();
        
        const bodyMat = new THREE.MeshStandardMaterial({ color: bodyColor });
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1, 0.6), bodyMat);
        body.position.y = 0.5;
        body.castShadow = true;
        group.add(body);
        
        const skinMat = new THREE.MeshStandardMaterial({ color: skinColor });
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 16), skinMat);
        head.position.y = 1.05;
        head.castShadow = true;
        group.add(head);
        
        const eyeMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
        const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 16), eyeMat);
        leftEye.position.set(-0.12, 1.12, 0.38);
        const rightEye = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 16), eyeMat);
        rightEye.position.set(0.12, 1.12, 0.38);
        group.add(leftEye);
        group.add(rightEye);
        
        const pupilMat = new THREE.MeshStandardMaterial({ color: 0x000000 });
        const leftPupil = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 16), pupilMat);
        leftPupil.position.set(-0.12, 1.1, 0.45);
        const rightPupil = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 16), pupilMat);
        rightPupil.position.set(0.12, 1.1, 0.45);
        group.add(leftPupil);
        group.add(rightPupil);
        
        group.position.set(x, y, z);
        
        // Name label
        const label = this.createCSS2DLabel(name, x, 1.6, z, "#ffaa44");
        this.scene.add(label);
        
        return group;
    }
    
    createCSS2DLabel(text, x, y, z, color = "#ffffff") {
        const div = document.createElement('div');
        div.textContent = text;
        div.style.color = color;
        div.style.fontSize = '12px';
        div.style.fontWeight = 'bold';
        div.style.backgroundColor = 'rgba(0,0,0,0.7)';
        div.style.padding = '4px 8px';
        div.style.borderRadius = '15px';
        div.style.border = `1px solid ${color}`;
        div.style.textAlign = 'center';
        div.style.whiteSpace = 'pre-line';
        const label = new CSS2DObject(div);
        label.position.set(x, y, z);
        return label;
    }
    
    getTierColor(tier) {
        const colors = { 1: 0x9e9e9e, 2: 0x4caf50, 3: 0x9c27b0, 4: 0xff9800, 5: 0xf44336, 6: 0xffd700 };
        return colors[tier] || 0xffffff;
    }
    
    animate() {
        const time = Date.now() * 0.003;
        
        // Animate torch lights
        this.torchLights?.forEach((light, i) => {
            light.intensity = 0.4 + Math.sin(time * 3 + i) * 0.15;
        });
        
        // Animate dust particles
        this.dustParticles?.forEach((particle, i) => {
            particle.position.y += 0.002;
            if (particle.position.y > 4) particle.position.y = 0;
        });
        
        // Animate gacha orbs
        this.gachaOrbs?.forEach((orb, i) => {
            const angle = time * 2 + i;
            orb.position.y = 0.6 + Math.sin(angle) * 0.1;
        });
        
        // Animate candle flames
        this.candleFires?.forEach((fire, i) => {
            fire.scale.setScalar(0.8 + Math.sin(time * 10 + i) * 0.2);
        });
        
        // Animate anvil particles
        if (this.anvilParticles) {
            this.anvilParticles.forEach(particle => {
                if (particle.visible) {
                    particle.position.y += 0.05;
                    if (particle.position.y > 1.5) particle.visible = false;
                }
            });
        }
    }
    
    showCraftingEffect() {
        if (!this.anvilParticles) return;
        for (let i = 0; i < 20; i++) {
            const particle = this.anvilParticles[i];
            if (particle) {
                particle.position.set(5 + (Math.random() - 0.5) * 0.8, 0.5, -2 + (Math.random() - 0.5) * 0.8);
                particle.visible = true;
            }
        }
    }
    
    showGachaEffect() {
        if (!this.gachaParticles) return;
        for (let i = 0; i < 50; i++) {
            const particle = this.gachaParticles[i];
            if (particle) {
                particle.position.set(4 + (Math.random() - 0.5) * 1.5, 0.2 + Math.random() * 2, 4 + (Math.random() - 0.5) * 1.5);
                particle.visible = true;
                setTimeout(() => { particle.visible = false; }, 1000);
            }
        }
    }
    
    updatePlayerPosition(x, z) {
        if (this.playerMesh) {
            this.playerMesh.position.set(x, 0, z);
        }
    }
}

export default Lobby3D;