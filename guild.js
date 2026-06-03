// ==================== GUILD SYSTEM ====================
// Guild dengan 15 anggota, level, dungeon, shop, war, donation

class GuildSystem {
    constructor() {
        this.guild = null;
        this.members = [];
        this.level = 1;
        this.exp = 0;
        this.maxExp = 1000;
        this.coins = 0;
        this.donations = [];
        this.guildWars = [];
        this.dungeonProgress = {
            currentFloor: 1,
            highestFloor: 1,
            lastBossKill: null,
            weeklyScore: 0
        };
        this.shopInventory = [];
        this.lastShopRestock = null;
    }
    
    // Create guild
    createGuild(name, leaderId, leaderName) {
        if (this.guild) {
            return { success: false, message: "Kamu sudah tergabung dalam guild!" };
        }
        
        this.guild = {
            id: `guild_${Date.now()}`,
            name: name,
            leaderId: leaderId,
            leaderName: leaderName,
            createdAt: Date.now(),
            memberCount: 1,
            maxMembers: 15,
            level: 1,
            exp: 0,
            coins: 0,
            description: "",
            isOpen: true,
            requiredLevel: 1
        };
        
        this.members = [{
            id: leaderId,
            name: leaderName,
            role: "leader",
            joinDate: Date.now(),
            contribution: 0,
            weeklyContribution: 0
        }];
        
        return { success: true, message: `Guild "${name}" berhasil dibuat!`, guild: this.guild };
    }
    
    // Join guild
    joinGuild(guildId, playerId, playerName) {
        if (this.guild) {
            return { success: false, message: "Kamu sudah tergabung dalam guild!" };
        }
        
        // In real implementation, fetch guild data from server
        // For now, simulate joining existing guild
        if (!this.guild) {
            return { success: false, message: "Guild tidak ditemukan!" };
        }
        
        if (this.members.length >= this.guild.maxMembers) {
            return { success: false, message: "Guild sudah penuh!" };
        }
        
        this.members.push({
            id: playerId,
            name: playerName,
            role: "member",
            joinDate: Date.now(),
            contribution: 0,
            weeklyContribution: 0
        });
        
        this.guild.memberCount = this.members.length;
        
        return { success: true, message: `Selamat bergabung dengan ${this.guild.name}!` };
    }
    
    // Leave guild
    leaveGuild(playerId) {
        if (!this.guild) {
            return { success: false, message: "Kamu tidak tergabung dalam guild!" };
        }
        
        const memberIndex = this.members.findIndex(m => m.id === playerId);
        if (memberIndex === -1) {
            return { success: false, message: "Kamu bukan anggota guild ini!" };
        }
        
        const member = this.members[memberIndex];
        
        if (member.role === "leader") {
            if (this.members.length > 1) {
                return { success: false, message: "Serahkan kepemimpinan guild terlebih dahulu!" };
            }
            // Delete guild if leader leaves and no members
            this.disbandGuild();
            return { success: true, message: "Guild telah dibubarkan." };
        }
        
        this.members.splice(memberIndex, 1);
        this.guild.memberCount = this.members.length;
        
        return { success: true, message: "Kamu telah keluar dari guild." };
    }
    
    // Disband guild
    disbandGuild() {
        this.guild = null;
        this.members = [];
        this.level = 1;
        this.exp = 0;
        this.coins = 0;
        this.donations = [];
    }
    
    // Donate to guild
    donate(playerId, amount, type) {
        if (!this.guild) {
            return { success: false, message: "Kamu tidak tergabung dalam guild!" };
        }
        
        const member = this.members.find(m => m.id === playerId);
        if (!member) {
            return { success: false, message: "Kamu bukan anggota guild!" };
        }
        
        let contributionValue = 0;
        let guildExp = 0;
        
        if (type === "gold") {
            contributionValue = amount;
            guildExp = Math.floor(amount / 100);
            this.guild.coins += amount;
        } else if (type === "crystal") {
            contributionValue = amount * 100;
            guildExp = amount * 10;
            this.guild.coins += amount * 100;
        } else if (type === "material") {
            contributionValue = amount * 50;
            guildExp = amount * 5;
        }
        
        member.contribution += contributionValue;
        member.weeklyContribution += contributionValue;
        this.guild.exp += guildExp;
        
        this.donations.push({
            playerId: playerId,
            playerName: member.name,
            amount: amount,
            type: type,
            contribution: contributionValue,
            timestamp: Date.now()
        });
        
        // Check level up
        if (this.guild.exp >= this.maxExp && this.level < 10) {
            this.levelUp();
        }
        
        return { success: true, message: `Kamu menyumbang ${amount} ${type} ke guild! +${contributionValue} kontribusi.` };
    }
    
