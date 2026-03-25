import { getItemDef } from '../world/BlockTypes.js';
import { createItemImage } from './ItemRenderer.js';

const CHEST_SLOTS = 27; // 3 rows x 9 cols

export class ChestUI {
    constructor(player, camera, inventory) {
        this.player = player;
        this.camera = camera;
        this.inventory = inventory;
        this.isOpen = false;
        this.currentChestKey = null;
        this.heldItem = null;
        this.heldCount = 0;

        // Storage: Map of "x,y,z" -> array of {id, count} slots
        this.chestData = new Map();

        this._buildDOM();
        this._bindEvents();
    }

    _buildDOM() {
        this.overlay = document.getElementById('chest-overlay');
        this.chestGrid = document.getElementById('chest-grid');
        this.playerGrid = document.getElementById('chest-player-grid');
        this.hotbarGrid = document.getElementById('chest-hotbar-grid');
        this.cursorItem = document.getElementById('chest-cursor-item');
    }

    _bindEvents() {
        document.addEventListener('keydown', (e) => {
            if ((e.code === 'Escape' || e.code === 'KeyE') && this.isOpen) {
                this.close();
            }
        });

        document.addEventListener('mousemove', (e) => {
            if (this.isOpen && this.heldItem !== null) {
                this.cursorItem.style.left = e.clientX + 'px';
                this.cursorItem.style.top = e.clientY + 'px';
            }
        });
    }

    _getChestSlots(key) {
        if (!this.chestData.has(key)) {
            const slots = new Array(CHEST_SLOTS);
            for (let i = 0; i < CHEST_SLOTS; i++) {
                slots[i] = { id: null, count: 0 };
            }
            this.chestData.set(key, slots);
        }
        return this.chestData.get(key);
    }

    open(worldX, worldY, worldZ) {
        this.currentChestKey = `${worldX},${worldY},${worldZ}`;
        this.isOpen = true;
        this.overlay.style.display = 'flex';
        this.camera.controls.unlock();
        this._refresh();
    }

    close() {
        this.isOpen = false;
        this.overlay.style.display = 'none';
        if (this.heldItem !== null) {
            this.inventory.addToInventory(this.heldItem, this.heldCount);
            this.heldItem = null;
            this.heldCount = 0;
            this.cursorItem.style.display = 'none';
        }
    }

    _refresh() {
        this._renderChestSlots();
        this._renderPlayerSlots();
        this._renderHotbarSlots();
    }

    _renderChestSlots() {
        this.chestGrid.innerHTML = '';
        const slots = this._getChestSlots(this.currentChestKey);
        for (let i = 0; i < CHEST_SLOTS; i++) {
            const s = slots[i];
            const el = this._createSlot(s.id, s.count);
            el.addEventListener('click', (e) => {
                e.stopPropagation();
                this._onSlotClick(slots, i);
            });
            this.chestGrid.appendChild(el);
        }
    }

    _renderPlayerSlots() {
        this.playerGrid.innerHTML = '';
        const slots = this.inventory.slots;
        for (let i = 0; i < slots.length; i++) {
            const s = slots[i];
            const el = this._createSlot(s.id, s.count);
            el.addEventListener('click', (e) => {
                e.stopPropagation();
                this._onSlotClick(slots, i);
            });
            this.playerGrid.appendChild(el);
        }
    }

    _renderHotbarSlots() {
        this.hotbarGrid.innerHTML = '';
        for (let i = 0; i < 9; i++) {
            const id = this.player.hotbar[i];
            const el = this._createSlot(id, id !== null ? 1 : 0);
            el.classList.add('inv-hotbar-slot');
            el.addEventListener('click', (e) => {
                e.stopPropagation();
                this._onHotbarClick(i);
            });
            this.hotbarGrid.appendChild(el);
        }
    }

    _createSlot(id, count) {
        const slot = document.createElement('div');
        slot.className = 'inv-slot';
        if (id !== null && id !== undefined) {
            const img = createItemImage(id, 32);
            if (img) {
                img.className = 'inv-item-preview';
                slot.appendChild(img);
            }
            const def = getItemDef(id);
            if (def) slot.title = def.name;
            if (count > 1) {
                const c = document.createElement('div');
                c.className = 'inv-item-count';
                c.textContent = count;
                slot.appendChild(c);
            }
        }
        return slot;
    }

    _onSlotClick(slots, index) {
        const slot = slots[index];
        if (this.heldItem === null) {
            if (slot.id !== null) {
                this.heldItem = slot.id;
                this.heldCount = slot.count;
                slot.id = null;
                slot.count = 0;
            }
        } else {
            if (slot.id === null) {
                slot.id = this.heldItem;
                slot.count = this.heldCount;
                this.heldItem = null;
                this.heldCount = 0;
            } else if (slot.id === this.heldItem) {
                const space = 64 - slot.count;
                const add = Math.min(space, this.heldCount);
                slot.count += add;
                this.heldCount -= add;
                if (this.heldCount <= 0) { this.heldItem = null; this.heldCount = 0; }
            } else {
                const tmpId = slot.id, tmpCount = slot.count;
                slot.id = this.heldItem;
                slot.count = this.heldCount;
                this.heldItem = tmpId;
                this.heldCount = tmpCount;
            }
        }
        this._updateCursor();
        this._refresh();
    }

    _onHotbarClick(index) {
        const currentId = this.player.hotbar[index];
        if (this.heldItem === null) {
            if (currentId !== null) {
                this.heldItem = currentId;
                this.heldCount = 1;
                this.player.hotbar[index] = null;
            }
        } else {
            this.player.hotbar[index] = this.heldItem;
            if (currentId !== null) {
                this.heldItem = currentId;
                this.heldCount = 1;
            } else {
                this.heldItem = null;
                this.heldCount = 0;
            }
        }
        this._updateCursor();
        this._refresh();
        document.dispatchEvent(new CustomEvent('hotbar-changed'));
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
}
