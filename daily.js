// ==================== DAILY REWARD & QUEST SYSTEM ====================
// Daily reward (7 hari berturut-turut) dan quest harian/mingguan

class DailySystem {
    constructor() {
        this.dailyStreak = 0;
        this.lastClaimDate = null;
        this.dailyQuests = [];
        this.weeklyQuests = [];
        this.lastQuestReset = null;
        this.eventQuests = [];
        this.eventEndDate = null;
        
        // Initialize quests
        this.initDailyQuests();
        this.initWeeklyQuests();
    }
    
    // Daily rewards configuration
    getDailyRewards() {
        return [
            { day: 1, gold: 500, crystal: 5, item: null, itemQty: 0 },
            { day: 2, gold: 600, crystal: 5, item: null, itemQty: 0 },
            { day: 3, gold: 700, crystal: 10, item: "Potion", itemQty: 2 },
            { day: 4, gold: 800, crystal: 10, item: null, itemQty: 0 },
            { day: 5, gold: 900, crystal: 15, item: "Emerald", itemQty: 1 },
            { day: 6, gold: 1000, crystal: 15, item: null, itemQty: 0 },
            { day: 7, gold: 1500, crystal: 25, item: "Gacha Ticket", itemQty: 1 }
        ];
    }
    
    // Check if can claim daily reward
    canClaimDaily() {
        const today = new Date().toDateString();
        if (!this.lastClaimDate) return true;
        if (this.lastClaimDate !== today) return true;
        return false;
    }
    
    // Claim daily reward
    claimDailyReward(inventory) {
        if (!this.canClaimDaily()) {
            return { success: false, message: "Reward harian sudah diambil hari ini!" };
        }
        
        const today = new Date().toDateString();
        const lastDate = this.lastClaimDate ? new Date(this.lastClaimDate) : null;
        
        // Check streak continuity
        if (lastDate) {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            if (lastDate.toDateString() === yesterday.toDateString()) {
                this.dailyStreak = (this.dailyStreak % 7) + 1;
            } else {
                this.dailyStreak = 1;
            }
        } else {
            this.dailyStreak = 1;
        }
        
        const reward = this.getDailyRewards()[this.dailyStreak - 1];
        
        // Give rewards
        inventory.addGold(reward.gold);
        inventory.addCrystal(reward.crystal);
        if (reward.item) {
            inventory.addItem({ name: reward.item, id: reward.item.toLowerCase() }, reward.itemQty);
        }
        
        this.lastClaimDate = today;
        
        return {
            success: true,
            streak: this.dailyStreak,
            reward: reward,
            message: `Daily reward day ${this.dailyStreak} claimed! +${reward.gold} Gold, +${reward.crystal} Crystal${reward.item ? `, +${reward.itemQty} ${reward.item}` : ''}`
        };
    }
    
    // Initialize daily quests
    initDailyQuests() {
        this.dailyQuests = [
            { id: 1, name: "Petualang Pemula", description: "Kalahkan 10 musuh", requirement: 10, progress: 0, reward: { gold: 500, exp: 100 }, type: "kill", completed: false },
            { id: 2, name: "Penjelajah Gua", description: "Selesaikan 3 lantai dungeon", requirement: 3, progress: 0, reward: { gold: 800, exp: 150 }, type: "floor", completed: false },
            { id: 3, name: "Pengumpul Material", description: "Dapatkan 20 material", requirement: 20, progress: 0, reward: { gold: 600, exp: 120 }, type: "material", completed: false },
            { id: 4, name: "Crafting Master", description: "Craft 1 senjata", requirement: 1, progress: 0, reward: { gold: 1000, crystal: 5 }, type: "craft", completed: false },
            { id: 5, name: "Socializer", description: "Kirim 5 pesan di chat", requirement: 5, progress: 0, reward: { gold: 300, exp: 50 }, type: "chat", completed: false }
        ];
    }
    