    // Level up guild
    levelUp() {
        this.level++;
        this.guild.exp -= this.maxExp;
        this.guild.level = this.level;
        this.maxExp = Math.floor(this.maxExp * 1.5);
        
        // Level bonuses
        const bonuses = {
            maxMembers: 15 + (this.level - 1) * 2,
            shopDiscount: 1 + (this.level - 1) * 0.5,
            dungeonBonus: 5 + (this.level - 1) * 2
        };
        
        this.guild.maxMembers = bonuses.maxMembers;
        
        return {
            success: true,
            level: this.level,
            bonuses: bonuses
        };
    }
    
    // Guild dungeon
    startGuildDungeon() {
        if (!this.guild) {
            return { success: false, message: "Kamu tidak tergabung dalam guild!" };
        }
        
        // Calculate dungeon difficulty based on guild level
        const difficulty = 50 + (this.level - 1) * 10;
        const rewards = {
            gold: 500 * this.level,
            guildExp: 100 * this.level,
            guildCoins: 50 * this.level
        };
        
        return {
            success: true,
            difficulty: difficulty,
            floor: this.dungeonProgress.currentFloor,
            rewards: rewards,
            message: `Guild Dungeon Lantai ${this.dungeonProgress.currentFloor} dimulai!`
        };
    }
    
    // Complete guild dungeon
    completeGuildDungeon(score) {
        if (!this.guild) return;
        
        this.dungeonProgress.weeklyScore += score;
        
        if (score >= 100) {
            this.dungeonProgress.currentFloor++;
            if (this.dungeonProgress.currentFloor > this.dungeonProgress.highestFloor) {
                this.dungeonProgress.highestFloor = this.dungeonProgress.currentFloor;
            }
        }
        
        // Add guild exp
        const guildExp = 50 * this.level;
        this.guild.exp += guildExp;
        
        return {
            success: true,
            newFloor: this.dungeonProgress.currentFloor,
            guildExp: guildExp,
            weeklyScore: this.dungeonProgress.weeklyScore
        };
    }
    
    // Restock guild shop
    restockShop() {
        const now = Date.now();
        if (this.lastShopRestock && now - this.lastShopRestock < 3600000) { // 1 hour
            return { success: false, message: "Toko guild masih restock. Coba lagi nanti." };
        }
        
        const items = [
            { name: "Potion", price: 10, type: "consumable", stock: 10 },
            { name: "Emerald", price: 50, type: "material", stock: 5 },
            { name: "Gold Boost (1 jam)", price: 100, type: "buff", stock: 3 },
            { name: "Guild EXP Scroll", price: 200, type: "buff", stock: 2 },
            { name: "Mystery Chest", price: 500, type: "chest", stock: 1 }
        ];
        
        this.shopInventory = items;
        this.lastShopRestock = now;
        
        return { success: true, message: "Toko guild telah di-restock!", items: this.shopInventory };
    }
    
    // Buy from guild shop
    buyFromShop(itemIndex, quantity = 1) {
        if (!this.guild) {
            return { success: false, message: "Kamu tidak tergabung dalam guild!" };
        }
        
        const item = this.shopInventory[itemIndex];
        if (!item) {
            return { success: false, message: "Item tidak ditemukan!" };
        }
        
        const totalCost = item.price * quantity;
        
        if (this.guild.coins < totalCost) {
            return { success: false, message: `Koin guild tidak cukup! Butuh ${totalCost} koin.` };
        }
        
        if (item.stock < quantity) {
            return { success: false, message: `Stok ${item.name} tidak mencukupi!` };
        }
        
        this.guild.coins -= totalCost;
        item.stock -= quantity;
        
        return {
            success: true,
            item: item,
            quantity: quantity,
            message: `Kamu membeli ${item.name} x${quantity} seharga ${totalCost} koin guild!`
        };
    }
    
    // Get guild members sorted by contribution
    getMembersSorted() {
        return [...this.members].sort((a, b) => b.contribution - a.contribution);
    }
    
    // Get weekly top contributors
    getWeeklyTopContributors() {
        return [...this.members].sort((a, b) => b.weeklyContribution - a.weeklyContribution).slice(0, 5);
    }
    
