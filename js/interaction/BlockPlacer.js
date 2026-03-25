import * as THREE from 'three';
import { BlockType, BlockDefs, BLOCK_DROPS, getWeaponDamage } from '../world/BlockTypes.js';

const MAX_REACH = 8;
const FIST_DAMAGE = 1;   // bare hand damage
const ATTACK_REACH = 4;  // entity attack reach

export class BlockPlacer {
    constructor(world, player, camera, scene) {
        this.world = world;
        this.player = player;
        this.camera = camera;
        this.scene = scene;
        this.cooldown = 0;
        this.inventory = null;     // set from main.js
        this.entityManager = null; // set from main.js
        this.gameScene = null;     // set from main.js
        this.chestUI = null;       // set from main.js
        this.soundManager = null;  // set from main.js

        // Sleep state
        this.isSleeping = false;
        this.sleepTimer = 0;
        this.sleepDuration = 10; // seconds
        this._sleepOverlay = document.getElementById('sleep-overlay');

        // Highlight wireframe
        const geo = new THREE.BoxGeometry(1.005, 1.005, 1.005);
        const edges = new THREE.EdgesGeometry(geo);
        this.highlight = new THREE.LineSegments(
            edges,
            new THREE.LineBasicMaterial({ color: 0x000000, linewidth: 2 })
        );
        this.highlight.visible = false;
        scene.add(this.highlight);
    }

    update(dt, inputManager) {
        // Handle sleeping
        if (this.isSleeping) {
            this._updateSleep(dt);
            inputManager.consumeClick('left');
            inputManager.consumeClick('right');
            return;
        }

        this.cooldown -= dt;

        const hit = this._raycast();

        if (hit) {
            this.highlight.visible = true;
            this.highlight.position.set(
                hit.blockX + 0.5,
                hit.blockY + 0.5,
                hit.blockZ + 0.5
            );

            if (this.cooldown <= 0) {
                // Left click — try attack entity first, then break block
                if (inputManager.consumeClick('left')) {
                    const attacked = this._tryAttackEntity();
                    if (!attacked) {
                        this._breakBlock(hit);
                    }
                    this.cooldown = 0.25;
                }

                // Right click — interact with bed/chest OR place block
                if (inputManager.consumeClick('right')) {
                    const clickedBlock = this.world.getBlock(hit.blockX, hit.blockY, hit.blockZ);
                    if (clickedBlock === BlockType.BED) {
                        this._tryBedSleep();
                    } else if (clickedBlock === BlockType.CHEST && this.chestUI) {
                        this.chestUI.open(hit.blockX, hit.blockY, hit.blockZ);
                    } else if (this.player.selectedBlock !== null) {
                        const placeX = hit.blockX + hit.normalX;
                        const placeY = hit.blockY + hit.normalY;
                        const placeZ = hit.blockZ + hit.normalZ;

                        const aabb = this.player.getAABB();
                        if (!(placeX + 1 > aabb.minX && placeX < aabb.maxX &&
                              placeY + 1 > aabb.minY && placeY < aabb.maxY &&
                              placeZ + 1 > aabb.minZ && placeZ < aabb.maxZ)) {
                            this.world.setBlock(placeX, placeY, placeZ, this.player.selectedBlock);
                            if (this.soundManager) this.soundManager.playPlace();
                            this.cooldown = 0.25;
                        }
                    }
                }
            }
        } else {
            this.highlight.visible = false;

            // Even without block hit, try attacking entity on left-click
            if (this.cooldown <= 0 && inputManager.consumeClick('left')) {
                this._tryAttackEntity();
                this.cooldown = 0.25;
            }

            inputManager.consumeClick('right');
        }
    }

    _tryBedSleep() {
        if (!this.gameScene) return;

        // Check if it's night (timeOfDay < 0.2 or > 0.75)
        const t = this.gameScene.timeOfDay;
        const isNight = t < 0.2 || t > 0.75;

        if (!isNight) {
            // Show a message — can only sleep at night
            this._showSleepMessage('You can only sleep at night');
            return;
        }

        // Start sleeping
        this.isSleeping = true;
        this.sleepTimer = this.sleepDuration;

        if (this._sleepOverlay) {
            this._sleepOverlay.classList.add('active');
            // Fade to black after a short delay
            requestAnimationFrame(() => {
                this._sleepOverlay.style.opacity = '1';
            });
        }
    }

