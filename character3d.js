// ==================== CHARACTER 3D MODELS ====================
// 7 Karakter dengan model 3D menggunakan Three.js

import * as THREE from 'three';

// Character class definitions
export const characterClasses = {
    1: { 
        id: 1, name: "WARRIOR", icon: "⚔️", emoji: "🗡️", color: "#ff6666", 
        baseHp: 150, baseAttack: 35, baseDefense: 20, baseCrit: 10,
        skills: ["Slash", "Shield Bash", "Whirlwind", "Berserk"],
        skillIcons: ["⚔️", "🛡️", "🌀", "❤️‍🔥"],
        modelScale: 1,
        weaponType: "sword"
    },
    2: { 
        id: 2, name: "MAGE", icon: "🔮", emoji: "🧙", color: "#6666ff",
        baseHp: 100, baseAttack: 45, baseDefense: 10, baseCrit: 15,
        skills: ["Fireball", "Ice Spike", "Teleport", "Meteor"],
        skillIcons: ["🔥", "❄️", "✨", "☄️"],
        modelScale: 0.95,
        weaponType: "staff"
    },
    3: { 
        id: 3, name: "ARCHER", icon: "🏹", emoji: "🏹", color: "#66ff66",
        baseHp: 110, baseAttack: 40, baseDefense: 15, baseCrit: 20,
        skills: ["Arrow Shot", "Piercing", "Multi Shot", "Rain of Arrows"],
        skillIcons: ["🎯", "💘", "🎲", "🌧️"],
        modelScale: 0.98,
        weaponType: "bow"
    },
    4: { 
        id: 4, name: "ASSASSIN", icon: "🗡️", emoji: "🗡️", color: "#aa66ff",
        baseHp: 90, baseAttack: 50, baseDefense: 12, baseCrit: 25,
        skills: ["Stab", "Poison", "Dash", "Death Mark"],
        skillIcons: ["🔪", "☠️", "💨", "🎯"],
        modelScale: 0.92,
        weaponType: "dagger"
    },
    5: { 
        id: 5, name: "PRIEST", icon: "✨", emoji: "🙏", color: "#ffff66",
        baseHp: 120, baseAttack: 25, baseDefense: 18, baseCrit: 8,
        skills: ["Heal", "Holy Light", "Bless", "Resurrection"],
        skillIcons: ["💚", "✨", "🕯️", "🌅"],
        modelScale: 0.97,
        weaponType: "staff"
    },
    6: { 
        id: 6, name: "TANK", icon: "🛡️", emoji: "🛡️", color: "#88aaff",
        baseHp: 200, baseAttack: 28, baseDefense: 35, baseCrit: 5,
        skills: ["Taunt", "Shield Wall", "Stomp", "Iron Skin"],
        skillIcons: ["🗣️", "🧱", "👣", "💪"],
        modelScale: 1.08,
        weaponType: "shield"
    },
    7: { 
        id: 7, name: "SUMMONER", icon: "📿", emoji: "🐉", color: "#ff88ff",
        baseHp: 115, baseAttack: 32, baseDefense: 14, baseCrit: 12,
        skills: ["Summon Minion", "Void Call", "Soul Link", "Eternal Darkness"],
        skillIcons: ["👹", "🌌", "🔗", "🌑"],
        modelScale: 0.96,
        weaponType: "orb"
    }
};

