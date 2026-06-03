// ==================== GACHA SYSTEM ====================
// Gacha karakter dengan pity system

import { getInventory } from './inventory.js';
import { characterClasses } from './character3d.js';

class GachaSystem {
    constructor() {
        this.gachaHistory = [];
        this.totalPulls = 0;
        this.pityCounter = 0;
        this.pityLimit = 50;
        this.dailyFreePull = false;
        this.lastFreePullDate = null;
        
        // Gacha rates
        this.rates = {
            common: { chance: 50, starMin: 1, starMax: 2 },
            rare: { chance: 30, starMin: 2, starMax: 3 },
            epic: { chance: 15, starMin: 3, starMax: 4 },
            legendary: { chance: 4, starMin: 4, starMax: 5 },
            mythic: { chance: 1, starMin: 5, starMax: 5 }
        };
    }
    
    // Gacha once (cost: 1 Crystal + 30 Gold)
    pullOnce(inventory, gold, crystal) {
        if (crystal < 1) {
            return { success: false, message: "Crystal tidak cukup! Butuh 1 Crystal." };
        }
        if (gold < 30) {
            return { success: false, message: "Gold tidak cukup! Butuh 30 Gold." };
        }
        
        // Deduct cost
        inventory.removeGold(30);
        inventory.removeCrystal(1);
        
        const result = this.performGacha();
        
        this.totalPulls++;
        this.pityCounter++;
        this.gachaHistory.unshift(result);
        
        // Keep only last 50 history
        if (this.gachaHistory.length > 50) this.gachaHistory.pop();
        
        // Add character to inventory
        inventory.addCharacter(result.character, result.stars);
        
        return {
            success: true,
            result: result,
            message: `✨ Dapatkan ${result.character.name} ${result.stars}⭐! ✨`
        };
    }
    
    // Perform gacha logic
    performGacha() {
        // Check pity
        let guaranteedRarity = null;
        if (this.pityCounter >= this.pityLimit) {
            guaranteedRarity = 'legendary';
            this.pityCounter = 0;
        }
        
        // Roll rarity
        let rarity;
        let stars;
        
        if (guaranteedRarity === 'legendary') {
            rarity = 'legendary';
            stars = Math.floor(Math.random() * (5 - 4 + 1)) + 4;
        } else {
            const roll = Math.random() * 100;
            let cumulative = 0;
            
            for (const [r, data] of Object.entries(this.rates)) {
                cumulative += data.chance;
                if (roll <= cumulative) {
                    rarity = r;
                    stars = Math.floor(Math.random() * (data.starMax - data.starMin + 1)) + data.starMin;
                    break;
                }
            }
        }
        
        // Select random character
        const characterList = Object.values(characterClasses);
        const randomChar = characterList[Math.floor(Math.random() * characterList.length)];
        
        return {
            character: randomChar,
            rarity: rarity,
            stars: stars,
            timestamp: Date.now(),
            pullNumber: this.totalPulls + 1
        };
    }
    
    // Multi pull (10x)
    multiPull(inventory, gold, crystal, count = 10) {
        const costCrystal = count;
        const costGold = count * 30;
        
        if (crystal < costCrystal) {
            return { success: false, message: `Butuh ${costCrystal} Crystal untuk ${count}x pull!` };
        }
        if (gold < costGold) {
            return { success: false, message: `Butuh ${costGold} Gold untuk ${count}x pull!` };
        }
        
        // Deduct cost
        inventory.removeGold(costGold);
        inventory.removeCrystal(costCrystal);
        
        const results = [];
        for (let i = 0; i < count; i++) {
            const result = this.performGacha();
            results.push(result);
            this.totalPulls++;
            this.pityCounter++;
            
            if (result.rarity === 'legendary' || result.rarity === 'mythic') {
                this.pityCounter = 0;
            }
            
            inventory.addCharacter(result.character, result.stars);
        }
        
        this.gachaHistory.unshift(...results);
        if (this.gachaHistory.length > 50) this.gachaHistory = this.gachaHistory.slice(0, 50);
        
        return {
            success: true,
            results: results,
            message: `🎉 ${count}x pull selesai! 🎉`
        };
    }
    
