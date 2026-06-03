// ==================== MATERIAL 3D WITH GENERATIVE TEXTURES ====================
// Semua material bergambar (auto-generate dari canvas)

import * as THREE from 'three';

// Material tiers
export const materialTiers = {
    1: { name: "Biasa", color: "#9e9e9e", colorHex: 0x9e9e9e, glow: false, dropChance: 70, icon: "🪨" },
    2: { name: "Rare", color: "#4caf50", colorHex: 0x4caf50, glow: false, dropChance: 60, icon: "💎" },
    3: { name: "Epic", color: "#9c27b0", colorHex: 0x9c27b0, glow: true, dropChance: 50, icon: "🔮" },
    4: { name: "Legendaris", color: "#ff9800", colorHex: 0xff9800, glow: true, dropChance: 20, icon: "👑" },
    5: { name: "Mitos", color: "#f44336", colorHex: 0xf44336, glow: true, dropChance: 15, icon: "🌀" },
    6: { name: "Rahasia", color: "#ffd700", colorHex: 0xffd700, glow: true, dropChance: 5, icon: "✨" }
};

// Nama material (10 per tier) - versi sudah disesuaikan
export const materialNames = {
    1: ["Batu Granit Abu", "Serpih Tembaga Karat", "Kristal Gula Batu", "Mika Lorong Sunyi", "Pasir Hitam Dasar", "Besi Lembaran Kusam", "Kapur Denyut Nadi", "Tanah Liat Uban", "Belerang Dingin", "Batu Api Tua"],
    2: ["Perak Kabut", "Tembaga Malam", "Besi Bayangan", "Kristal Tulang Tikus", "Mutiara Lumut Gua", "Batu Ginjal Naga Kerdil", "Korundum Darah", "Topas Lorong Waktu", "Gipsum Hantu", "Kuarsa Susu Mati"],
    3: ["Ruby Abu-abu", "Safir Lilin Jiwa", "Zamrud Naga Tidur", "Opal Jaring Laba-Laba", "Batu Bulan Retak", "Batu Matahari Terkutuk", "Amethyste Angin Purba", "Jade Kaisar Tikus", "Onyx Ruang Hampa", "Turmalin Air Mata Golem"],
    4: ["Bloodstone Mahkota Mayit", "Alexandrite Penciptaan", "Batu Giok Surga Retak", "Obsidian Nafas Gunung Tidur", "Lapis Lazuli Dasar Laut Dalam Gua", "Batu Matahari Fajar Abadi", "Bintang Kejora Pemetik Bintang", "Batu Ujian Kaisar Fana", "Hematit Takdir Bengkok", "Pirit Penambal Langit"],
    5: ["Voidite", "Primordium", "Nihilon", "Aeternium", "Anomalite", "Originite", "Echostone", "Chronosap", "Necrosteel", "Deus Clay"],
    6: ["Glitchite", "Devore", "Nullite", "Codelock Ore", "Betacore", "Debugstone", "Namelessite", "Fourthwall Shard", "Avatarite", "Adminium"]
};

// Material database
let materialsCache = null;

