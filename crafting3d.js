// ==================== CRAFTING SYSTEM 3D ====================
// Sistem tungku crafting dengan 3-7 material slot

import { getInventory } from './inventory.js';
import { getAllMaterials, TIER_COLORS, getMaterialIcon } from './material3d.js';

// Weapon database (generated)
export const weaponTypes = {
    warrior: ["Iron Sword", "Steel Greatsword", "Dragon Slayer", "Chaos Blade", "Excalibur", "Frostmourne", "Thunderfury"],
    mage: ["Oak Staff", "Crystal Wand", "Dragon Staff", "Void Scepter", "Archmage Staff", "Frozen Core", "Inferno Rod"],
    archer: ["Short Bow", "Long Bow", "Crossbow", "Wind Piercer", "Phoenix Bow", "Shadow Hunter", "Artemis Bow"],
    assassin: ["Iron Dagger", "Poison Blade", "Shadow Fang", "Death Stinger", "Void Dagger", "Soul Reaper", "Nightfall"],
    priest: ["Wooden Cane", "Holy Staff", "Divine Rod", "Angel Scepter", "Blessed Cane", "Lightweaver", "Salvation"],
    tank: ["Wooden Shield", "Iron Shield", "Tower Shield", "Dragon Scale", "Aegis", "Bulwark", "Guardian"],
    summoner: ["Summoner Orb", "Void Core", "Soul Crystal", "Eternal Eye", "Abyssal Orb", "Dreamcatcher", "Worldheart"]
};

// Weapon tiers
const weaponTiers = [
    { name: "Common", color: "#9e9e9e", damage: 15, minLevel: 1, materialCost: { min: 3, max: 5 } },
    { name: "Rare", color: "#4caf50", damage: 25, minLevel: 10, materialCost: { min: 4, max: 6 } },
    { name: "Epic", color: "#9c27b0", damage: 40, minLevel: 20, materialCost: { min: 5, max: 7 } },
    { name: "Legendary", color: "#ff9800", damage: 60, minLevel: 35, materialCost: { min: 6, max: 7 } },
    { name: "Mythic", color: "#f44336", damage: 85, minLevel: 50, materialCost: { min: 7, max: 7 } },
    { name: "Secret", color: "#ffd700", damage: 120, minLevel: 70, materialCost: { min: 7, max: 7 } }
];

class CraftingSystem {
    constructor() {
        this.selectedMaterials = [];
        this.maxMaterialSlots = 7;
        this.minMaterialSlots = 3;
        this.craftingInProgress = false;
        this.lastCraftResult = null;
    }
    
    // Add material to crafting slot
    addMaterial(material, quantity = 1) {
        if (this.selectedMaterials.length >= this.maxMaterialSlots) {
            return { success: false, message: "Slot material penuh! (max 7)" };
        }
        
        // Check if material already in slot (stack)
        const existing = this.selectedMaterials.find(m => m.id === material.id);
        if (existing) {
            existing.quantity += quantity;
        } else {
            this.selectedMaterials.push({
                ...material,
                quantity: quantity
            });
        }
        
        this.updateUI();
        return { success: true, message: `${material.name} ditambahkan ke tungku` };
    }
    
    // Remove material from slot
    removeMaterial(index) {
        if (index >= 0 && index < this.selectedMaterials.length) {
            this.selectedMaterials.splice(index, 1);
            this.updateUI();
            return { success: true };
        }
        return { success: false };
    }
    
    // Clear all materials
    clearMaterials() {
        this.selectedMaterials = [];
        this.updateUI();
    }
    
    // Calculate weapon tier based on materials
    calculateWeaponTier() {
        const totalMaterials = this.selectedMaterials.length;
        if (totalMaterials < this.minMaterialSlots) {
            return null;
        }
        
        // Calculate average tier of materials
        let totalTier = 0;
        for (const mat of this.selectedMaterials) {
            totalTier += mat.tier * mat.quantity;
        }
        const avgTier = totalTier / totalMaterials;
        
        // Determine weapon tier
        if (avgTier >= 5.5) return weaponTiers[5]; // Secret
        if (avgTier >= 4.5) return weaponTiers[4]; // Mythic
        if (avgTier >= 3.5) return weaponTiers[3]; // Legendary
        if (avgTier >= 2.5) return weaponTiers[2]; // Epic
        if (avgTier >= 1.5) return weaponTiers[1]; // Rare
        return weaponTiers[0]; // Common
    }
    
