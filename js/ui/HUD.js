import { BlockDefs, ItemDefs, getItemDef, HOTBAR_BLOCKS } from '../world/BlockTypes.js';
import { worldToChunk } from '../utils/CoordUtils.js';
import { createItemImage } from './ItemRenderer.js';

export class HUD {
    constructor(player, world) {
        this.player = player;
        this.world = world;
        this.debugVisible = false;
        this.debugEl = document.getElementById('debug-info');
        this.fpsEl = document.getElementById('debug-fps');
        this.posEl = document.getElementById('debug-pos');
        this.chunkEl = document.getElementById('debug-chunk');
        this.chunksLoadedEl = document.getElementById('debug-chunks-loaded');
        this.trianglesEl = document.getElementById('debug-triangles');
        this.timeEl = document.getElementById('debug-time');
        this.weatherEl = document.getElementById('debug-weather');
        this.animalsEl = document.getElementById('debug-animals');
        this.mobsEl = document.getElementById('debug-mobs');
        this.villagersEl = document.getElementById('debug-villagers');
        this.biomeEl = document.getElementById('debug-biome');

        // Health bar
        this.healthBar = document.getElementById('health-bar');
        this.healthFill = document.getElementById('health-fill');
        this.healthText = document.getElementById('health-text');

        // Hurt overlay
        this.hurtOverlay = document.getElementById('hurt-overlay');

        // Game mode buttons
        this.creativeBtn = document.getElementById('creative-btn');
        this.survivalBtn = document.getElementById('survival-btn');
        this.modeDisplay = document.getElementById('gamemode-display');
        this._updateModeUI();

        if (this.creativeBtn) {
            this.creativeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (!player.isCreative) {
                    player.toggleGameMode();
                    this._updateModeUI();
                    document.dispatchEvent(new CustomEvent('gamemode-changed', { detail: player.gameMode }));
                }
            });
        }
        if (this.survivalBtn) {
            this.survivalBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (player.isCreative) {
                    player.toggleGameMode();
                    this._updateModeUI();
                    document.dispatchEvent(new CustomEvent('gamemode-changed', { detail: player.gameMode }));
                }
            });
        }

        this.slots = document.querySelectorAll('.hotbar-slot');
        this._renderHotbar();

        // F3 toggle
        this._lastF3 = false;
        document.addEventListener('keydown', (e) => {
            if (e.code === 'F3' && !this._lastF3) {
                this._lastF3 = true;
                this.debugVisible = !this.debugVisible;
                this.debugEl.style.display = this.debugVisible ? 'block' : 'none';
            }
            // Q = Survival mode
            if (e.code === 'KeyQ' && player.isCreative) {
                player.toggleGameMode();
                this._updateModeUI();
                document.dispatchEvent(new CustomEvent('gamemode-changed', { detail: player.gameMode }));
            }
            // R = Creative mode
            if (e.code === 'KeyR' && !player.isCreative) {
                player.toggleGameMode();
                this._updateModeUI();
                document.dispatchEvent(new CustomEvent('gamemode-changed', { detail: player.gameMode }));
            }
        });
        document.addEventListener('keyup', (e) => {
            if (e.code === 'F3') this._lastF3 = false;
        });

        document.addEventListener('hotbar-changed', () => this._renderHotbar());

        this.frameCount = 0;
        this.fpsTimer = 0;
        this.currentFps = 0;
        this._lastHealth = player.maxHealth;
    }

    _updateModeUI() {
        const isCreative = this.player.isCreative;
        if (this.creativeBtn) {
            this.creativeBtn.classList.toggle('active', isCreative);
        }
        if (this.survivalBtn) {
            this.survivalBtn.classList.toggle('active', !isCreative);
        }
        if (this.modeDisplay) {
            this.modeDisplay.textContent = `Mode: ${this.player.gameMode}`;
        }
        // Show/hide health bar based on mode
        if (this.healthBar) {
            this.healthBar.style.display = isCreative ? 'none' : 'block';
        }
    }

    _renderHotbar() {
        this.slots.forEach((slot, i) => {
            slot.innerHTML = '';

            const id = this.player.hotbar[i];
            const def = id !== null && id !== undefined ? getItemDef(id) : null;

            if (def) {
                const img = createItemImage(id, 36);
                if (img) {
                    img.className = 'block-preview';
                    img.style.width = '36px';
                    img.style.height = '36px';
                    slot.appendChild(img);
                }

                const label = document.createElement('div');
                label.className = 'slot-label';
                label.textContent = def.name;
                slot.appendChild(label);
            }

            const num = document.createElement('div');
            num.className = 'slot-number';
            num.textContent = i + 1;
            slot.appendChild(num);
        });
    }

    update(dt, world, rendererInfo, gameScene, entityManager) {
        // FPS counter
        this.frameCount++;
        this.fpsTimer += dt;
        if (this.fpsTimer >= 0.5) {
            this.currentFps = Math.round(this.frameCount / this.fpsTimer);
            this.frameCount = 0;
            this.fpsTimer = 0;
        }

        // Hotbar selection
        this.slots.forEach((slot, i) => {
            slot.classList.toggle('selected', i === this.player.selectedSlot);
        });

        // Health bar (survival only)
        if (!this.player.isCreative) {
            const hp = this.player.health;
            const maxHp = this.player.maxHealth;
            const hpPct = (hp / maxHp) * 100;
            if (this.healthFill) {
                this.healthFill.style.width = hpPct + '%';
                if (hpPct > 50) {
                    this.healthFill.style.background = `linear-gradient(90deg, #44cc44, #66dd66)`;
                } else if (hpPct > 25) {
                    this.healthFill.style.background = `linear-gradient(90deg, #ccaa22, #ddcc44)`;
                } else {
                    this.healthFill.style.background = `linear-gradient(90deg, #cc2222, #dd4444)`;
                }
            }
            if (this.healthText) {
                this.healthText.textContent = `${Math.ceil(hp)} / ${maxHp}`;
            }

            // Hurt overlay flash
            if (this.hurtOverlay) {
                if (hp < this._lastHealth) {
                    this.hurtOverlay.style.opacity = '0.4';
                }
                const cur = parseFloat(this.hurtOverlay.style.opacity) || 0;
                if (cur > 0) {
                    this.hurtOverlay.style.opacity = Math.max(0, cur - dt * 2).toString();
                }
                this._lastHealth = hp;
            }
        }

        // Debug info
        if (this.debugVisible) {
            const pos = this.player.position;
            const { cx, cz } = worldToChunk(Math.floor(pos.x), Math.floor(pos.z));
            this.fpsEl.textContent = `FPS: ${this.currentFps}`;
            this.posEl.textContent = `XYZ: ${pos.x.toFixed(1)} / ${pos.y.toFixed(1)} / ${pos.z.toFixed(1)}`;
            this.chunkEl.textContent = `Chunk: ${cx}, ${cz}`;
            this.chunksLoadedEl.textContent = `Chunks loaded: ${world.chunkCount}`;
            this.trianglesEl.textContent = `Triangles: ${rendererInfo.render.triangles}`;
            if (gameScene) {
                this.timeEl.textContent = `Time: ${gameScene.timeString}`;
                this.weatherEl.textContent = `Weather: ${gameScene.weatherString}`;
            }
            if (entityManager) {
                this.animalsEl.textContent = `Animals: ${entityManager.count}`;
                this.mobsEl.textContent = `Mobs: ${entityManager.mobCount}`;
                this.villagersEl.textContent = `Villagers: ${entityManager.villagerCount}`;
            }
            // Biome
            if (this.biomeEl && this.world && this.world.terrainGen) {
                const biome = this.world.terrainGen.getBiome(Math.floor(pos.x), Math.floor(pos.z));
                this.biomeEl.textContent = `Biome: ${biome}`;
            }
        }
    }
}
