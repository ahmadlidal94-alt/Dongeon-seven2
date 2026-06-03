// ==================== INVENTORY SYSTEM ====================
// 200 slot inventory dengan sort dan search

import { getAllMaterials, getMaterialIcon, TIER_COLORS } from './material3d.js';

class InventorySystem {
    constructor(maxSlots = 200) {
        this.maxSlots = maxSlots;
        this.items = new Array(maxSlots).fill(null);
        this.sortOrder = 'date'; // date, name, tier, quantity
        this.searchQuery = '';
        this.currentPage = 1;
        this.itemsPerPage = 50;
    }
    
    // Add item to inventory
    addItem(item, quantity = 1) {
        // Try to stack with existing item of same type
        for (let i = 0; i < this.maxSlots; i++) {
            if (this.items[i] && this.items[i].id === item.id) {
                this.items[i].quantity += quantity;
                this.updateUI();
                return true;
            }
        }
        
        // Find empty slot
        const emptySlot = this.items.findIndex(slot => slot === null);
        if (emptySlot === -1) {
            console.warn('Inventory full!');
            return false;
        }
        
        this.items[emptySlot] = {
            ...item,
            quantity: quantity,
            dateAdded: Date.now()
        };
        
        this.updateUI();
        return true;
    }
    
    // Remove item from inventory
    removeItem(slotIndex, quantity = 1) {
        if (!this.items[slotIndex]) return false;
        
        this.items[slotIndex].quantity -= quantity;
        
        if (this.items[slotIndex].quantity <= 0) {
            this.items[slotIndex] = null;
        }
        
        this.updateUI();
        return true;
    }
    
    // Get item at slot
    getItem(slotIndex) {
        return this.items[slotIndex];
    }
    
    // Get all items (filtered by search)
    getFilteredItems() {
        let filtered = this.items.filter(item => item !== null);
        
        // Apply search
        if (this.searchQuery) {
            const query = this.searchQuery.toLowerCase();
            filtered = filtered.filter(item => 
                item.name.toLowerCase().includes(query) ||
                item.tierName.toLowerCase().includes(query)
            );
        }
        
        // Apply sort
        switch(this.sortOrder) {
            case 'name':
                filtered.sort((a, b) => a.name.localeCompare(b.name));
                break;
            case 'tier':
                filtered.sort((a, b) => b.tier - a.tier);
                break;
            case 'quantity':
                filtered.sort((a, b) => b.quantity - a.quantity);
                break;
            case 'date':
            default:
                filtered.sort((a, b) => b.dateAdded - a.dateAdded);
                break;
        }
        
        return filtered;
    }
    
    // Get paginated items
    getPaginatedItems() {
        const filtered = this.getFilteredItems();
        const start = (this.currentPage - 1) * this.itemsPerPage;
        const end = start + this.itemsPerPage;
        return filtered.slice(start, end);
    }
    
    // Get total pages
    getTotalPages() {
        const filtered = this.getFilteredItems();
        return Math.ceil(filtered.length / this.itemsPerPage);
    }
    
    // Change sort order
    setSortOrder(order) {
        this.sortOrder = order;
        this.currentPage = 1;
        this.updateUI();
    }
    
    // Set search query
    setSearchQuery(query) {
        this.searchQuery = query;
        this.currentPage = 1;
        this.updateUI();
    }
    
    // Change page
    setPage(page) {
        const totalPages = this.getTotalPages();
        if (page < 1) page = 1;
        if (page > totalPages) page = totalPages;
        this.currentPage = page;
        this.updateUI();
    }
    
    // Get total item count
    getTotalItemCount() {
        return this.items.filter(item => item !== null).length;
    }
    
    // Get total quantity of all items
    getTotalQuantity() {
        return this.items.reduce((sum, item) => sum + (item?.quantity || 0), 0);
    }
    
    // Check if has specific material
    hasMaterial(materialId, quantity = 1) {
        const item = this.items.find(i => i && i.id === materialId);
        return item && item.quantity >= quantity;
    }
    
    // Get material quantity
    getMaterialQuantity(materialId) {
        const item = this.items.find(i => i && i.id === materialId);
        return item ? item.quantity : 0;
    }
    
    // Use materials for crafting
    useMaterials(materials) {
        for (const mat of materials) {
            const index = this.items.findIndex(i => i && i.id === mat.id);
            if (index !== -1) {
                this.removeItem(index, mat.quantity || 1);
            } else {
                return false;
            }
        }
        return true;
    }
    
    // Clear inventory (debug)
    clear() {
        this.items.fill(null);
        this.updateUI();
    }
    
    // Get inventory data for save
    serialize() {
        return {
            items: this.items.filter(i => i !== null).map(i => ({
                id: i.id,
                name: i.name,
                tier: i.tier,
                quantity: i.quantity,
                dateAdded: i.dateAdded
            })),
            maxSlots: this.maxSlots,
            sortOrder: this.sortOrder
        };
    }
    
    // Load inventory data from save
    deserialize(data) {
        this.items.fill(null);
        let slot = 0;
        for (const itemData of data.items) {
            if (slot < this.maxSlots) {
                this.items[slot] = {
                    ...itemData,
                    dateAdded: itemData.dateAdded || Date.now()
                };
                slot++;
            }
        }
        this.sortOrder = data.sortOrder || 'date';
        this.updateUI();
    }
    