// Create character 3D model
export function createCharacterModel(classId, color = null) {
    const charData = characterClasses[classId];
    if (!charData) return null;
    
    const group = new THREE.Group();
    const mainColor = color || charData.color;
    
    // Body
    const bodyGeo = new THREE.CylinderGeometry(0.35, 0.4, 0.8, 8);
    const bodyMat = new THREE.MeshStandardMaterial({ color: mainColor, roughness: 0.3, metalness: 0.1 });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = 0.4;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);
    
    // Chest armor detail
    const chestGeo = new THREE.BoxGeometry(0.5, 0.3, 0.2);
    const chestMat = new THREE.MeshStandardMaterial({ color: 0xccaa88, metalness: 0.6 });
    const chest = new THREE.Mesh(chestGeo, chestMat);
    chest.position.y = 0.55;
    chest.castShadow = true;
    group.add(chest);
    
    // Head
    const headGeo = new THREE.SphereGeometry(0.3, 16, 16);
    const headMat = new THREE.MeshStandardMaterial({ color: 0xffccaa, roughness: 0.2 });
    const head = new THREE.Mesh(headGeo, headMat);
    head.position.y = 0.85;
    head.castShadow = true;
    group.add(head);
    
    // Helmet/Hair based on class
    if (classId === 1) { // Warrior: helmet
        const helmetGeo = new THREE.CylinderGeometry(0.32, 0.35, 0.2, 8);
        const helmetMat = new THREE.MeshStandardMaterial({ color: 0x8866aa, metalness: 0.7 });
        const helmet = new THREE.Mesh(helmetGeo, helmetMat);
        helmet.position.y = 1.0;
        group.add(helmet);
        
        const hornGeo = new THREE.ConeGeometry(0.1, 0.25, 4);
        const hornMat = new THREE.MeshStandardMaterial({ color: 0xaa8866 });
        const leftHorn = new THREE.Mesh(hornGeo, hornMat);
        leftHorn.position.set(-0.2, 1.05, 0.15);
        const rightHorn = new THREE.Mesh(hornGeo, hornMat);
        rightHorn.position.set(0.2, 1.05, 0.15);
        group.add(leftHorn);
        group.add(rightHorn);
    } else if (classId === 2) { // Mage: wizard hat
        const hatBase = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.4, 0.15, 8), new THREE.MeshStandardMaterial({ color: 0x6666ff, metalness: 0.3 }));
        hatBase.position.y = 1.0;
        group.add(hatBase);
        
        const hatTip = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.3, 8), new THREE.MeshStandardMaterial({ color: 0x8888ff }));
        hatTip.position.y = 1.12;
        group.add(hatTip);
        
        const star = new THREE.Mesh(new THREE.SphereGeometry(0.05, 4, 4), new THREE.MeshStandardMaterial({ color: 0xffdd88, emissive: 0xffaa44 }));
        star.position.set(0, 1.25, 0.2);
        group.add(star);
    } else if (classId === 3) { // Archer: hood
        const hoodGeo = new THREE.SphereGeometry(0.32, 16, 16);
        const hoodMat = new THREE.MeshStandardMaterial({ color: 0x44aa44 });
        const hood = new THREE.Mesh(hoodGeo, hoodMat);
        hood.position.y = 0.95;
        hood.scale.set(1, 0.7, 1);
        group.add(hood);
    } else if (classId === 4) { // Assassin: mask
        const maskGeo = new THREE.BoxGeometry(0.28, 0.2, 0.1);
        const maskMat = new THREE.MeshStandardMaterial({ color: 0x333333 });
        const mask = new THREE.Mesh(maskGeo, maskMat);
        mask.position.set(0, 0.88, 0.32);
        group.add(mask);
    } else if (classId === 5) { // Priest: holy aura + halo
        const haloGeo = new THREE.TorusGeometry(0.35, 0.05, 16, 32);
        const haloMat = new THREE.MeshStandardMaterial({ color: 0xffdd88, emissive: 0xffaa44 });
        const halo = new THREE.Mesh(haloGeo, haloMat);
        halo.position.y = 1.05;
        halo.rotation.x = Math.PI / 2;
        group.add(halo);
    } else if (classId === 6) { // Tank: big shoulders
        const shoulderGeo = new THREE.BoxGeometry(0.4, 0.15, 0.3);
        const shoulderMat = new THREE.MeshStandardMaterial({ color: 0x88aaff, metalness: 0.8 });
        const leftShoulder = new THREE.Mesh(shoulderGeo, shoulderMat);
        leftShoulder.position.set(-0.35, 0.7, 0);
        const rightShoulder = new THREE.Mesh(shoulderGeo, shoulderMat);
        rightShoulder.position.set(0.35, 0.7, 0);
        group.add(leftShoulder);
        group.add(rightShoulder);
    } else if (classId === 7) { // Summoner: floating orb
        const orbGeo = new THREE.SphereGeometry(0.12, 8, 8);
        const orbMat = new THREE.MeshStandardMaterial({ color: 0xff88ff, emissive: 0xff44ff });
        const floatingOrb = new THREE.Mesh(orbGeo, orbMat);
        floatingOrb.position.set(0, 1.05, 0.25);
        group.add(floatingOrb);
    }
    
    // Eyes
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
    const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 16), eyeMat);
    leftEye.position.set(-0.12, 0.92, 0.32);
    const rightEye = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 16), eyeMat);
    rightEye.position.set(0.12, 0.92, 0.32);
    group.add(leftEye);
    group.add(rightEye);
    
    // Pupils
    const pupilMat = new THREE.MeshStandardMaterial({ color: 0x000000 });
    const leftPupil = new THREE.Mesh(new THREE.SphereGeometry(0.04, 16, 16), pupilMat);
    leftPupil.position.set(-0.12, 0.91, 0.38);
    const rightPupil = new THREE.Mesh(new THREE.SphereGeometry(0.04, 16, 16), pupilMat);
    rightPupil.position.set(0.12, 0.91, 0.38);
    group.add(leftPupil);
    group.add(rightPupil);
    
    // Weapon based on class
    let weapon = null;
    if (charData.weaponType === "sword") {
        const bladeGeo = new THREE.BoxGeometry(0.08, 0.5, 0.08);
        const bladeMat = new THREE.MeshStandardMaterial({ color: 0xccccdd, metalness: 0.9 });
        const blade = new THREE.Mesh(bladeGeo, bladeMat);
        blade.position.set(0.45, 0.4, 0.2);
        group.add(blade);
        
        const hiltGeo = new THREE.BoxGeometry(0.12, 0.15, 0.12);
        const hiltMat = new THREE.MeshStandardMaterial({ color: 0xaa8866 });
        const hilt = new THREE.Mesh(hiltGeo, hiltMat);
        hilt.position.set(0.45, 0.25, 0.2);
        group.add(hilt);
    } else if (charData.weaponType === "staff") {
        const staffGeo = new THREE.CylinderGeometry(0.06, 0.08, 0.8, 6);
        const staffMat = new THREE.MeshStandardMaterial({ color: 0xaa8866, metalness: 0.5 });
        const staff = new THREE.Mesh(staffGeo, staffMat);
        staff.position.set(0.5, 0.5, 0.15);
        staff.rotation.z = 0.3;
        group.add(staff);
        
        const crystalGeo = new THREE.SphereGeometry(0.1, 8, 8);
        const crystalMat = new THREE.MeshStandardMaterial({ color: 0xff44ff, emissive: 0xff44ff });
        const crystal = new THREE.Mesh(crystalGeo, crystalMat);
        crystal.position.set(0.5, 0.85, 0.15);
        group.add(crystal);
    } else if (charData.weaponType === "bow") {
        const bowGeo = new THREE.TorusGeometry(0.2, 0.05, 8, 16, Math.PI);
        const bowMat = new THREE.MeshStandardMaterial({ color: 0xaa8866 });
        const bow = new THREE.Mesh(bowGeo, bowMat);
        bow.position.set(0.5, 0.5, 0.15);
        bow.rotation.z = 0.5;
        bow.rotation.x = 0.3;
        group.add(bow);
    } else if (charData.weaponType === "shield") {
        const shieldGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.05, 6);
        const shieldMat = new THREE.MeshStandardMaterial({ color: 0x88aaff, metalness: 0.8 });
        const shield = new THREE.Mesh(shieldGeo, shieldMat);
        shield.position.set(-0.45, 0.5, 0.1);
        group.add(shield);
        
        const swordGeo = new THREE.BoxGeometry(0.08, 0.45, 0.08);
        const swordMat = new THREE.MeshStandardMaterial({ color: 0xccccdd, metalness: 0.9 });
        const sword = new THREE.Mesh(swordGeo, swordMat);
        sword.position.set(0.45, 0.4, 0.2);
        group.add(sword);
    }
    
    group.scale.set(charData.modelScale, charData.modelScale, charData.modelScale);
    return group;
}

