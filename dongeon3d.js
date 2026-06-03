// ==================== DUNGEON 3D PROCEDURAL ====================
// Infinite dungeon dengan generasi procedural

import * as THREE from 'three';
import { createEnemyModel } from './character3d.js';
import { getRandomMaterialDrop, createFloatingMaterial, updateFloatingMaterial } from './material3d.js';

class Dungeon3D {
    constructor(scene, camera) {
        this.scene = scene;
        this.camera = camera;
        this.currentFloor = 1;
        this.isBossFloor = false;
        this.enemies = [];
        this.projectiles = [];
        this.materials = [];
        this.walls = [];
        this.floors = [];
        this.roomSize = 20;
        this.currentRoom = { x: 0, z: 0 };
        this.generatedRooms = new Map();
        this.playerPosition = { x: 0, z: 0 };
        this.difficultyMultiplier = 1;
        this.roomTransition = false;
    }
    
    init() {
        this.clearDungeon();
        this.generateRoom(0, 0);
        this.generateAdjacentRooms(0, 0);
        this.createLighting();
        this.setupPlayerCollision();
        
        console.log(`🏰 Dungeon 3D loaded! Floor ${this.currentFloor}`);
    }
    
    clearDungeon() {
        // Clear enemies
        this.enemies.forEach(enemy => this.scene.remove(enemy));
        this.enemies = [];
        
        // Clear projectiles
        this.projectiles.forEach(p => this.scene.remove(p));
        this.projectiles = [];
        
        // Clear materials
        this.materials.forEach(m => this.scene.remove(m));
        this.materials = [];
        
        // Clear walls and floors
        this.walls.forEach(w => this.scene.remove(w));
        this.walls = [];
        this.floors.forEach(f => this.scene.remove(f));
        this.floors = [];
        
        this.generatedRooms.clear();
    }
    
    generateRoom(roomX, roomZ) {
        const key = `${roomX},${roomZ}`;
        if (this.generatedRooms.has(key)) return;
        
        const roomGroup = new THREE.Group();
        const offsetX = roomX * this.roomSize;
        const offsetZ = roomZ * this.roomSize;
        
        // Floor
        const floorMat = new THREE.MeshStandardMaterial({ color: 0x2a2a3e, roughness: 0.7 });
        const floor = new THREE.Mesh(new THREE.PlaneGeometry(this.roomSize - 1, this.roomSize - 1), floorMat);
        floor.rotation.x = -Math.PI / 2;
        floor.position.set(offsetX, -0.5, offsetZ);
        floor.receiveShadow = true;
        this.scene.add(floor);
        this.floors.push(floor);
        
        // Floor pattern (grid)
        const gridMat = new THREE.MeshStandardMaterial({ color: 0x442200 });
        for (let i = -8; i <= 8; i+=2) {
            const lineX = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.05, this.roomSize - 1), gridMat);
            lineX.position.set(offsetX + i, -0.45, offsetZ);
            lineX.receiveShadow = true;
            this.scene.add(lineX);
            this.walls.push(lineX);
            