    // Render inventory UI
    renderUI(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        const items = this.getPaginatedItems();
        const totalPages = this.getTotalPages();
        const totalItems = this.getTotalItemCount();
        
        container.innerHTML = `
            <div class="inventory-stats">
                <span>📦 ${totalItems}/${this.maxSlots} slot terisi</span>
                <span>📊 Total item: ${this.getTotalQuantity()}</span>
                <span>📄 Halaman ${this.currentPage}/${totalPages || 1}</span>
            </div>
            <div class="inventory-controls">
                <div class="sort-buttons">
                    <button class="sort-btn ${this.sortOrder === 'date' ? 'active' : ''}" data-sort="date">📅 Terbaru</button>
                    <button class="sort-btn ${this.sortOrder === 'name' ? 'active' : ''}" data-sort="name">🔤 Nama</button>
                    <button class="sort-btn ${this.sortOrder === 'tier' ? 'active' : ''}" data-sort="tier">⭐ Tier</button>
                    <button class="sort-btn ${this.sortOrder === 'quantity' ? 'active' : ''}" data-sort="quantity">🔢 Jumlah</button>
                </div>
                <div class="search-box">
                    <input type="text" id="inventorySearch" placeholder="Cari material..." value="${this.searchQuery}">
                </div>
            </div>
            <div class="inventory-grid">
                ${this.renderInventoryGrid(items)}
            </div>
            <div class="inventory-pagination">
                <button class="page-btn ${this.currentPage === 1 ? 'disabled' : ''}" data-page="prev">◀ Sebelumnya</button>
                <span>Halaman ${this.currentPage} / ${totalPages || 1}</span>
                <button class="page-btn ${this.currentPage === totalPages || totalPages === 0 ? 'disabled' : ''}" data-page="next">Selanjutnya ▶</button>
            </div>
        `;
        
        // Attach event listeners
        this.attachUIEvents(containerId);
    }
    
    renderInventoryGrid(items) {
        if (items.length === 0) {
            return '<div class="inventory-empty">🎒 Inventory kosong. Dapatkan material dari bertarung!</div>';
        }
        
        let html = '';
        for (let i = 0; i < items.length; i++) {
            const item = items[i];
            const tierColor = TIER_COLORS[item.tier];
            html += `
                <div class="inventory-slot tier-${item.tier}" data-slot="${item.id}" style="border-color: ${tierColor}">
                    <div class="inventory-icon">${getMaterialIcon(item.tier)}</div>
                    <div class="inventory-name" title="${item.name}">${item.name.substring(0, 14)}${item.name.length > 14 ? '..' : ''}</div>
                    <div class="inventory-tier" style="color: ${tierColor}">${item.tierName}</div>
                    <div class="inventory-quantity">x${item.quantity}</div>
                </div>
            `;
        }
        return html;
    }
    
    attachUIEvents(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        // Sort buttons
        container.querySelectorAll('.sort-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const sort = btn.dataset.sort;
                if (sort) this.setSortOrder(sort);
            });
        });
        
        // Search input
        const searchInput = container.querySelector('#inventorySearch');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.setSearchQuery(e.target.value);
            });
        }
        
        // Pagination buttons
        container.querySelectorAll('.page-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                if (btn.classList.contains('disabled')) return;
                if (btn.dataset.page === 'prev') {
                    this.setPage(this.currentPage - 1);
                } else if (btn.dataset.page === 'next') {
                    this.setPage(this.currentPage + 1);
                }
            });
        });
        
        // Item click (optional: show detail)
        container.querySelectorAll('.inventory-slot').forEach(slot => {
            slot.addEventListener('click', () => {
                const itemId = slot.dataset.slot;
                const item = this.items.find(i => i && i.id === itemId);
                if (item) {
                    this.showItemDetail(item);
                }
            });
        });
    }
    
    showItemDetail(item) {
        // Create modal popup for item detail
        const modal = document.createElement('div');
        modal.className = 'item-detail-modal';
        modal.innerHTML = `
            <div class="item-detail-content">
                <div class="item-detail-header">
                    <h3>${item.name}</h3>
                    <button class="close-detail">✖</button>
                </div>
                <div class="item-detail-body">
                    <div class="item-detail-icon">${getMaterialIcon(item.tier)}</div>
                    <div class="item-detail-tier" style="color: ${TIER_COLORS[item.tier]}">${item.tierName}</div>
                    <div class="item-detail-quantity">Jumlah: x${item.quantity}</div>
                    <div class="item-detail-chance">Drop Chance: ${item.dropChance}%</div>
                    <div class="item-detail-actions">
                        <button class="item-use-btn">🔨 Gunakan untuk Craft</button>
                        <button class="item-sell-btn">💰 Jual (${item.sellPrice} Gold)</button>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        
        modal.querySelector('.close-detail').addEventListener('click', () => modal.remove());
        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.remove();
        });
    }
    
    updateUI() {
        // This will be called when inventory changes
        // Implement in main game
        if (window.updateInventoryUI) {
            window.updateInventoryUI();
        }
    }
}

// Create inventory instance
let inventoryInstance = null;

export function getInventory() {
    if (!inventoryInstance) {
        inventoryInstance = new InventorySystem(200);
    }
    return inventoryInstance;
}

export default InventorySystem;