    // Render UI
    renderUI(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        if (!this.guild) {
            // Show guild creation/join screen
            container.innerHTML = `
                <div class="guild-container">
                    <div class="guild-header">
                        <h3>🏛️ GUILD SYSTEM 🏛️</h3>
                    </div>
                    <div class="guild-actions">
                        <div class="create-guild">
                            <h4>📝 Buat Guild Baru</h4>
                            <input type="text" id="guildNameInput" placeholder="Nama Guild" maxlength="20">
                            <button id="createGuildBtn" class="guild-btn create">✨ Buat Guild (1000 Crystal)</button>
                        </div>
                        <div class="or-divider">ATAU</div>
                        <div class="join-guild">
                            <h4>🔍 Cari Guild</h4>
                            <input type="text" id="guildSearchInput" placeholder="Nama Guild">
                            <button id="searchGuildBtn" class="guild-btn search">🔍 Cari</button>
                            <div id="guildSearchResults" class="guild-search-results"></div>
                        </div>
                    </div>
                </div>
            `;
            this.attachEvents(containerId);
            return;
        }
        
        // Show guild info
        const members = this.getMembersSorted();
        const topContributors = this.getWeeklyTopContributors();
        
        container.innerHTML = `
            <div class="guild-container">
                <div class="guild-header">
                    <h3>🏛️ ${this.guild.name}</h3>
                    <div class="guild-level">Level ${this.guild.level}</div>
                    <div class="guild-exp">
                        <div class="exp-bar">
                            <div class="exp-fill" style="width: ${(this.guild.exp / this.maxExp) * 100}%"></div>
                        </div>
                        <div class="exp-text">${Math.floor(this.guild.exp)}/${this.maxExp} EXP</div>
                    </div>
                </div>
                
                <div class="guild-stats">
                    <div class="stat">👥 ${this.guild.memberCount}/${this.guild.maxMembers} Anggota</div>
                    <div class="stat">🪙 ${this.guild.coins} Koin Guild</div>
                    <div class="stat">👑 Leader: ${this.guild.leaderName}</div>
                </div>
                
                <div class="guild-tabs">
                    <button class="tab-btn active" data-tab="members">👥 Anggota</button>
                    <button class="tab-btn" data-tab="dungeon">🏰 Dungeon</button>
                    <button class="tab-btn" data-tab="shop">🏪 Shop</button>
                    <button class="tab-btn" data-tab="war">⚔️ Guild War</button>
                </div>
                
                <div id="guildMembersTab" class="guild-tab active">
                    <div class="members-list">
                        ${members.map(m => `
                            <div class="member-item ${m.role === 'leader' ? 'leader' : ''}">
                                <div class="member-name">${m.name}</div>
                                <div class="member-role">${m.role === 'leader' ? '👑 Leader' : '👤 Member'}</div>
                                <div class="member-contribution">📊 ${m.contribution} poin</div>
                            </div>
                        `).join('')}
                    </div>
                    <div class="weekly-top">
                        <h4>📈 Top Contributor Minggu Ini</h4>
                        ${topContributors.map((m, i) => `
                            <div class="top-contributor">
                                <span class="rank">${i+1}.</span>
                                <span class="name">${m.name}</span>
                                <span class="contribution">${m.weeklyContribution} poin</span>
                            </div>
                        `).join('')}
                    </div>
                    <div class="guild-actions-buttons">
                        <button id="donateGoldBtn" class="guild-action">💰 Donasi Gold</button>
                        <button id="donateCrystalBtn" class="guild-action">💎 Donasi Crystal</button>
                        <button id="leaveGuildBtn" class="guild-action danger">🚪 Keluar Guild</button>
                    </div>
                </div>
                
                <div id="guildDungeonTab" class="guild-tab hidden">
                    <div class="dungeon-info">
                        <div class="dungeon-floor">🏰 Lantai Saat Ini: ${this.dungeonProgress.currentFloor}</div>
                        <div class="dungeon-highest">🏆 Tertinggi: ${this.dungeonProgress.highestFloor}</div>
                        <div class="dungeon-weekly">📊 Skor Mingguan: ${this.dungeonProgress.weeklyScore}</div>
                    </div>
                    <button id="startGuildDungeonBtn" class="guild-btn dungeon">🗡️ Mulai Guild Dungeon</button>
                    <div class="guild-bonus">
                        <h4>✨ Bonus Guild Level ${this.guild.level}</h4>
                        <div>📦 Max Anggota: ${15 + (this.level - 1) * 2}</div>
                        <div>🏪 Diskon Toko: ${1 + (this.level - 1) * 0.5}%</div>
                        <div>⚔️ Bonus Dungeon: +${5 + (this.level - 1) * 2}% damage</div>
                    </div>
                </div>
                
                <div id="guildShopTab" class="guild-tab hidden">
                    <div class="shop-info">
                        <button id="restockShopBtn" class="guild-btn small">🔄 Restock Toko (1 jam)</button>
                    </div>
                    <div class="shop-items" id="guildShopItems">
                        ${this.shopInventory.map((item, idx) => `
                            <div class="shop-item">
                                <div class="item-name">${item.name}</div>
                                <div class="item-price">🪙 ${item.price}</div>
                                <div class="item-stock">Stok: ${item.stock}</div>
                                <button class="buy-item-btn" data-index="${idx}">Beli</button>
                            </div>
                        `).join('')}
                        ${this.shopInventory.length === 0 ? '<div class="no-items">Toko kosong. Restock terlebih dahulu!</div>' : ''}
                    </div>
                </div>
                
                <div id="guildWarTab" class="guild-tab hidden">
                    <div class="war-info">
                        <div class="war-status">⚔️ Guild War akan dimulai setiap hari Sabtu pukul 20:00 WIB!</div>
                        <div class="war-rewards">🏆 Hadiah: Koin Guild + Item Eksklusif</div>
                    </div>
                    <div id="guildWarStatus" class="war-status-detail"></div>
                </div>
            </div>
        `;
        
        this.attachEvents(containerId);
    }
    