            const lineZ = new THREE.Mesh(new THREE.BoxGeometry(this.roomSize - 1, 0.05, 0.1), gridMat);
            lineZ.position.set(offsetX, -0.45, offsetZ + i);
            lineZ.receiveShadow = true;
            this.scene.add(lineZ);
            this.walls.push(lineZ);
        }
        
        // Walls (around the room)
        const wallMat = new THREE.MeshStandardMaterial({ color: 0x4a3a5e, roughness: 0.5 });
        const wallHeight = 3;
        
        // Wall positions relative to room
        const wallPositions = [
            { x: offsetX, z: offsetZ - this.roomSize/2, rx: 0, rz: 0, w: this.roomSize, h: wallHeight, d: 0.3 },
            { x: offsetX, z: offsetZ + this.roomSize/2, rx: 0, rz: 0, w: this.roomSize, h: wallHeight, d: 0.3 },
            { x: offsetX - this.roomSize/2, z: offsetZ, rx: 0, rz: 0, w: 0.3, h: wallHeight, d: this.roomSize },
            { x: offsetX + this.roomSize/2, z: offsetZ, rx: 0, rz: 0, w: 0.3, h: wallHeight, d: this.roomSize }
        ];
        
        wallPositions.forEach(pos => {
            const wall = new THREE.Mesh(new THREE.BoxGeometry(pos.w, pos.h, pos.d), wallMat);
            wall.position.set(pos.x, wallHeight/2, pos.z);
            wall.castShadow = true;
            wall.receiveShadow = true;
            this.scene.add(wall);
            this.walls.push(wall);
        });
        
        // Decorations: torches on walls
        const torchMat = new THREE.MeshStandardMaterial({ color: 0xffaa44, emissive: 0xff4400 });
        const torchPositions = [
            { x: offsetX - this.roomSize/2 + 1, z: offsetZ - this.roomSize/2 + 1 },
            { x: offsetX + this.roomSize/2 - 1, z: offsetZ - this.roomSize/2 + 1 },
            { x: offsetX - this.roomSize/2 + 1, z: offsetZ + this.roomSize/2 - 1 },
            { x: offsetX + this.roomSize/2 - 1, z: offsetZ + this.roomSize/2 - 1 }
        ];
        
        torchPositions.forEach(pos => {
            const torch = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.5, 6), torchMat);
            torch.position.set(pos.x, 1.2, pos.z);
            torch.castShadow = true;
            this.scene.add(torch);
            this.walls.push(torch);
            
            const fire = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), new THREE.MeshStandardMaterial({ color: 0xff6600, emissive: 0xff3300 }));
            fire.position.set(pos.x, 1.5, pos.z);
            this.scene.add(fire);
            this.walls.push(fire);
        });
        
        // Spawn enemies if not the starting room or if floor > 1
        if (!(roomX === 0 && roomZ === 0) || this.currentFloor > 1) {
            const enemyCount = this.calculateEnemyCount();
            this.spawnEnemiesInRoom(offsetX, offsetZ, enemyCount);
        }
        
        this.generatedRooms.set(key, { x: roomX, z: roomZ, group: roomGroup, offsetX, offsetZ });
    }
    
    generateAdjacentRooms(roomX, roomZ) {
        const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];
        directions.forEach(([dx, dz]) => {
            const newX = roomX + dx;
            const newZ = roomZ + dz;
            this.generateRoom(newX, newZ);
        });
    }
    
    calculateEnemyCount() {
        let baseCount = Math.floor(this.currentFloor / 5) + 1;
        baseCount = Math.min(baseCount, 5);
        if (this.isBossFloor) return 1;
        return baseCount + Math.floor(Math.random() * 2);
    }
    
    spawnEnemiesInRoom(centerX, centerZ, count) {
        for (let i = 0; i < count; i++) {
            let x = centerX + (Math.random() - 0.5) * (this.roomSize - 4);
            let z = centerZ + (Math.random() - 0.5) * (this.roomSize - 4);
            
            const level = this.currentFloor;
            const isBoss = this.isBossFloor && i === 0;
            const healthMultiplier = 1 + (level - 1) * 0.1;
            
            const enemy = createEnemyModel('goblin', level, isBoss);
            enemy.position.set(x, 0, z);
            enemy.userData = {
                health: isBoss ? 300 * healthMultiplier : 50 * healthMultiplier,
                maxHealth: isBoss ? 300 * healthMultiplier : 50 * healthMultiplier,
                damage: 10 + level * 2,
                isBoss: isBoss,
                type: 'goblin',
                level: level,
                roomX: centerX,
                roomZ: centerZ
            };
            
            this.scene.add(enemy);
            this.enemies.push(enemy);
            
            // Add health bar for boss
            if (isBoss) {
                this.createEnemyHealthBar(enemy);
            }
        }
    }
    
    createEnemyHealthBar(enemy) {
        const canvas = document.createElement('canvas');
        canvas.width = 100;
        canvas.height = 20;
        const ctx = canvas.getContext('2d');
        
        const texture = new THREE.CanvasTexture(canvas);
        const material = new THREE.SpriteMaterial({ map: texture });
        const sprite = new THREE.Sprite(material);
        sprite.scale.set(1.5, 0.3, 1);
        sprite.position.y = 1.2;
        enemy.add(sprite);
        
        enemy.userData.healthBar = { sprite, canvas, ctx, texture };
        this.updateEnemyHealthBar(enemy);
    }
    
    updateEnemyHealthBar(enemy) {
        if (!enemy.userData.healthBar) return;
        const { ctx, canvas, texture, sprite } = enemy.userData.healthBar;
        const percent = enemy.userData.health / enemy.userData.maxHealth;
        
        ctx.fillStyle = '#333333';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = enemy.userData.isBoss ? '#ff4444' : '#ff8888';
        ctx.fillRect(0, 0, canvas.width * percent, canvas.height);
        ctx.strokeStyle = '#ffffff';
        ctx.strokeRect(0, 0, canvas.width, canvas.height);
        
        texture.needsUpdate = true;
    }
    
    createLighting() {
        // Dungeon ambient (darker)
        const ambientLight = new THREE.AmbientLight(0x202030, 0.5);
        this.scene.add(ambientLight);
        
        // Fog for dungeon atmosphere
        this.scene.fog = new THREE.FogExp2(0x050510, 0.02);
        
        // Player light (torch effect)
        this.playerLight = new THREE.PointLight(0xff6600, 1.2, 15);
        this.playerLight.castShadow = true;
        this.scene.add(this.playerLight);
    }
    
    setupPlayerCollision() {
        // Collision detection will be handled in main game loop
        this.collisionCheck = true;
    }
    
    updatePlayerPosition(x, z) {
        this.playerPosition = { x, z };
        if (this.playerLight) {
            this.playerLight.position.set(x, 2, z);
        }
        
        // Check room transition
        const roomX = Math.round(x / this.roomSize);
        const roomZ = Math.round(z / this.roomSize);
        
        if (roomX !== this.currentRoom.x || roomZ !== this.currentRoom.z) {
            this.currentRoom = { x: roomX, z: roomZ };
            this.generateAdjacentRooms(roomX, roomZ);
        }
    }
    
    damageEnemy(enemy, damage, isCritical = false) {
        enemy.userData.health -= damage;
        this.updateEnemyHealthBar(enemy);
        
        // Flash red effect
        const originalMaterial = enemy.children[0]?.material;
        if (originalMaterial) {
            const flashMat = new THREE.MeshStandardMaterial({ color: 0xff0000, emissive: 0xff0000 });
            enemy.children[0].material = flashMat;
            setTimeout(() => {
                enemy.children[0].material = originalMaterial;
            }, 100);
        }
        
        if (enemy.userData.health <= 0) {
            this.killEnemy(enemy);
        }
        
        return enemy.userData.health <= 0;
    }
    
    killEnemy(enemy) {
        const index = this.enemies.indexOf(enemy);
        if (index !== -1) {
            this.enemies.splice(index, 1);
        }
        
        // Drop materials
        const dropCount = enemy.userData.isBoss ? 5 : Math.floor(Math.random() * 3) + 1;
        for (let i = 0; i < dropCount; i++) {
            const material = getRandomMaterialDrop();
            const floatingMat = createFloatingMaterial(material, enemy.position);
            this.scene.add(floatingMat);
            this.materials.push(floatingMat);
        }
        
        // Remove health bar
        if (enemy.userData.healthBar) {
            enemy.remove(enemy.userData.healthBar.sprite);
        }
        
        this.scene.remove(enemy);
        
        // Check if boss defeated
        if (enemy.userData.isBoss) {
            this.completeFloor();
        }
    }
    
    completeFloor() {
        this.currentFloor++;
        this.isBossFloor = (this.currentFloor % 2 === 0 && this.currentFloor > 1);
        this.difficultyMultiplier = 1 + (this.currentFloor - 1) * 0.05;
        
        // Clear current dungeon and regenerate
        this.clearDungeon();
        this.generatedRooms.clear();
        this.generateRoom(0, 0);
        this.generateAdjacentRooms(0, 0);
        this.currentRoom = { x: 0, z: 0 };
        
        return { success: true, newFloor: this.currentFloor, isBoss: this.isBossFloor };
    }
    
    updateMaterials() {
        for (let i = 0; i < this.materials.length; i++) {
            updateFloatingMaterial(this.materials[i]);
            
            // Check if player collected material
            const dx = this.materials[i].position.x - this.playerPosition.x;
            const dz = this.materials[i].position.z - this.playerPosition.z;
            const dist = Math.sqrt(dx*dx + dz*dz);
            
            if (dist < 1.5) {
                const materialData = this.materials[i].userData.materialData;
                this.scene.remove(this.materials[i]);
                this.materials.splice(i, 1);
                i--;
                
                // Trigger collection in main game
                if (typeof window.collectMaterial === 'function') {
                    window.collectMaterial(materialData);
                }
            }
        }
    }
    
    animateEnemies() {
        const time = Date.now() * 0.003;
        this.enemies.forEach((enemy, idx) => {
            // Simple idle animation
            enemy.position.y = Math.sin(time * 2 + idx) * 0.05;
            
            // Rotate to face player
            const dx = this.playerPosition.x - enemy.position.x;
            const dz = this.playerPosition.z - enemy.position.z;
            const angle = Math.atan2(dx, dz);
            enemy.rotation.y = angle;
            
            // Move towards player if not boss or if boss and within range
            const distance = Math.sqrt(dx*dx + dz*dz);
            if (distance > 1.5 && distance < 12) {
                const speed = enemy.userData.isBoss ? 0.03 : 0.05;
                enemy.position.x += (dx / distance) * speed;
                enemy.position.z += (dz / distance) * speed;
            }
            
            // Attack player if close enough
            if (distance < 1.8) {
                if (typeof window.damagePlayer === 'function') {
                    window.damagePlayer(enemy.userData.damage);
                }
            }
        });
    }
    
    updateProjectiles() {
        for (let i = 0; i < this.projectiles.length; i++) {
            const p = this.projectiles[i];
            p.position.x += p.userData.vx;
            p.position.z += p.userData.vz;
            
            // Check hit with enemies
            let hit = false;
            for (let j = 0; j < this.enemies.length; j++) {
                const enemy = this.enemies[j];
                const dx = p.position.x - enemy.position.x;
                const dz = p.position.z - enemy.position.z;
                if (Math.sqrt(dx*dx + dz*dz) < 1) {
                    const isCrit = Math.random() < 0.15;
                    const damage = p.userData.damage * (isCrit ? 1.5 : 1);
                    this.damageEnemy(enemy, damage, isCrit);
                    hit = true;
                    break;
                }
            }
            
            // Remove projectile if hit or out of bounds
            if (hit || Math.abs(p.position.x) > 50 || Math.abs(p.position.z) > 50) {
                this.scene.remove(p);
                this.projectiles.splice(i, 1);
                i--;
            }
        }
    }
    
    addProjectile(from, to, damage) {
        const geometry = new THREE.SphereGeometry(0.15, 8, 8);
        const material = new THREE.MeshStandardMaterial({ color: 0xff6600, emissive: 0xff3300 });
        const projectile = new THREE.Mesh(geometry, material);
        projectile.position.copy(from);
        
        const dx = to.x - from.x;
        const dz = to.z - from.z;
        const distance = Math.sqrt(dx*dx + dz*dz);
        const speed = 8;
        
        projectile.userData = {
            vx: (dx / distance) * speed * 0.1,
            vz: (dz / distance) * speed * 0.1,
            damage: damage
        };
        
        this.scene.add(projectile);
        this.projectiles.push(projectile);
    }
    
    animate() {
        this.animateEnemies();
        this.updateProjectiles();
        this.updateMaterials();
    }
}

export default Dungeon3D;