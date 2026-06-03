// ==================== TRADE SYSTEM ====================
// 1 meja + 2 kursi - hanya bisa trade jika duduk

import { getInventory } from './inventory.js';

class TradeSystem {
    constructor() {
        this.isSeated = false;
        this.seatPosition = null; // 'left' or 'right'
        this.tradePartner = null;
        this.myOffers = [];
        this.partnerOffers = [];
        this.tradeStatus = 'idle'; // idle, offering, confirming, trading
        this.tradeTimeout = null;
        
        // Trade limits
        this.maxTradeItems = 10;
        this.dailyTradeLimit = 20;
        this.tradesToday = 0;
    }
    
    // Sit on chair
    sitDown(position) {
        if (this.isSeated) {
            return { success: false, message: "Kamu sudah duduk!" };
        }
        
        this.isSeated = true;
        this.seatPosition = position;
        
        // Check if other player is sitting on opposite chair
        this.checkForTradePartner();
        
        return { success: true, message: `Kamu duduk di kursi ${position}` };
    }
    
    // Stand up
    standUp() {
        if (!this.isSeated) {
            return { success: false, message: "Kamu tidak sedang duduk!" };
        }
        
        this.isSeated = false;
        this.seatPosition = null;
        this.cancelTrade();
        
        return { success: true, message: "Kamu berdiri dari kursi" };
    }
    