    _updateSleep(dt) {
        this.sleepTimer -= dt;

        // Fade in text after 1.5s
        const textEl = document.getElementById('sleep-text');
        if (textEl && this.sleepTimer < this.sleepDuration - 1.5) {
            textEl.style.opacity = '1';
        }

        // At 3 seconds remaining, start fading out
        if (this.sleepTimer <= 3 && this._sleepOverlay) {
            this._sleepOverlay.style.opacity = Math.max(0, this.sleepTimer / 3).toString();
            if (textEl) textEl.style.opacity = Math.max(0, this.sleepTimer / 3).toString();
        }

        // Done sleeping
        if (this.sleepTimer <= 0) {
            this.isSleeping = false;

            // Set time to morning (0.3 = morning)
            if (this.gameScene) {
                this.gameScene.timeOfDay = 0.3;
            }

            // Hide overlay
            if (this._sleepOverlay) {
                this._sleepOverlay.style.opacity = '0';
                this._sleepOverlay.classList.remove('active');
            }

            // Heal player a bit when sleeping
            if (this.player.health < this.player.maxHealth) {
                this.player.health = Math.min(this.player.maxHealth, this.player.health + 5);
            }
        }
    }

    _showSleepMessage(msg) {
        const textEl = document.getElementById('sleep-text');
        if (!textEl || !this._sleepOverlay) return;

        textEl.textContent = msg;
        this._sleepOverlay.classList.add('active');
        this._sleepOverlay.style.opacity = '0.7';
        textEl.style.opacity = '1';

        setTimeout(() => {
            this._sleepOverlay.style.opacity = '0';
            textEl.style.opacity = '0';
            setTimeout(() => {
                this._sleepOverlay.classList.remove('active');
                textEl.textContent = 'Sleeping...';
            }, 1500);
        }, 2000);
    }

    _breakBlock(hit) {
        const blockId = this.world.getBlock(hit.blockX, hit.blockY, hit.blockZ);
        if (blockId === BlockType.BEDROCK) return;

        this.world.setBlock(hit.blockX, hit.blockY, hit.blockZ, BlockType.AIR);
        if (this.soundManager) this.soundManager.playBreak();

        // In survival mode, add dropped items to inventory
        if (!this.player.isCreative && this.inventory) {
            const drops = BLOCK_DROPS[blockId];
            if (drops) {
                for (const drop of drops) {
                    // Check chance
                    if (drop.chance !== undefined && Math.random() > drop.chance) continue;
                    this.inventory.addToInventory(drop.id, drop.count);
                }
            } else {
                // Default: drop the block itself
                this.inventory.addToInventory(blockId, 1);
            }
        }
    }

    _tryAttackEntity() {
        if (!this.entityManager) return false;

        const origin = this.camera.camera.position;
        const dir = new THREE.Vector3();
        this.camera.camera.getWorldDirection(dir);

        let closestDist = ATTACK_REACH;
        let closestEntity = null;
        let isAnimal = false;

        // Check mobs
        for (const mob of this.entityManager.mobs) {
            if (mob.dead) continue;
            const dist = this._entityRayHit(origin, dir, mob.position, mob.def.bodyHeight || 1.8);
            if (dist !== null && dist < closestDist) {
                closestDist = dist;
                closestEntity = mob;
                isAnimal = false;
            }
        }

        // Check animals
        for (const animal of this.entityManager.animals) {
            if (animal.dead) continue;
            const dist = this._entityRayHit(origin, dir, animal.position, animal.def.bodyHeight || 0.8);
            if (dist !== null && dist < closestDist) {
                closestDist = dist;
                closestEntity = animal;
                isAnimal = true;
            }
        }

        // Check mansion mobs
        for (const mob of this.entityManager.mansionMobs) {
            if (mob.dead) continue;
            const dist = this._entityRayHit(origin, dir, mob.position, mob.def.bodyHeight || 1.8);
            if (dist !== null && dist < closestDist) {
                closestDist = dist;
                closestEntity = mob;
                isAnimal = false;
            }
        }

        // Check aquatic animals
        for (const animal of this.entityManager.aquatic) {
            if (animal.dead) continue;
            const dist = this._entityRayHit(origin, dir, animal.position, animal.def.bodyHeight || 0.8);
            if (dist !== null && dist < closestDist) {
                closestDist = dist;
                closestEntity = animal;
                isAnimal = true;
            }
        }

        // Check villagers
        for (const villager of this.entityManager.villagers) {
            if (villager.dead) continue;
            const dist = this._entityRayHit(origin, dir, villager.position, villager.def.bodyHeight || 1.8);
            if (dist !== null && dist < closestDist) {
                closestDist = dist;
                closestEntity = villager;
                isAnimal = true;
            }
        }

        if (closestEntity) {
            // Calculate damage: weapon damage or fist
            const heldItem = this.player.selectedItem;
            const weaponDmg = getWeaponDamage(heldItem);
            const damage = weaponDmg > 0 ? weaponDmg : FIST_DAMAGE;
            closestEntity.takeDamage(damage);
            if (this.soundManager) this.soundManager.playHit();

            // If entity died, collect drops
            if (closestEntity.dead && !this.player.isCreative && this.inventory) {
                this._collectDrops(closestEntity.def.drops);
            }
            return true;
        }

        return false;
    }