// Create enemy 3D model
export function createEnemyModel(type = 'goblin', level = 1, isBoss = false) {
    const group = new THREE.Group();
    
    // Size berdasarkan level dan status boss
    const scale = isBoss ? 1.5 + (level * 0.05) : 0.8 + (level * 0.03);
    const color = isBoss ? 0xff4444 : 0x885566;
    const eyeColor = isBoss ? 0xff0000 : 0xff6666;
    
    // Body
    const bodyGeo = new THREE.CylinderGeometry(0.4, 0.45, 0.7, 8);
    const bodyMat = new THREE.MeshStandardMaterial({ color: color, roughness: 0.4 });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = 0.35;
    body.castShadow = true;
    group.add(body);
    
    // Head
    const headGeo = new THREE.SphereGeometry(0.35, 16, 16);
    const headMat = new THREE.MeshStandardMaterial({ color: color });
    const head = new THREE.Mesh(headGeo, headMat);
    head.position.y = 0.75;
    head.castShadow = true;
    group.add(head);
    
    // Eyes
    const eyeMat = new THREE.MeshStandardMaterial({ color: eyeColor, emissive: eyeColor });
    const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 16), eyeMat);
    leftEye.position.set(-0.14, 0.85, 0.38);
    const rightEye = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 16), eyeMat);
    rightEye.position.set(0.14, 0.85, 0.38);
    group.add(leftEye);
    group.add(rightEye);
    
    // Horns jika boss atau level tinggi
    if (isBoss || level > 10) {
        const hornGeo = new THREE.ConeGeometry(0.12, 0.35, 4);
        const hornMat = new THREE.MeshStandardMaterial({ color: 0x442222 });
        const leftHorn = new THREE.Mesh(hornGeo, hornMat);
        leftHorn.position.set(-0.22, 1.0, 0.1);
        const rightHorn = new THREE.Mesh(hornGeo, hornMat);
        rightHorn.position.set(0.22, 1.0, 0.1);
        group.add(leftHorn);
        group.add(rightHorn);
    }
    
    // Aura untuk boss
    if (isBoss) {
        const auraGeo = new THREE.SphereGeometry(0.55, 8, 8);
        const auraMat = new THREE.MeshStandardMaterial({ color: 0xff0000, emissive: 0xff0000, transparent: true, opacity: 0.3 });
        const aura = new THREE.Mesh(auraGeo, auraMat);
        aura.position.y = 0.7;
        group.add(aura);
    }
    
    group.scale.set(scale, scale, scale);
    return group;
}