    // Check for trade partner (called when someone sits)
    checkForTradePartner() {
        // This would be handled by server in multiplayer
        // For now, simulate with event
        if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('tradeSeatChanged', {
                detail: { isSeated: this.isSeated, position: this.seatPosition }
            }));
        }
    }
    
    // Set trade partner (called by server)
    setTradePartner(partner) {
        this.tradePartner = partner;
        if (this.isSeated && partner) {
            this.startTrade();
        }
    }
    
    // Start trade session
    startTrade() {
        if (this.tradeStatus !== 'idle') return;
        
        this.tradeStatus = 'offering';
        this.myOffers = [];
        this.partnerOffers = [];
        
        // Set timeout for trade (2 minutes)
        if (this.tradeTimeout) clearTimeout(this.tradeTimeout);
        this.tradeTimeout = setTimeout(() => {
            this.cancelTrade();
        }, 120000);
        
        this.updateUI();
        return { success: true, message: "Trade session dimulai! Tambahkan item yang ingin ditukar." };
    }
    
    // Add item to trade offer
    addOffer(item, quantity = 1) {
        if (this.tradeStatus !== 'offering') {
            return { success: false, message: "Tidak dalam sesi trade!" };
        }
        
        if (this.myOffers.length >= this.maxTradeItems) {
            return { success: false, message: `Maksimal ${this.maxTradeItems} item per trade!` };
        }
        
        const existing = this.myOffers.find(o => o.id === item.id);
        if (existing) {
            existing.quantity += quantity;
        } else {
            this.myOffers.push({ ...item, quantity: quantity });
        }
        
        this.updateUI();
        return { success: true, message: `${item.name} ditambahkan ke trade` };
    }
    
    // Remove item from trade offer
    removeOffer(index) {
        if (this.tradeStatus !== 'offering') {
            return { success: false, message: "Tidak dalam sesi trade!" };
        }
        
        if (index >= 0 && index < this.myOffers.length) {
            this.myOffers.splice(index, 1);
            this.updateUI();
            return { success: true };
        }
        return { success: false };
    }
    
    // Confirm trade (lock in offers)
    confirmTrade() {
        if (this.tradeStatus !== 'offering') {
            return { success: false, message: "Tidak dalam sesi trade!" };
        }
        
        if (this.myOffers.length === 0) {
            return { success: false, message: "Tambahkan item yang ingin ditukar!" };
        }
        
        this.tradeStatus = 'confirming';
        this.updateUI();
        
        // Check if both players confirmed
        this.checkBothConfirmed();
        
        return { success: true, message: "Menunggu konfirmasi partner..." };
    }
    
    // Check if both players have confirmed
    checkBothConfirmed() {
        // This would be handled by server
        if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('tradeConfirmed', {
                detail: { confirmed: true }
            }));
        }
    }
    
    // Execute trade (called when both confirmed)
    executeTrade() {
        if (this.tradeStatus !== 'confirming') return;
        
        const inventory = getInventory();
        
        // Check if player still has the items
        for (const offer of this.myOffers) {
            if (!inventory.hasMaterial(offer.id, offer.quantity)) {
                this.cancelTrade();
                return { success: false, message: "Item sudah tidak ada di inventory!" };
            }
        }
        
        // Remove offered items from player
        for (const offer of this.myOffers) {
            inventory.removeItem(inventory.items.findIndex(i => i && i.id === offer.id), offer.quantity);
        }
        
        // Add partner's items to player
        for (const offer of this.partnerOffers) {
            inventory.addItem(offer, offer.quantity);
        }
        
        this.tradesToday++;
        this.tradeStatus = 'trading';
        this.updateUI();
        
        // Show success message
        setTimeout(() => {
            this.endTrade();
        }, 3000);
        
        return { success: true, message: "Trade berhasil!" };
    }
    
    // Cancel trade
    cancelTrade() {
        if (this.tradeTimeout) clearTimeout(this.tradeTimeout);
        this.tradeStatus = 'idle';
        this.myOffers = [];
        this.partnerOffers = [];
        this.tradePartner = null;
        this.updateUI();
    }
    
    // End trade session
    endTrade() {
        this.cancelTrade();
        this.updateUI();
    }
    
    // Check daily trade limit
    canTrade() {
        if (this.tradesToday >= this.dailyTradeLimit) {
            return { success: false, message: "Batas trade hari ini sudah habis!" };
        }
        return { success: true };
    }
    
    // Get trade status display
    getStatusDisplay() {
        switch(this.tradeStatus) {
            case 'idle': return "💤 Tidak ada trade aktif";
            case 'offering': return "📦 Menambahkan item...";
            case 'confirming': return "⏳ Menunggu konfirmasi...";
            case 'trading': return "✅ Trade sedang diproses!";
            default: return "";
        }
    }
    
    // Render trade UI
    renderUI(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        const canTrade = this.canTrade();
        
        container.innerHTML = `
            <div class="trade-container">
                <div class="trade-header">
                    <h3>🤝 SISTEM TRADE 🤝</h3>
                    <div class="trade-status">${this.getStatusDisplay()}</div>
                    <div class="trade-limit">📊 Trade hari ini: ${this.tradesToday}/${this.dailyTradeLimit}</div>
                </div>
                
                <div class="trade-seats">
                    <div class="seat ${this.seatPosition === 'left' ? 'occupied' : ''}" data-seat="left">
                        <div class="seat-icon">🪑</div>
                        <div class="seat-label">Kursi Kiri</div>
                        ${!this.isSeated && this.seatPosition !== 'left' ? '<button class="sit-btn" data-seat="left">Duduk</button>' : ''}
                        ${this.isSeated && this.seatPosition === 'left' ? '<button class="stand-btn">Berdiri</button>' : ''}
                    </div>
                    
                    <div class="trade-table">
                        <div class="table-top">🏆 MEJA TRADE 🏆</div>
                        <div class="trade-items">
                            <div class="my-offers">
                                <h4>📤 Item Kamu</h4>
                                ${this.renderOffers(this.myOffers, true)}
                            </div>
                            <div class="partner-offers">
                                <h4>📥 Item Partner</h4>
                                ${this.renderOffers(this.partnerOffers, false)}
                            </div>
                        </div>
                        ${this.tradeStatus === 'offering' && this.myOffers.length > 0 ? 
                            `<button id="confirmTradeBtn" class="trade-confirm-btn">✅ Konfirmasi Trade</button>` : ''}
                        ${this.tradeStatus === 'confirming' ? 
                            `<div class="trade-waiting">⏳ Menunggu konfirmasi partner...</div>` : ''}
                    </div>
                    
                    <div class="seat ${this.seatPosition === 'right' ? 'occupied' : ''}" data-seat="right">
                        <div class="seat-icon">🪑</div>
                        <div class="seat-label">Kursi Kanan</div>
                        ${!this.isSeated && this.seatPosition !== 'right' ? '<button class="sit-btn" data-seat="right">Duduk</button>' : ''}
                        ${this.isSeated && this.seatPosition === 'right' ? '<button class="stand-btn">Berdiri</button>' : ''}
                    </div>
                </div>
                
                <div class="inventory-for-trade">
                    <h4>🎒 Inventory Kamu</h4>
                    <div id="tradeInventoryList" class="trade-inventory-grid"></div>
                </div>
            </div>
        `;
        
        this.attachEvents(containerId);
        this.renderTradeInventory();
    }
    
    renderOffers(offers, isMine) {
        if (offers.length === 0) {
            return '<div class="no-offers">Belum ada item</div>';
        }
        
        let html = '<div class="offers-grid">';
        for (let i = 0; i < offers.length; i++) {
            const item = offers[i];
            html += `
                <div class="offer-item">
                    <div class="offer-icon">📦</div>
                    <div class="offer-name">${item.name}</div>
                    <div class="offer-qty">x${item.quantity}</div>
                    ${isMine && this.tradeStatus === 'offering' ? 
                        `<button class="remove-offer" data-index="${i}">✖</button>` : ''}
                </div>
            `;
        }
        html += '</div>';
        return html;
    }
    
    renderTradeInventory() {
        const container = document.getElementById('tradeInventoryList');
        if (!container) return;
        
        const inventory = getInventory();
        const items = inventory.getFilteredItems();
        const tradeableItems = items.filter(item => item.tier !== undefined);
        
        if (tradeableItems.length === 0) {
            container.innerHTML = '<div class="no-items">Tidak ada item yang bisa ditrade</div>';
            return;
        }
        
        let html = '<div class="trade-item-grid">';
        for (const item of tradeableItems.slice(0, 20)) {
            html += `
                <div class="trade-item" data-id="${item.id}">
                    <div class="trade-item-icon">📦</div>
                    <div class="trade-item-name">${item.name.substring(0, 12)}</div>
                    <div class="trade-item-qty">x${item.quantity}</div>
                    <button class="trade-add-btn" data-id="${item.id}">➕ Trade</button>
                </div>
            `;
        }
        html += '</div>';
        container.innerHTML = html;
        
        // Attach add button events
        container.querySelectorAll('.trade-add-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const itemId = btn.dataset.id;
                const item = items.find(i => i.id === itemId);
                if (item && this.tradeStatus === 'offering') {
                    this.addOffer(item, 1);
                    this.renderUI('tradePanel');
                }
            });
        });
    }
    
    attachEvents(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        // Sit buttons
        container.querySelectorAll('.sit-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const seat = btn.dataset.seat;
                this.sitDown(seat);
                this.renderUI(containerId);
            });
        });
        
        // Stand button
        container.querySelectorAll('.stand-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.standUp();
                this.renderUI(containerId);
            });
        });
        
        // Confirm trade button
        const confirmBtn = container.querySelector('#confirmTradeBtn');
        if (confirmBtn) {
            confirmBtn.addEventListener('click', () => {
                this.confirmTrade();
                this.renderUI(containerId);
            });
        }
        
        // Remove offer buttons
        container.querySelectorAll('.remove-offer').forEach(btn => {
            btn.addEventListener('click', () => {
                const index = parseInt(btn.dataset.index);
                this.removeOffer(index);
                this.renderUI(containerId);
            });
        });
    }
    
    updateUI() {
        const container = document.getElementById('tradePanel');
        if (container && !container.classList.contains('hidden')) {
            this.renderUI('tradePanel');
        }
    }
}

let tradeInstance = null;

export function getTradeSystem() {
    if (!tradeInstance) {
        tradeInstance = new TradeSystem();
    }
    return tradeInstance;
}

export default TradeSystem;