    // Check if daily free pull available
    canDoFreePull() {
        const today = new Date().toDateString();
        if (!this.lastFreePullDate) return true;
        return this.lastFreePullDate !== today;
    }
    
    // Daily free pull
    freePull(inventory) {
        if (!this.canDoFreePull()) {
            return { success: false, message: "Free pull sudah diambil hari ini! Kembali besok." };
        }
        
        const result = this.performGacha();
        this.totalPulls++;
        this.pityCounter++;
        this.gachaHistory.unshift(result);
        this.lastFreePullDate = new Date().toDateString();
        
        inventory.addCharacter(result.character, result.stars);
        
        return {
            success: true,
            result: result,
            message: `🎁 FREE PULL! Dapatkan ${result.character.name} ${result.stars}⭐! 🎁`
        };
    }
    
    // Get pity progress
    getPityProgress() {
        return {
            current: this.pityCounter,
            limit: this.pityLimit,
            remaining: this.pityLimit - this.pityCounter,
            nextGuaranteed: this.pityCounter >= this.pityLimit ? 'Next pull guaranteed Legendary!' : `${this.pityLimit - this.pityCounter} pulls to guaranteed Legendary`
        };
    }
    
    // Get gacha history
    getHistory(limit = 10) {
        return this.gachaHistory.slice(0, limit);
    }
    
    // Reset (for testing)
    reset() {
        this.gachaHistory = [];
        this.totalPulls = 0;
        this.pityCounter = 0;
    }
    
    // Render UI
    renderUI(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        const pityProgress = this.getPityProgress();
        const canFree = this.canDoFreePull();
        const history = this.getHistory(5);
        
        container.innerHTML = `
            <div class="gacha-container">
                <div class="gacha-header">
                    <h3>🎲 ALTAR GACHA 🎲</h3>
                    <div class="gacha-pity">
                        <div class="pity-bar">
                            <div class="pity-fill" style="width: ${(pityProgress.current / pityProgress.limit) * 100}%"></div>
                        </div>
                        <div class="pity-text">${pityProgress.nextGuaranteed}</div>
                    </div>
                </div>
                
                <div class="gacha-cost-info">
                    <div class="cost">💎 1 Crystal + 🪙 30 Gold = 1x Pull</div>
                    <div class="cost-multi">🎲 10x Pull = 10 Crystal + 300 Gold (hemat 0%)</div>
                </div>
                
                <div class="gacha-buttons">
                    <button id="freePullBtn" class="gacha-btn free" ${!canFree ? 'disabled' : ''}>🎁 FREE PULL (Harian)</button>
                    <button id="singlePullBtn" class="gacha-btn single">🎲 GACHA 1x</button>
                    <button id="multiPullBtn" class="gacha-btn multi">🎲🎲 GACHA 10x</button>
                </div>
                
                <div id="gachaResult" class="gacha-result"></div>
                
                <div class="gacha-history">
                    <h4>📜 Riwayat Gacha</h4>
                    <div class="history-list">
                        ${history.map(h => `
                            <div class="history-item rarity-${h.rarity}">
                                <span class="history-pull">#${h.pullNumber}</span>
                                <span class="history-character">${h.character.name}</span>
                                <span class="history-stars">${'⭐'.repeat(h.stars)}</span>
                                <span class="history-rarity">${h.rarity}</span>
                            </div>
                        `).join('')}
                        ${history.length === 0 ? '<div class="history-empty">Belum ada riwayat gacha</div>' : ''}
                    </div>
                </div>
                
                <div class="gacha-rates">
                    <h4>📊 Rate Gacha</h4>
                    <div class="rates-list">
                        <div class="rate-item common">Common: 50% (⭐1-2)</div>
                        <div class="rate-item rare">Rare: 30% (⭐2-3)</div>
                        <div class="rate-item epic">Epic: 15% (⭐3-4)</div>
                        <div class="rate-item legendary">Legendary: 4% (⭐4-5)</div>
                        <div class="rate-item mythic">Mythic: 1% (⭐5)</div>
                    </div>
                </div>
            </div>
        `;
        
        this.attachEvents(containerId);
    }
    