// Generate canvas texture untuk material
function generateMaterialTexture(name, tier, width = 128, height = 128) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    
    const tierData = materialTiers[tier];
    const baseColor = tierData.color;
    const isGlow = tierData.glow;
    
    // Background gradient
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, baseColor);
    grad.addColorStop(1, shadeColor(baseColor, -30));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
    
    // Pola batu/kristal
    ctx.globalCompositeOperation = 'overlay';
    for (let i = 0; i < 200; i++) {
        ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.3})`;
        ctx.fillRect(
            Math.random() * width,
            Math.random() * height,
            Math.random() * 3 + 1,
            Math.random() * 3 + 1
        );
    }
    
    ctx.globalCompositeOperation = 'source-over';
    
    // Border
    ctx.strokeStyle = isGlow ? '#ffffff' : '#000000';
    ctx.lineWidth = 3;
    ctx.strokeRect(5, 5, width - 10, height - 10);
    
    // Inner border
    ctx.strokeStyle = shadeColor(baseColor, 40);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(8, 8, width - 16, height - 16);
    
    // Teks nama (singkat)
    ctx.font = `bold ${Math.min(14, Math.floor(width / 10))}px "Poppins"`;
    ctx.fillStyle = '#ffffff';
    ctx.shadowBlur = isGlow ? 8 : 2;
    ctx.shadowColor = 'black';
    ctx.textAlign = 'center';
    
    let shortName = name;
    if (name.length > 12) shortName = name.substring(0, 10) + '..';
    ctx.fillText(shortName, width / 2, height - 12);
    
    // Icon tier di pojok
    ctx.font = `${Math.floor(width / 4)}px "Segoe UI Emoji"`;
    ctx.fillStyle = isGlow ? '#ffffff' : '#dddddd';
    ctx.fillText(tierData.icon, width - 28, height - 20);
    
    // Efek glow untuk tier tinggi
    if (isGlow) {
        ctx.shadowBlur = 15;
        ctx.shadowColor = baseColor;
        ctx.fillStyle = baseColor;
        ctx.fillRect(0, 0, width, height);
        ctx.globalCompositeOperation = 'lighter';
    }
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    
    return texture;
}

// Helper: shade color
function shadeColor(color, percent) {
    const R = parseInt(color.substring(1,3), 16);
    const G = parseInt(color.substring(3,5), 16);
    const B = parseInt(color.substring(5,7), 16);
    const newR = Math.min(255, Math.max(0, R + (R * percent / 100)));
    const newG = Math.min(255, Math.max(0, G + (G * percent / 100)));
    const newB = Math.min(255, Math.max(0, B + (B * percent / 100)));
    return `rgb(${newR}, ${newG}, ${newB})`;
}

// Generate semua material database dengan texture
export function getAllMaterials() {
    if (materialsCache) return materialsCache;
    
    const materials = [];
    let id = 1;
    
    for (let tier = 1; tier <= 6; tier++) {
        const names = materialNames[tier];
        for (let i = 0; i < names.length; i++) {
            const texture = generateMaterialTexture(names[i], tier);
            materials.push({
                id: `mat_${tier}_${i+1}`,
                uid: id++,
                name: names[i],
                tier: tier,
                tierName: materialTiers[tier].name,
                color: materialTiers[tier].color,
                colorHex: materialTiers[tier].colorHex,
                glow: materialTiers[tier].glow,
                dropChance: materialTiers[tier].dropChance,
                icon: materialTiers[tier].icon,
                texture: texture,
                sellPrice: 10 * tier,
                buyPrice: 25 * tier
            });
        }
    }
    
    materialsCache = materials;
    return materials;
}

// Create 3D material object (floating cube with texture)
export function createMaterial3D(materialData, position = { x: 0, y: 0, z: 0 }) {
    const geometry = new THREE.BoxGeometry(0.6, 0.6, 0.6);
    const material = new THREE.MeshStandardMaterial({
        map: materialData.texture,
        roughness: 0.3,
        metalness: materialData.glow ? 0.8 : 0.2,
        emissive: materialData.glow ? materialData.colorHex : 0x000000,
        emissiveIntensity: materialData.glow ? 0.3 : 0
    });
    
    const cube = new THREE.Mesh(geometry, material);
    cube.position.set(position.x, position.y + 0.3, position.z);
    cube.castShadow = true;
    cube.userData = { material: materialData, type: 'material' };
    
    return cube;
}

// Create floating material effect (for drops)
export function createFloatingMaterial(materialData, position) {
    const group = new THREE.Group();
    
    // Cube
    const cube = createMaterial3D(materialData, position);
    group.add(cube);
    
    // Floating animation data
    group.userData = {
        floatSpeed: 0.5 + Math.random() * 0.5,
        floatHeight: 0.2,
        startY: position.y,
        rotationSpeed: 0.01,
        life: 300, // frames until auto-collect
        materialData: materialData
    };
    
    return group;
}

// Update floating animation
export function updateFloatingMaterial(materialGroup, deltaTime) {
    if (!materialGroup.userData) return;
    
    const data = materialGroup.userData;
    const time = Date.now() * 0.003;
    
    // Float up and down
    const yOffset = Math.sin(time * data.floatSpeed) * data.floatHeight;
    materialGroup.position.y = data.startY + yOffset;
    
    // Rotate
    materialGroup.rotation.y += data.rotationSpeed;
    materialGroup.rotation.x += data.rotationSpeed * 0.5;
    
    // Reduce life
    if (data.life) {
        data.life--;
    }
}

// Get material by tier and index
export function getMaterial(tier, index) {
    const materials = getAllMaterials();
    return materials.find(m => m.tier === tier && m.name === materialNames[tier][index - 1]);
}

// Get random material drop berdasarkan chance
export function getRandomMaterialDrop() {
    const materials = getAllMaterials();
    const roll = Math.random() * 100;
    
    // Filter materials based on drop chance (tier dengan chance lebih tinggi dari roll)
    const available = materials.filter(m => m.dropChance >= roll);
    
    if (available.length === 0) {
        // Fallback ke tier 1
        return materials.find(m => m.tier === 1);
    }
    
    // Random dari available
    return available[Math.floor(Math.random() * available.length)];
}

// Get multiple random materials (for chest/loot)
export function getRandomMaterials(count = 1) {
    const drops = [];
    for (let i = 0; i < count; i++) {
        drops.push(getRandomMaterialDrop());
    }
    return drops;
}

// Material icons mapping untuk UI
export function getMaterialIcon(tier) {
    const icons = {
        1: "🪨",  // Biasa
        2: "💎",  // Rare
        3: "🔮",  // Epic
        4: "👑",  // Legendaris
        5: "🌀",  // Mitos
        6: "✨"   // Rahasia
    };
    return icons[tier] || "📦";
}

// Create HTML representation of material (for inventory UI)
export function createMaterialHTML(material, quantity = 1) {
    return `
        <div class="material-item tier-${material.tier}" data-id="${material.id}" data-tier="${material.tier}">
            <div class="material-icon">${getMaterialIcon(material.tier)}</div>
            <div class="material-name">${material.name}</div>
            <div class="material-tier ${material.glow ? 'glow' : ''}">${material.tierName}</div>
            ${quantity > 1 ? `<div class="material-quantity">x${quantity}</div>` : ''}
        </div>
    `;
}

// Export semua material untuk digunakan di game
export const MATERIALS = getAllMaterials();

// Material tier colors for UI
export const TIER_COLORS = {
    1: "#9e9e9e",
    2: "#4caf50", 
    3: "#9c27b0",
    4: "#ff9800",
    5: "#f44336",
    6: "#ffd700"
};