    // Initialize weekly quests
    initWeeklyQuests() {
        this.weeklyQuests = [
            { id: 1, name: "Legenda Pekan Ini", description: "Kalahkan 100 musuh", requirement: 100, progress: 0, reward: { gold: 3000, crystal: 20, exp: 500 }, type: "kill", completed: false },
            { id: 2, name: "Penakluk Dungeon", description: "Selesaikan 20 lantai dungeon", requirement: 20, progress: 0, reward: { gold: 5000, crystal: 30, item: "Mystery Chest", itemQty: 1 }, type: "floor", completed: false },
            { id: 3, name: "Master Crafter", description: "Craft 10 senjata", requirement: 10, progress: 0, reward: { gold: 4000, crystal: 25, exp: 400 }, type: "craft", completed: false },
            { id: 4, name: "Guild Warrior", description: "Dapatkan 500 poin kontribusi guild", requirement: 500, progress: 0, reward: { gold: 6000, crystal: 40 }, type: "guild", completed: false },
            { id: 5, name: "PvP Champion", description: "Menang 10 kali di PvP", requirement: 10, progress: 0, reward: { gold: 5000, crystal: 35, item: "PvP Token", itemQty: 3 }, type: "pvp", completed: false }
        ];
    }
    
    // Update quest progress
    updateProgress(type, amount = 1) {
        // Update daily quests
        this.dailyQuests.forEach(quest => {
            if (!quest.completed && quest.type === type) {
                quest.progress = Math.min(quest.requirement, quest.progress + amount);
                if (quest.progress >= quest.requirement) {
                    quest.completed = true;
                }
            }
        });
        
        // Update weekly quests
        this.weeklyQuests.forEach(quest => {
            if (!quest.completed && quest.type === type) {
                quest.progress = Math.min(quest.requirement, quest.progress + amount);
                if (quest.progress >= quest.requirement) {
                    quest.completed = true;
                }
            }
        });
    }
    
    // Claim quest reward
    claimQuest(questId, isWeekly = false, inventory) {
        const questList = isWeekly ? this.weeklyQuests : this.dailyQuests;
        const quest = questList.find(q => q.id === questId);
        
        if (!quest) {
            return { success: false, message: "Quest tidak ditemukan!" };
        }
        
        if (!quest.completed) {
            return { success: false, message: "Quest belum selesai!" };
        }
        
        // Give rewards
        inventory.addGold(quest.reward.gold);
        if (quest.reward.crystal) inventory.addCrystal(quest.reward.crystal);
        if (quest.reward.exp) inventory.addExp(quest.reward.exp);
        if (quest.reward.item) {
            inventory.addItem({ name: quest.reward.item, id: quest.reward.item.toLowerCase() }, quest.reward.itemQty || 1);
        }
        
        quest.completed = true;
        quest.claimed = true;
        
        return {
            success: true,
            message: `Quest "${quest.name}" selesai! +${quest.reward.gold} Gold${quest.reward.crystal ? `, +${quest.reward.crystal} Crystal` : ''}`
        };
    }
    
    // Reset daily quests (called each day)
    resetDailyQuests() {
        this.dailyQuests.forEach(quest => {
            quest.progress = 0;
            quest.completed = false;
            quest.claimed = false;
        });
    }
    
    // Reset weekly quests (called each week)
    resetWeeklyQuests() {
        this.weeklyQuests.forEach(quest => {
            quest.progress = 0;
            quest.completed = false;
            quest.claimed = false;
        });
    }
    
    // Check and reset if needed
    checkReset() {
        const now = new Date();
        
        // Daily reset check
        if (this.lastQuestReset) {
            const lastReset = new Date(this.lastQuestReset);
            if (lastReset.getDate() !== now.getDate()) {
                this.resetDailyQuests();
            }
            if (Math.floor(lastReset.getTime() / (7 * 24 * 60 * 60 * 1000)) !== Math.floor(now.getTime() / (7 * 24 * 60 * 60 * 1000))) {
                this.resetWeeklyQuests();
            }
        }
        this.lastQuestReset = now;
    }
    