    // Craft weapon
    craftWeapon(classType) {
        if (this.craftingInProgress) {
            return { success: false, message: "Crafting sedang berlangsung..." };
        }
        
        const totalMaterials = this.selectedMaterials.length;
        if (totalMaterials < this.minMaterialSlots) {
            return { success: false, message: `Minimal ${this.minMaterialSlots} material diperlukan!` };
        }
        
        // Calculate tier
        const weaponTier = this.calculateWeaponTier();
        if (!weaponTier) {
            return { success: false, message: "Material tidak valid!" };
        }
        
        // Check if player has enough level
        const inventory = getInventory();
        // (Assume player level stored globally)
        
        // Get random weapon name
        const weaponList = weaponTypes[classType] || weaponTypes.warrior;
        const weaponName = weaponList[Math.floor(Math.random() * weaponList.length)];
        
        // Random damage variation
        const damageVariation = 0.8 + Math.random() * 0.4;
        const finalDamage = Math.floor(weaponTier.damage * damageVariation);
        
        // Create crafted weapon
        const craftedWeapon = {
            id: `weapon_${Date.now()}_${Math.random()}`,
            name: weaponName,
            type: classType,
            tier: weaponTier.name,
            tierLevel: weaponTiers.indexOf(weaponTier) + 1,
            color: weaponTier.color,
            damage: finalDamage,
            minLevel: weaponTier.minLevel,
            materialsUsed: [...this.selectedMaterials],
            craftedAt: Date.now()
        };
        
        // Check for failure (bisa jadi senjata lebih jelek)
        const failureChance = totalMaterials === this.maxMaterialSlots ? 0 : 0.2;
        const isFailure = Math.random() < failureChance;
        
        if (isFailure) {
            craftedWeapon.name = `Faulty ${weaponName}`;
            craftedWeapon.damage = Math.floor(finalDamage * 0.6);
            craftedWeapon.tier = "Damaged";
            craftedWeapon.color = "#666666";
        }
        
        // Consume materials
        for (const mat of this.selectedMaterials) {
            inventory.removeItem(inventory.items.findIndex(i => i && i.id === mat.id), mat.quantity);
        }
        
        // Add weapon to inventory
        inventory.addItem(craftedWeapon, 1);
        
        this.lastCraftResult = craftedWeapon;
        this.clearMaterials();
        this.craftingInProgress = false;
        
        return {
            success: true,
            weapon: craftedWeapon,
            isFailure: isFailure,
            message: isFailure ? "Crafting gagal! Senjata yang dihasilkan jelek." : "Crafting berhasil!"
        };
    }
    
    // Upgrade weapon with Emerald
    upgradeWeapon(weapon, currentLevel) {
        const upgradeCost = this.getUpgradeCost(currentLevel);
        const inventory = getInventory();
        
        if (!inventory.hasMaterial('emerald', upgradeCost)) {
            return { success: false, message: `Butuh ${upgradeCost} Emerald untuk upgrade!` };
        }
        
        inventory.removeMaterial('emerald', upgradeCost);
        
        const newDamage = weapon.damage + Math.floor(weapon.damage * 0.1);
        
        return {
            success: true,
            newDamage: newDamage,
            newLevel: currentLevel + 1,
            message: `Upgrade berhasil! Damage +${newDamage - weapon.damage}`
        };
    }
    
    getUpgradeCost(level) {
        if (level === 0) return 1;
        return Math.pow(3, level);
    }
    
    // Render UI
    renderUI(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        container.innerHTML = `
            <div class="crafting-container">
                <div class="crafting-header">
                    <h3>⚒️ TUNGKU CRAFTING ⚒️</h3>
                    <div class="crafting-slots">
                        ${this.renderMaterialSlots()}
                    </div>
                    <div class="crafting-controls">
                        <button id="clearMaterialsBtn" class="craft-btn secondary">🗑️ Bersihkan</button>
                        <button id="craftWeaponBtn" class="craft-btn primary">🔨 CRAFT SENJATA</button>
                    </div>
                    <div id="craftPreview" class="craft-preview">
                        ${this.renderPreview()}
                    </div>
                    <div id="craftResult" class="craft-result"></div>
                </div>
                <div class="material-selector">
                    <h4>📦 Material di Inventory</h4>
                    <div id="materialInventoryList" class="material-list"></div>
                </div>
            </div>
        `;
        
        this.attachEvents(containerId);
        this.renderMaterialInventory();
    }
    
