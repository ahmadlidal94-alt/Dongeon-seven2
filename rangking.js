// ==================== RANKING SYSTEM ====================
// Leaderboard top 50 dengan berbagai kategori

class RankingSystem {
    constructor() {
        this.rankings = {
            damage: [],
            kill: [],
            equipment: [],
            pvp: []
        };
        this.lastUpdate = null;
        this.season = 1;
        this.seasonStart = Date.now();
        this.seasonEnd = Date.now() + 30 * 24 * 60 * 60 * 1000; // 30 days
    }
    
    // Update rankings (called from server)
    updateRankings(data) {
        this.rankings = data;
        this.lastUpdate = Date.now();
    }
    
    // Add player score
    addScore(playerId, playerName, category, score) {
        const categoryRank = this.rankings[category];
        if (!categoryRank) return;
        
        const existingIndex = categoryRank.findIndex(p => p.id === playerId);
        if (existingIndex !== -1) {
            categoryRank[existingIndex].score += score;
            categoryRank[existingIndex].lastUpdate = Date.now();
        } else {
            categoryRank.push({
                id: playerId,
                name: playerName,
                score: score,
                lastUpdate: Date.now()
            });
        }
        
        // Sort and limit to top 50
        categoryRank.sort((a, b) => b.score - a.score);
        this.rankings[category] = categoryRank.slice(0, 50);
    }
    
    // Get player rank
    getPlayerRank(playerId, category) {
        const categoryRank = this.rankings[category];
        if (!categoryRank) return -1;
        
        const index = categoryRank.findIndex(p => p.id === playerId);
        return index !== -1 ? index + 1 : -1;
    }
    
    // Get weekly rewards
    getWeeklyRewards() {
        const now = Date.now();
        if (now < this.seasonEnd) {
            return null; // Not time yet
        }
        
        // Calculate rewards based on rankings
        const rewards = {
            damage: this.calculateRewards(this.rankings.damage),
            kill: this.calculateRewards(this.rankings.kill),
            equipment: this.calculateRewards(this.rankings.equipment),
            pvp: this.calculateRewards(this.rankings.pvp)
        };
        
        // Reset for new season
        this.season++;
        this.seasonStart = now;
        this.seasonEnd = now + 30 * 24 * 60 * 60 * 1000;
        this.resetRankings();
        
        return rewards;
    }
    
    calculateRewards(rankList) {
        const rewards = [];
        for (let i = 0; i < rankList.length; i++) {
            let reward = 0;
            if (i === 0) reward = 100; // Rank 1
            else if (i < 3) reward = 50; // Rank 2-3
            else if (i < 10) reward = 25; // Rank 4-10
            else if (i < 20) reward = 15; // Rank 11-20
            else reward = 5; // Rank 21-50
            
            rewards.push({
                playerId: rankList[i].id,
                playerName: rankList[i].name,
                rank: i + 1,
                reward: reward
            });
        }
        return rewards;
    }
    
    resetRankings() {
        this.rankings = {
            damage: [],
            kill: [],
            equipment: [],
            pvp: []
        };
    }
    
    // Get top rankings
    getTopRankings(category, limit = 10) {
        const categoryRank = this.rankings[category];
        if (!categoryRank) return [];
        return categoryRank.slice(0, limit);
    }
    
    // Get season info
    getSeasonInfo() {
        const remaining = this.seasonEnd - Date.now();
        const days = Math.floor(remaining / (24 * 60 * 60 * 1000));
        const hours = Math.floor((remaining % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
        
        return {
            season: this.season,
            daysLeft: days,
            hoursLeft: hours,
            endDate: new Date(this.seasonEnd)
        };
    }
    
    // Render UI
    renderUI(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        const seasonInfo = this.getSeasonInfo();
        
        container.innerHTML = `
            <div class="ranking-container">
                <div class="ranking-header">
                    <h3>🏆 RANKING DUNGEON SEVEN 🏆</h3>
                    <div class="season-info">
                        Season ${seasonInfo.season} | ${seasonInfo.daysLeft} hari ${seasonInfo.hoursLeft} jam lagi
                    </div>
                </div>
                
                <div class="ranking-tabs">
                    <button class="rank-tab active" data-category="damage">⚔️ Damage</button>
                    <button class="rank-tab" data-category="kill">💀 Kill</button>
                    <button class="rank-tab" data-category="equipment">⚙️ Equipment</button>
                    <button class="rank-tab" data-category="pvp">👥 PvP</button>
                </div>
                
                <div class="ranking-list" id="rankingList">
                    ${this.renderRankingList('damage')}
                </div>
                
                <div class="ranking-rewards">
                    <h4>🎁 Hadiah Akhir Season 🎁</h4>
                    <div class="rewards-list">
                        <div class="reward-item rank-1">🏆 Rank 1: 100 Crystal</div>
                        <div class="reward-item rank-2-3">🥈 Rank 2-3: 50 Crystal</div>
                        <div class="reward-item rank-4-10">🥉 Rank 4-10: 25 Crystal</div>
                        <div class="reward-item rank-11-20">📦 Rank 11-20: 15 Crystal</div>
                        <div class="reward-item rank-21-50">🎁 Rank 21-50: 5 Crystal</div>
                    </div>
                </div>
            </div>
        `;
        
        this.attachEvents(containerId);
    }
    
    renderRankingList(category) {
        const rankings = this.getTopRankings(category, 50);
        
        if (rankings.length === 0) {
            return '<div class="no-rankings">Belum ada data ranking. Ayo jadi yang pertama!</div>';
        }
        
        let html = '<table class="ranking-table"><thead><tr><th>Rank</th><th>Pemain</th><th>Score</th></tr></thead><tbody>';
        
        for (let i = 0; i < rankings.length; i++) {
            const rank = rankings[i];
            const rankClass = i === 0 ? 'rank-1' : i < 3 ? 'rank-2-3' : '';
            html += `
                <tr class="${rankClass}">
                    <td class="rank-num">${i === 0 ? '👑' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i+1}`}</td>
                    <td class="player-name">${rank.name}</td>
                    <td class="player-score">${rank.score.toLocaleString()}</td>
                </tr>
            `;
        }
        
        html += '</tbody></table>';
        return html;
    }
    
    attachEvents(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        container.querySelectorAll('.rank-tab').forEach(btn => {
            btn.addEventListener('click', () => {
                const category = btn.dataset.category;
                container.querySelectorAll('.rank-tab').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                const rankingList = container.querySelector('#rankingList');
                if (rankingList) {
                    rankingList.innerHTML = this.renderRankingList(category);
                }
            });
        });
    }
}

let rankingInstance = null;

export function getRankingSystem() {
    if (!rankingInstance) {
        rankingInstance = new RankingSystem();
    }
    return rankingInstance;
}

export default RankingSystem;