    attachEvents(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        // Tab switching
        container.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const tab = btn.dataset.tab;
                container.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                container.querySelectorAll('.guild-tab').forEach(t => t.classList.add('hidden'));
                container.getElementById(`guild${tab.charAt(0).toUpperCase() + tab.slice(1)}Tab`).classList.remove('hidden');
            });
        });
        
        // Create guild
        const createBtn = container.querySelector('#createGuildBtn');
        if (createBtn) {
            createBtn.addEventListener('click', () => {
                const name = container.querySelector('#guildNameInput')?.value.trim();
                if (name && name.length >= 3) {
                    // This would need player data from main game
                    if (typeof window !== 'undefined' && window.playerData) {
                        const result = this.createGuild(name, window.playerData.id, window.playerData.name);
                        this.renderUI(containerId);
                        if (typeof window.showMessage === 'function') {
                            window.showMessage(result.message);
                        }
                    }
                }
            });
        }
        
        // Donation buttons
        const donateGold = container.querySelector('#donateGoldBtn');
        if (donateGold) {
            donateGold.addEventListener('click', () => {
                if (typeof window !== 'undefined' && window.playerData && window.gameInventory) {
                    const amount = prompt("Masukkan jumlah Gold yang ingin didonasikan:", "1000");
                    if (amount && !isNaN(amount)) {
                        const result = this.donate(window.playerData.id, parseInt(amount), "gold");
                        this.renderUI(containerId);
                        if (typeof window.showMessage === 'function') window.showMessage(result.message);
                    }
                }
            });
        }
        
        const donateCrystal = container.querySelector('#donateCrystalBtn');
        if (donateCrystal) {
            donateCrystal.addEventListener('click', () => {
                if (typeof window !== 'undefined' && window.playerData && window.gameInventory) {
                    const amount = prompt("Masukkan jumlah Crystal yang ingin didonasikan:", "10");
                    if (amount && !isNaN(amount)) {
                        const result = this.donate(window.playerData.id, parseInt(amount), "crystal");
                        this.renderUI(containerId);
                        if (typeof window.showMessage === 'function') window.showMessage(result.message);
                    }
                }
            });
        }
        
        // Leave guild
        const leaveBtn = container.querySelector('#leaveGuildBtn');
        if (leaveBtn) {
            leaveBtn.addEventListener('click', () => {
                if (confirm("Yakin ingin keluar dari guild?")) {
                    const result = this.leaveGuild(window.playerData?.id);
                    this.renderUI(containerId);
                    if (typeof window.showMessage === 'function') window.showMessage(result.message);
                }
            });
        }
        
        // Start guild dungeon
        const startDungeon = container.querySelector('#startGuildDungeonBtn');
        if (startDungeon) {
            startDungeon.addEventListener('click', () => {
                const result = this.startGuildDungeon();
                if (typeof window.showMessage === 'function') window.showMessage(result.message);
                // Trigger dungeon load in main game
                if (typeof window.startDungeon === 'function') {
                    window.startDungeon('guild', result.difficulty, result.floor);
                }
            });
        }
        
        // Restock shop
        const restockBtn = container.querySelector('#restockShopBtn');
        if (restockBtn) {
            restockBtn.addEventListener('click', () => {
                const result = this.restockShop();
                this.renderUI(containerId);
                if (typeof window.showMessage === 'function') window.showMessage(result.message);
            });
        }
        
        // Buy item from shop
        container.querySelectorAll('.buy-item-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const index = parseInt(btn.dataset.index);
                const quantity = parseInt(prompt("Berapa jumlah yang ingin dibeli?", "1")) || 1;
                const result = this.buyFromShop(index, quantity);
                this.renderUI(containerId);
                if (typeof window.showMessage === 'function') window.showMessage(result.message);
            });
        });
    }
}

let guildInstance = null;

export function getGuildSystem() {
    if (!guildInstance) {
        guildInstance = new GuildSystem();
    }
    return guildInstance;
}

export default GuildSystem;