    // Simple sphere-ray intersection for entity targeting
    _entityRayHit(origin, dir, entityPos, height) {
        // Treat entity as a cylinder approximated by a sphere centered at half-height
        const center = new THREE.Vector3(entityPos.x, entityPos.y + height * 0.5, entityPos.z);
        const radius = Math.max(0.4, height * 0.35);

        const oc = new THREE.Vector3().subVectors(origin, center);
        const b = oc.dot(dir);
        const c = oc.dot(oc) - radius * radius;
        const discriminant = b * b - c;

        if (discriminant < 0) return null;
        const t = -b - Math.sqrt(discriminant);
        if (t < 0 || t > ATTACK_REACH) return null;
        return t;
    }

    _collectDrops(drops) {
        if (!drops || !this.inventory) return;
        for (const drop of drops) {
            if (drop.chance !== undefined && Math.random() > drop.chance) continue;
            this.inventory.addToInventory(drop.id, drop.count);
        }
    }

    // DDA voxel traversal (Amanatides-Woo algorithm)
    _raycast() {
        const origin = this.camera.camera.position;
        const dir = new THREE.Vector3();
        this.camera.camera.getWorldDirection(dir);

        let x = Math.floor(origin.x);
        let y = Math.floor(origin.y);
        let z = Math.floor(origin.z);

        const stepX = dir.x >= 0 ? 1 : -1;
        const stepY = dir.y >= 0 ? 1 : -1;
        const stepZ = dir.z >= 0 ? 1 : -1;

        const tDeltaX = dir.x !== 0 ? Math.abs(1 / dir.x) : Infinity;
        const tDeltaY = dir.y !== 0 ? Math.abs(1 / dir.y) : Infinity;
        const tDeltaZ = dir.z !== 0 ? Math.abs(1 / dir.z) : Infinity;

        let tMaxX = dir.x !== 0
            ? ((dir.x > 0 ? (x + 1 - origin.x) : (origin.x - x)) * tDeltaX)
            : Infinity;
        let tMaxY = dir.y !== 0
            ? ((dir.y > 0 ? (y + 1 - origin.y) : (origin.y - y)) * tDeltaY)
            : Infinity;
        let tMaxZ = dir.z !== 0
            ? ((dir.z > 0 ? (z + 1 - origin.z) : (origin.z - z)) * tDeltaZ)
            : Infinity;

        let normalX = 0, normalY = 0, normalZ = 0;

        for (let i = 0; i < MAX_REACH * 3; i++) {
            const blockId = this.world.getBlock(x, y, z);
            const def = BlockDefs[blockId];

            if (def && def.solid) {
                return { blockX: x, blockY: y, blockZ: z, normalX, normalY, normalZ };
            }

            if (tMaxX < tMaxY) {
                if (tMaxX < tMaxZ) {
                    if (tMaxX > MAX_REACH) break;
                    x += stepX;
                    tMaxX += tDeltaX;
                    normalX = -stepX; normalY = 0; normalZ = 0;
                } else {
                    if (tMaxZ > MAX_REACH) break;
                    z += stepZ;
                    tMaxZ += tDeltaZ;
                    normalX = 0; normalY = 0; normalZ = -stepZ;
                }
            } else {
                if (tMaxY < tMaxZ) {
                    if (tMaxY > MAX_REACH) break;
                    y += stepY;
                    tMaxY += tDeltaY;
                    normalX = 0; normalY = -stepY; normalZ = 0;
                } else {
                    if (tMaxZ > MAX_REACH) break;
                    z += stepZ;
                    tMaxZ += tDeltaZ;
                    normalX = 0; normalY = 0; normalZ = -stepZ;
                }
            }
        }

        return null;
    }
}