// Create projectile for skills
export function createProjectile(skillId, fromPos, toPos) {
    let geometry, material, mesh;
    
    switch(skillId) {
        case 1: // Fireball
            geometry = new THREE.SphereGeometry(0.15, 16, 16);
            material = new THREE.MeshStandardMaterial({ color: 0xff4400, emissive: 0xff2200 });
            mesh = new THREE.Mesh(geometry, material);
            break;
        case 2: // Ice Spike
            geometry = new THREE.ConeGeometry(0.1, 0.3, 6);
            material = new THREE.MeshStandardMaterial({ color: 0x44aaff, emissive: 0x2288cc });
            mesh = new THREE.Mesh(geometry, material);
            break;
        default:
            geometry = new THREE.SphereGeometry(0.12, 8, 8);
            material = new THREE.MeshStandardMaterial({ color: 0xffaa44, emissive: 0xff4400 });
            mesh = new THREE.Mesh(geometry, material);
    }
    
    mesh.position.copy(fromPos);
    return mesh;
}

// Skill effect particles
export function createSkillEffect(position, skillType) {
    const particleCount = 20;
    const particles = [];
    
    for (let i = 0; i < particleCount; i++) {
        let geometry, material, color;
        
        if (skillType === 'fire') {
            geometry = new THREE.SphereGeometry(0.05, 4, 4);
            color = 0xff6600;
        } else if (skillType === 'ice') {
            geometry = new THREE.SphereGeometry(0.05, 4, 4);
            color = 0x44ccff;
        } else if (skillType === 'heal') {
            geometry = new THREE.SphereGeometry(0.06, 4, 4);
            color = 0x66ff66;
        } else {
            geometry = new THREE.SphereGeometry(0.05, 4, 4);
            color = 0xffaa44;
        }
        
        material = new THREE.MeshStandardMaterial({ color: color, emissive: color });
        const particle = new THREE.Mesh(geometry, material);
        particle.position.copy(position);
        particle.userData = {
            velocity: new THREE.Vector3(
                (Math.random() - 0.5) * 0.3,
                Math.random() * 0.3,
                (Math.random() - 0.5) * 0.3
            ),
            life: 30
        };
        particles.push(particle);
    }
    
    return particles;
}

// Damage number popup
export function createDamageNumber(position, damage, isCritical = false, isHeal = false) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = 128;
    canvas.height = 64;
    
    ctx.font = `bold ${isCritical ? 28 : 22}px "Poppins"`;
    ctx.textAlign = 'center';
    ctx.shadowBlur = 4;
    ctx.shadowColor = 'black';
    
    if (isHeal) {
        ctx.fillStyle = '#66ff66';
        ctx.fillText(`+${damage}`, 64, 32);
    } else if (isCritical) {
        ctx.fillStyle = '#ffaa00';
        ctx.fillText(`CRIT! ${damage}`, 64, 32);
    } else {
        ctx.fillStyle = '#ff4444';
        ctx.fillText(`${damage}`, 64, 32);
    }
    
    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.SpriteMaterial({ map: texture, depthTest: false });
    const sprite = new THREE.Sprite(material);
    sprite.position.copy(position);
    sprite.scale.set(1, 0.5, 1);
    sprite.userData = { life: 60, velocity: 0.05 };
    
    return sprite;
}

// Get character stats
export function getCharacterStats(classId, level = 1, star = 1) {
    const base = characterClasses[classId];
    if (!base) return null;
    
    const levelBonus = (level - 1) * 10;
    const starBonus = (star - 1) * 0.2;
    
    return {
        hp: Math.floor(base.baseHp + levelBonus + (base.baseHp * starBonus)),
        maxHp: Math.floor(base.baseHp + levelBonus + (base.baseHp * starBonus)),
        attack: Math.floor(base.baseAttack + (levelBonus / 2) + (base.baseAttack * starBonus)),
        defense: Math.floor(base.baseDefense + (levelBonus / 3) + (base.baseDefense * starBonus)),
        crit: Math.min(50, base.baseCrit + Math.floor(level / 5))
    };
}