    // Render UI
    renderUI(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        this.checkReset();
        const canClaim = this.canClaimDaily();
        const dailyRewards = this.getDailyRewards();
        const nextReward = dailyRewards[this.dailyStreak % 7];
        
        container.innerHTML = `
            <div class="daily-container">
                <div class="daily-header">
                    <h3>📅 DAILY REWARD 📅</h3>
                    <div class="streak-info">🔥 Streak: ${this.dailyStreak} hari</div>
                </div>
                
                <div class="daily-grid">
                    ${dailyRewards.map((reward, i) => `
                        <div class="daily-item ${i + 1 <= this.dailyStreak ? 'claimed' : i + 1 === this.dailyStreak + 1 ? 'next' : ''}">
                            <div class="day-number">Day ${i+1}</div>
                            <div class="day-rewards">
                                <div>🪙 ${reward.gold}</div>
                                <div>💎 ${reward.crystal}</div>
                                ${reward.item ? `<div>📦 ${reward.item} x${reward.itemQty}</div>` : ''}
                            </div>
                            ${i + 1 === this.dailyStreak + 1 ? '<div class="next-indicator">👉 NEXT</div>' : ''}
                        </div>
                    `).join('')}
                </div>
                
                <button id="claimDailyBtn" class="daily-claim-btn" ${!canClaim ? 'disabled' : ''}>
                    ${canClaim ? `🎁 Claim Daily Reward Day ${this.dailyStreak + 1}` : '✅ Already Claimed Today'}
                </button>
                
                <div class="quests-section">
                    <div class="quests-header">
                        <h3>📋 DAILY QUESTS</h3>
                        <button id="refreshQuestsBtn" class="refresh-btn">🔄</button>
                    </div>
                    <div class="quests-list">
                        ${this.dailyQuests.map(quest => `
                            <div class="quest-item ${quest.completed ? 'completed' : ''}">
                                <div class="quest-info">
                                    <div class="quest-name">${quest.name}</div>
                                    <div class="quest-desc">${quest.description}</div>
                                    <div class="quest-progress">
                                        <div class="progress-bar">
                                            <div class="progress-fill" style="width: ${(quest.progress / quest.requirement) * 100}%"></div>
                                        </div>
                                        <span>${quest.progress}/${quest.requirement}</span>
                                    </div>
                                </div>
                                <div class="quest-reward">
                                    <div>🪙 ${quest.reward.gold}</div>
                                    ${quest.reward.crystal ? `<div>💎 ${quest.reward.crystal}</div>` : ''}
                                    ${quest.reward.exp ? `<div>⭐ ${quest.reward.exp}</div>` : ''}
                                </div>
                                ${quest.completed && !quest.claimed ? 
                                    `<button class="claim-quest-btn" data-id="${quest.id}" data-weekly="false">Claim</button>` : 
                                    quest.claimed ? '<div class="claimed-tag">✅ Claimed</div>' : ''}
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                <div class="weekly-quests-section">
                    <h3>📅 WEEKLY QUESTS</h3>
                    <div class="quests-list">
                        ${this.weeklyQuests.map(quest => `
                            <div class="quest-item ${quest.completed ? 'completed' : ''}">
                                <div class="quest-info">
                                    <div class="quest-name">✨ ${quest.name}</div>
                                    <div class="quest-desc">${quest.description}</div>
                                    <div class="quest-progress">
                                        <div class="progress-bar">
                                            <div class="progress-fill" style="width: ${(quest.progress / quest.requirement) * 100}%"></div>
                                        </div>
                                        <span>${quest.progress}/${quest.requirement}</span>
                                    </div>
                                </div>
                                <div class="quest-reward">
                                    <div>🪙 ${quest.reward.gold}</div>
                                    ${quest.reward.crystal ? `<div>💎 ${quest.reward.crystal}</div>` : ''}
                                    ${quest.reward.exp ? `<div>⭐ ${quest.reward.exp}</div>` : ''}
                                </div>
                                ${quest.completed && !quest.claimed ? 
                                    `<button class="claim-quest-btn" data-id="${quest.id}" data-weekly="true">Claim</button>` : 
                                    quest.claimed ? '<div class="claimed-tag">✅ Claimed</div>' : ''}
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
        
        this.attachEvents(containerId);
    }
    
    attachEvents(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        // Claim daily reward
        const claimDaily = container.querySelector('#claimDailyBtn');
        if (claimDaily) {
            claimDaily.addEventListener('click', () => {
                if (typeof window !== 'undefined' && window.gameInventory) {
                    const result = this.claimDailyReward(window.gameInventory);
                    this.renderUI(containerId);
                    if (typeof window.showMessage === 'function') window.showMessage(result.message);
                }
            });
        }
        
        // Claim quests
        container.querySelectorAll('.claim-quest-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const questId = parseInt(btn.dataset.id);
                const isWeekly = btn.dataset.weekly === 'true';
                if (typeof window !== 'undefined' && window.gameInventory) {
                    const result = this.claimQuest(questId, isWeekly, window.gameInventory);
                    this.renderUI(containerId);
                    if (typeof window.showMessage === 'function') window.showMessage(result.message);
                }
            });
        });
    }
}

let dailyInstance = null;

export function getDailySystem() {
    if (!dailyInstance) {
        dailyInstance = new DailySystem();
    }
    return dailyInstance;
}

export default DailySystem;