    attachEvents(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        // Free pull
        const freeBtn = container.querySelector('#freePullBtn');
        if (freeBtn) {
            freeBtn.addEventListener('click', () => {
                // This would need inventory access from main game
                if (typeof window !== 'undefined' && window.gameInventory) {
                    const result = this.freePull(window.gameInventory);
                    const resultDiv = container.querySelector('#gachaResult');
                    if (result.success) {
                        resultDiv.innerHTML = `
                            <div class="gacha-success">
                                <div class="gacha-character">${result.result.character.icon} ${result.result.character.name}</div>
                                <div class="gacha-stars">${'⭐'.repeat(result.result.stars)}</div>
                                <div class="gacha-rarity ${result.result.rarity}">${result.result.rarity.toUpperCase()}</div>
                            </div>
                        `;
                    } else {
                        resultDiv.innerHTML = `<div class="gacha-error">${result.message}</div>`;
                    }
                    setTimeout(() => {
                        if (resultDiv) resultDiv.innerHTML = '';
                    }, 3000);
                    this.renderUI(containerId);
                }
            });
        }
        
        // Single pull
        const singleBtn = container.querySelector('#singlePullBtn');
        if (singleBtn) {
            singleBtn.addEventListener('click', () => {
                if (typeof window !== 'undefined' && window.gameInventory && window.gameGold !== undefined && window.gameCrystal !== undefined) {
                    const result = this.pullOnce(window.gameInventory, window.gameGold, window.gameCrystal);
                    const resultDiv = container.querySelector('#gachaResult');
                    if (result.success) {
                        resultDiv.innerHTML = `
                            <div class="gacha-success">
                                <div class="gacha-character">${result.result.character.icon} ${result.result.character.name}</div>
                                <div class="gacha-stars">${'⭐'.repeat(result.result.stars)}</div>
                                <div class="gacha-rarity ${result.result.rarity}">${result.result.rarity.toUpperCase()}</div>
                            </div>
                        `;
                    } else {
                        resultDiv.innerHTML = `<div class="gacha-error">${result.message}</div>`;
                    }
                    setTimeout(() => {
                        if (resultDiv) resultDiv.innerHTML = '';
                    }, 3000);
                    this.renderUI(containerId);
                }
            });
        }
        
        // Multi pull
        const multiBtn = container.querySelector('#multiPullBtn');
        if (multiBtn) {
            multiBtn.addEventListener('click', () => {
                if (typeof window !== 'undefined' && window.gameInventory && window.gameGold !== undefined && window.gameCrystal !== undefined) {
                    const result = this.multiPull(window.gameInventory, window.gameGold, window.gameCrystal, 10);
                    const resultDiv = container.querySelector('#gachaResult');
                    if (result.success) {
                        let resultsHtml = '<div class="multi-results">';
                        for (const r of result.results) {
                            resultsHtml += `
                                <div class="multi-result ${r.rarity}">
                                    ${r.character.icon} ${r.character.name} ${'⭐'.repeat(r.stars)}
                                </div>
                            `;
                        }
                        resultsHtml += '</div>';
                        resultDiv.innerHTML = `
                            <div class="gacha-success">
                                <div class="gacha-message">${result.message}</div>
                                ${resultsHtml}
                            </div>
                        `;
                    } else {
                        resultDiv.innerHTML = `<div class="gacha-error">${result.message}</div>`;
                    }
                    setTimeout(() => {
                        if (resultDiv) resultDiv.innerHTML = '';
                    }, 5000);
                    this.renderUI(containerId);
                }
            });
        }
    }
}

let gachaInstance = null;

export function getGachaSystem() {
    if (!gachaInstance) {
        gachaInstance = new GachaSystem();
    }
    return gachaInstance;
}

export default GachaSystem;