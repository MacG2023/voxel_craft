import { BlockDefs, ItemDefs, getItemDef, isPlaceable, INVENTORY_CATEGORIES } from '../world/BlockTypes.js';
import { createItemImage } from './ItemRenderer.js';

const INVENTORY_ROWS = 3;
const INVENTORY_COLS = 9;

export class Inventory {
    constructor(player, camera) {
        this.player = player;
        this.camera = camera;
        this.isOpen = false;
        this.heldItem = null;      // item currently held by cursor
        this.heldCount = 0;
        this.activeTab = 'Building';

        // Player inventory: 3 rows x 9 cols = 27 slots
        // Each slot: { id: number|null, count: number }
        this.slots = new Array(INVENTORY_ROWS * INVENTORY_COLS);
        for (let i = 0; i < this.slots.length; i++) {
            this.slots[i] = { id: null, count: 0 };
        }

        this._buildDOM();
        this._bindEvents();
    }

    _buildDOM() {
        // Main container
        this.overlay = document.getElementById('inventory-overlay');
        this.container = document.getElementById('inventory-container');

        // Tab bar
        this.tabBar = document.getElementById('inv-tabs');
        for (const cat of Object.keys(INVENTORY_CATEGORIES)) {
            const btn = document.createElement('button');
            btn.className = 'inv-tab' + (cat === this.activeTab ? ' active' : '');
            btn.textContent = cat;
            btn.dataset.tab = cat;
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                this._setTab(cat);
            });
            this.tabBar.appendChild(btn);
        }

        // Creative items grid
        this.creativeGrid = document.getElementById('inv-creative-grid');
        this._renderCreativeItems();

        // Player inventory grid
        this.playerGrid = document.getElementById('inv-player-grid');
        this._renderPlayerSlots();

        // Hotbar mirror in inventory
        this.hotbarGrid = document.getElementById('inv-hotbar-grid');
        this._renderHotbarSlots();

        // Held item cursor follower
        this.cursorItem = document.getElementById('inv-cursor-item');
    }

    _bindEvents() {
        // Toggle with E key
        document.addEventListener('keydown', (e) => {
            if (e.code === 'KeyE' && !e.repeat) {
                if (this.isOpen) {
                    this.close();
                } else if (this.camera.isLocked) {
                    this.open();
                }
            }
            if (e.code === 'Escape' && this.isOpen) {
                this.close();
            }
        });

        // Inventory button
        const invBtn = document.getElementById('inventory-btn');
        if (invBtn) {
            invBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (this.isOpen) {
                    this.close();
                } else {
                    this.open();
                }
            });
        }

        // Track mouse for held item
        document.addEventListener('mousemove', (e) => {
            if (this.isOpen && this.heldItem !== null) {
                this.cursorItem.style.left = e.clientX + 'px';
                this.cursorItem.style.top = e.clientY + 'px';
            }
        });
    }

    open() {
        this.isOpen = true;
        this.overlay.style.display = 'flex';
        this.camera.controls.unlock();
        this._refresh();
    }

    close() {
        this.isOpen = false;
        this.overlay.style.display = 'none';
        // Drop held item back
        if (this.heldItem !== null) {
            this.addToInventory(this.heldItem, this.heldCount);
            this.heldItem = null;
            this.heldCount = 0;
            this.cursorItem.style.display = 'none';
        }
    }

    _setTab(name) {
        this.activeTab = name;
        this.tabBar.querySelectorAll('.inv-tab').forEach(b => {
            b.classList.toggle('active', b.dataset.tab === name);
        });
        this._renderCreativeItems();
    }

    _renderCreativeItems() {
        this.creativeGrid.innerHTML = '';
        const items = INVENTORY_CATEGORIES[this.activeTab] || [];
        for (const id of items) {
            const slot = this._createSlotEl(id, 64);
            slot.addEventListener('click', (e) => {
                e.stopPropagation();
                this._onCreativeClick(id);
            });
            this.creativeGrid.appendChild(slot);
        }
    }

    _renderPlayerSlots() {
        this.playerGrid.innerHTML = '';
        for (let i = 0; i < this.slots.length; i++) {
            const s = this.slots[i];
            const slot = this._createSlotEl(s.id, s.count);
            slot.classList.add('inv-player-slot');
            slot.dataset.index = i;
            slot.addEventListener('click', (e) => {
                e.stopPropagation();
                this._onPlayerSlotClick(i);
            });
            this.playerGrid.appendChild(slot);
        }
    }

    _renderHotbarSlots() {
        this.hotbarGrid.innerHTML = '';
        for (let i = 0; i < 9; i++) {
            const id = this.player.hotbar[i];
            const slot = this._createSlotEl(id, id !== null ? 1 : 0);
            slot.classList.add('inv-hotbar-slot');
            slot.dataset.index = i;
            slot.addEventListener('click', (e) => {
                e.stopPropagation();
                this._onHotbarSlotClick(i);
            });
            this.hotbarGrid.appendChild(slot);
        }
    }

    _createSlotEl(id, count) {
        const slot = document.createElement('div');
        slot.className = 'inv-slot';

        if (id !== null && id !== undefined) {
            const def = getItemDef(id);
            if (!def) return slot;

            const img = createItemImage(id, 32);
            if (img) {
                img.className = 'inv-item-preview';
                slot.appendChild(img);
            }

            // Item name tooltip
            slot.title = def.name;

            // Count
            if (count > 1) {
                const countEl = document.createElement('div');
                countEl.className = 'inv-item-count';
                countEl.textContent = count;
                slot.appendChild(countEl);
            }
        }

        return slot;
    }

    _onCreativeClick(id) {
        // Creative mode: clicking gives you a stack
        if (this.heldItem === null) {
            this.heldItem = id;
            this.heldCount = 64;
            this._updateCursor();
        } else if (this.heldItem === id) {
            this.heldCount = Math.min(64, this.heldCount + 64);
            this._updateCursor();
        } else {
            // Swap: drop old held into inventory, pick up new
            this.addToInventory(this.heldItem, this.heldCount);
            this.heldItem = id;
            this.heldCount = 64;
            this._updateCursor();
        }
    }

    _onPlayerSlotClick(index) {
        const slot = this.slots[index];
        if (this.heldItem === null) {
            // Pick up from slot
            if (slot.id !== null) {
                this.heldItem = slot.id;
                this.heldCount = slot.count;
                slot.id = null;
                slot.count = 0;
                this._updateCursor();
                this._refresh();
            }
        } else {
            if (slot.id === null) {
                // Place held into empty slot
                slot.id = this.heldItem;
                slot.count = this.heldCount;
                this.heldItem = null;
                this.heldCount = 0;
                this._updateCursor();
                this._refresh();
            } else if (slot.id === this.heldItem) {
                // Stack
                const space = 64 - slot.count;
                const add = Math.min(space, this.heldCount);
                slot.count += add;
                this.heldCount -= add;
                if (this.heldCount <= 0) {
                    this.heldItem = null;
                    this.heldCount = 0;
                }
                this._updateCursor();
                this._refresh();
            } else {
                // Swap
                const tmpId = slot.id;
                const tmpCount = slot.count;
                slot.id = this.heldItem;
                slot.count = this.heldCount;
                this.heldItem = tmpId;
                this.heldCount = tmpCount;
                this._updateCursor();
                this._refresh();
            }
        }
    }

    _onHotbarSlotClick(index) {
        const currentId = this.player.hotbar[index];
        if (this.heldItem === null) {
            // Pick up from hotbar
            if (currentId !== null) {
                this.heldItem = currentId;
                this.heldCount = 1;
                this.player.hotbar[index] = null;
                this._updateCursor();
                this._refresh();
                this._syncHUDHotbar();
            }
        } else {
            // Place into hotbar (swap)
            this.player.hotbar[index] = this.heldItem;
            if (currentId !== null) {
                this.heldItem = currentId;
                this.heldCount = 1;
            } else {
                this.heldItem = null;
                this.heldCount = 0;
            }
            this._updateCursor();
            this._refresh();
            this._syncHUDHotbar();
        }
    }

    addToInventory(id, count) {
        // Try stacking first
        for (let i = 0; i < this.slots.length; i++) {
            if (this.slots[i].id === id && this.slots[i].count < 64) {
                const add = Math.min(64 - this.slots[i].count, count);
                this.slots[i].count += add;
                count -= add;
                if (count <= 0) return;
            }
        }
        // Find empty slot
        for (let i = 0; i < this.slots.length; i++) {
            if (this.slots[i].id === null) {
                this.slots[i].id = id;
                this.slots[i].count = Math.min(64, count);
                count -= this.slots[i].count;
                if (count <= 0) return;
            }
        }
    }

    _updateCursor() {
        if (this.heldItem !== null) {
            this.cursorItem.style.display = 'block';
            this.cursorItem.innerHTML = '';
            const img = createItemImage(this.heldItem, 36);
            if (img) {
                img.className = 'inv-item-preview';
                this.cursorItem.appendChild(img);
            }
            if (this.heldCount > 1) {
                const c = document.createElement('div');
                c.className = 'inv-item-count';
                c.textContent = this.heldCount;
                this.cursorItem.appendChild(c);
            }
        } else {
            this.cursorItem.style.display = 'none';
        }
    }

    _syncHUDHotbar() {
        // Dispatch event so HUD can update
        document.dispatchEvent(new CustomEvent('hotbar-changed'));
    }

    _refresh() {
        this._renderPlayerSlots();
        this._renderHotbarSlots();
    }
}