    renderMaterialSlots() {
        let html = '<div class="slot-grid">';
        for (let i = 0; i < this.maxMaterialSlots; i++) {
            const material = this.selectedMaterials[i];
            if (material) {
                html += `
                    <div class="craft-slot filled" data-slot="${i}" style="border-color: ${TIER_COLORS[material.tier]}">
                        <div class="slot-icon">${getMaterialIcon(material.tier)}</div>
                        <div class="slot-name">${material.name.substring(0, 8)}</div>
                        <div class="slot-quantity">x${material.quantity}</div>
                        <button class="slot-remove" data-slot="${i}">✖</button>
                    </div>
                `;
            } else {
                html += `
                    <div class="craft-slot empty" data-slot="${i}">
                        <div class="slot-icon">❓</div>
                        <div class="slot-name">Kosong</div>
                    </div>
                `;
            }
        }
        html += '</div>';
        return html;
    }
    
    renderPreview() {
        if (this.selectedMaterials.length < this.minMaterialSlots) {
            return `<div class="preview-placeholder">✨ Masukkan minimal ${this.minMaterialSlots} material ✨</div>`;
        }
        
        const weaponTier = this.calculateWeaponTier();
        return `
            <div class="preview-weapon" style="border-color: ${weaponTier.color}">
                <div class="preview-icon">⚔️</div>
                <div class="preview-tier" style="color: ${weaponTier.color}">${weaponTier.name}</div>
                <div class="preview-damage">Damage: ${weaponTier.damage} - ${weaponTier.damage + 20}</div>
                <div class="preview-level">Min Level: ${weaponTier.minLevel}</div>
            </div>
        `;
    }
    
    renderMaterialInventory() {
        const container = document.getElementById('materialInventoryList');
        if (!container) return;
        
        const inventory = getInventory();
        const materials = inventory.getFilteredItems();
        const materialItems = materials.filter(item => item.tier !== undefined);
        
        if (materialItems.length === 0) {
            container.innerHTML = '<div class="no-materials">Belum ada material. Dapatkan dari bertarung di dungeon!</div>';
            return;
        }
        
        let html = '<div class="material-grid">';
        for (const mat of materialItems.slice(0, 30)) {
            html += `
                <div class="material-select-item" data-id="${mat.id}" data-tier="${mat.tier}">
                    <div class="material-icon">${getMaterialIcon(mat.tier)}</div>
                    <div class="material-name">${mat.name.substring(0, 12)}</div>
                    <div class="material-tier" style="color: ${TIER_COLORS[mat.tier]}">${mat.tierName}</div>
                    <div class="material-quantity">x${mat.quantity}</div>
                </div>
            `;
        }
        html += '</div>';
        container.innerHTML = html;
        
        // Attach click events
        container.querySelectorAll('.material-select-item').forEach(item => {
            item.addEventListener('click', () => {
                const materialId = item.dataset.id;
                const material = materials.find(m => m.id === materialId);
                if (material) {
                    this.addMaterial(material, 1);
                }
            });
        });
    }
    
    attachEvents(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        // Remove slots
        container.querySelectorAll('.slot-remove').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const slotIndex = parseInt(btn.dataset.slot);
                this.removeMaterial(slotIndex);
            });
        });
        
        // Clear button
        const clearBtn = container.querySelector('#clearMaterialsBtn');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => this.clearMaterials());
        }
        
        // Craft button
        const craftBtn = container.querySelector('#craftWeaponBtn');
        if (craftBtn) {
            craftBtn.addEventListener('click', () => {
                const result = this.craftWeapon('warrior'); // Default class
                const resultDiv = container.querySelector('#craftResult');
                if (result.success) {
                    resultDiv.innerHTML = `
                        <div class="craft-success">
                            <div class="craft-icon">✅</div>
                            <div class="craft-message">${result.message}</div>
                            <div class="craft-weapon" style="border-color: ${result.weapon.color}">
                                ${result.weapon.name} (${result.weapon.tier}) - Damage: ${result.weapon.damage}
                            </div>
                        </div>
                    `;
                } else {
                    resultDiv.innerHTML = `
                        <div class="craft-fail">
                            <div class="craft-icon">❌</div>
                            <div class="craft-message">${result.message}</div>
                        </div>
                    `;
                }
                this.renderUI(containerId);
            });
        }
    }
    
    updateUI() {
        const container = document.getElementById('craftingPanel');
        if (container && !container.classList.contains('hidden')) {
            this.renderUI('craftingPanel');
        }
    }
}

let craftingInstance = null;

export function getCraftingSystem() {
    if (!craftingInstance) {
        craftingInstance = new CraftingSystem();
    }
    return craftingInstance;
}

export default CraftingSystem;