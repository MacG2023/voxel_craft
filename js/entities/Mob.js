import * as THREE from 'three';
import { MobDefs, MobType } from './MobDefs.js';
import { BlockDefs, BlockType } from '../world/BlockTypes.js';

// AI states
const STATE_IDLE = 0;
const STATE_WANDER = 1;
const STATE_CHASE = 2;
const STATE_ATTACK = 3;
const STATE_FUSE = 4; // creeper only

// Geometry cache
const _geoCache = new Map();
function getCachedGeo(w, h, d) {
    const key = `${w},${h},${d}`;
    if (!_geoCache.has(key)) {
        _geoCache.set(key, new THREE.BoxGeometry(w, h, d));
    }
    return _geoCache.get(key);
}

export class Mob {
    constructor(type, x, y, z) {
        this.type = type;
        this.def = MobDefs[type];
        this.hostile = true;
        this.dead = false;

        this.position = new THREE.Vector3(x, y, z);
        this.velocity = new THREE.Vector3(0, 0, 0);
        this.yaw = Math.random() * Math.PI * 2;

        // Stats
        this.health = this.def.health;
        this.attackTimer = 0;

        // AI
        this.state = STATE_IDLE;
        this.stateTimer = 1 + Math.random() * 3;
        this.targetYaw = this.yaw;

        // Creeper fuse
        this.fuseTimer = 0;
        this.isFusing = false;

        // Hurt flash
        this.hurtFlash = 0;

        // Animation
        this.walkCycle = 0;
        this.legParts = [];
        this.allMeshes = [];

        // Build model
        this.group = new THREE.Group();
        this._buildModel();
        this._syncPosition();
    }

    _buildModel() {
        for (const part of this.def.parts) {
            const geo = getCachedGeo(part.size[0], part.size[1], part.size[2]);
            const isEye = part.name.startsWith('eye') || part.name.startsWith('pupil');
            const isFang = part.name.startsWith('fang') || part.name.startsWith('stinger');
            const mat = new THREE.MeshLambertMaterial({
                color: part.color,
                emissive: isEye ? part.color : 0x000000,
                emissiveIntensity: isEye ? 0.8 : 0,
            });
            const mesh = new THREE.Mesh(geo, mat);
            mesh.position.set(part.offset[0], part.offset[1], part.offset[2]);
            mesh.name = part.name;
            mesh.userData.baseColor = part.color;
            this.group.add(mesh);
            this.allMeshes.push(mesh);

            if (part.name.startsWith('leg_')) {
                this.legParts.push({ mesh, name: part.name });
            }
        }
    }

    update(dt, world, playerPos) {
        if (this.dead) return;

        this._updateAI(dt, world, playerPos);
        this._applyPhysics(dt, world);
        this._animate(dt);
        this._updateHurtFlash(dt);
        this._syncPosition();
    }

    _updateAI(dt, world, playerPos) {
        const dx = playerPos.x - this.position.x;
        const dz = playerPos.z - this.position.z;
        const distSq = dx * dx + dz * dz;
        const dist = Math.sqrt(distSq);
        const aggroRange = this.def.aggroRange;

        // Creeper fuse logic
        if (this.type === MobType.CREEPER && this.isFusing) {
            this.fuseTimer -= dt;
            // Flash white faster as fuse runs out
            const flashRate = 4 + (1 - this.fuseTimer / this.def.fuseTime) * 12;
            const flash = Math.sin(this.fuseTimer * flashRate * Math.PI) > 0;
            this._setFlashColor(flash ? 0xffffff : null);

            // Swell slightly
            const swell = 1 + (1 - this.fuseTimer / this.def.fuseTime) * 0.3;
            this.group.scale.set(swell, swell, swell);

            if (this.fuseTimer <= 0) {
                this._explode(world);
                return;
            }

            // Cancel if player moved away
            if (dist > this.def.attackRange * 1.5) {
                this.isFusing = false;
                this.fuseTimer = 0;
                this.group.scale.set(1, 1, 1);
                this._setFlashColor(null);
                this.state = STATE_CHASE;
            }
            return;
        }

        // Check aggro
        if (dist < aggroRange) {
            // Face player
            this.targetYaw = Math.atan2(dx, dz);

            if (dist < this.def.attackRange) {
                // In attack range
                if (this.type === MobType.CREEPER) {
                    // Start fuse
                    this.state = STATE_FUSE;
                    this.isFusing = true;
                    this.fuseTimer = this.def.fuseTime;
                    this.velocity.x = 0;
                    this.velocity.z = 0;
                    return;
                } else {
                    this.state = STATE_ATTACK;
                    this.velocity.x = 0;
                    this.velocity.z = 0;
                }
            } else {
                // Chase
                this.state = STATE_CHASE;
                const speed = this.def.chaseSpeed;
                const angle = Math.atan2(dx, dz);
                this.velocity.x = Math.sin(angle) * speed;
                this.velocity.z = Math.cos(angle) * speed;
            }
        } else {
            // Passive wander
            this.stateTimer -= dt;
            if (this.stateTimer <= 0) {
                const r = Math.random();
                if (r < 0.45) {
                    this.state = STATE_IDLE;
                    this.stateTimer = 2 + Math.random() * 4;
                    this.velocity.x = 0;
                    this.velocity.z = 0;
                } else {
                    this.state = STATE_WANDER;
                    this.stateTimer = 2 + Math.random() * 4;
                    this.targetYaw = Math.random() * Math.PI * 2;
                }
            }

            if (this.state === STATE_WANDER) {
                const speed = this.def.speed;
                this.velocity.x = Math.sin(this.yaw) * speed;
                this.velocity.z = Math.cos(this.yaw) * speed;

                // Cliff/wall avoidance
                const aheadX = this.position.x + Math.sin(this.yaw) * 1.2;
                const aheadZ = this.position.z + Math.cos(this.yaw) * 1.2;
                const gAhead = this._getGroundHeight(world, aheadX, aheadZ);
                const gHere = this._getGroundHeight(world, this.position.x, this.position.z);
                if (gAhead < gHere - 2 || gAhead > gHere + 1) {
                    this.targetYaw = this.yaw + Math.PI + (Math.random() - 0.5);
                    this.stateTimer = 0.5;
                }
            }
        }

        // Smooth yaw rotation
        let dyaw = this.targetYaw - this.yaw;
        while (dyaw > Math.PI) dyaw -= Math.PI * 2;
        while (dyaw < -Math.PI) dyaw += Math.PI * 2;
        this.yaw += dyaw * Math.min(1, dt * 5);

        // Attack cooldown
        if (this.state === STATE_ATTACK) {
            this.attackTimer -= dt;
            if (this.attackTimer <= 0) {
                this.attackTimer = this.def.attackCooldown;
                // Return damage amount (handled by EntityManager)
                this._lastAttackHit = true;
            }
        }
    }

    _applyPhysics(dt, world) {
        if (this.def.flying) {
            // Flying mob (Vex) — hover and swoop toward target
            const groundY = this._getGroundHeight(world, this.position.x, this.position.z);
            const targetY = groundY + (this.def.flyHeight || 2.5);
            this.position.y += (targetY - this.position.y) * dt * 2;
            this.position.y += Math.sin(performance.now() * 0.003 + this.position.x) * 0.01;

            this.position.x += this.velocity.x * dt;
            this.position.z += this.velocity.z * dt;
            return;
        }

        // Gravity
        this.velocity.y -= 15 * dt;
        if (this.velocity.y < -20) this.velocity.y = -20;

        this.position.x += this.velocity.x * dt;
        this.position.z += this.velocity.z * dt;
        this.position.y += this.velocity.y * dt;

        // Ground collision
        const groundY = this._getGroundHeight(world, this.position.x, this.position.z);
        if (this.position.y <= groundY) {
            this.position.y = groundY;
            this.velocity.y = 0;

            // Jump over 1-block obstacles when chasing
            if (this.state === STATE_CHASE) {
                const aheadX = this.position.x + Math.sin(this.yaw) * 0.6;
                const aheadZ = this.position.z + Math.cos(this.yaw) * 0.6;
                const gAhead = this._getGroundHeight(world, aheadX, aheadZ);
                if (gAhead > groundY && gAhead <= groundY + 1.2) {
                    this.velocity.y = 7; // jump
                }
            }
        }
    }

    _getGroundHeight(world, wx, wz) {
        const bx = Math.floor(wx);
        const bz = Math.floor(wz);
        const startY = Math.floor(this.position.y) + 5;
        for (let y = startY; y >= 0; y--) {
            const block = world.getBlock(bx, y, bz);
            const def = BlockDefs[block];
            if (def && def.solid) return y + 1;
        }
        return 0;
    }

    _animate(dt) {
        this._animTime = (this._animTime || 0) + dt;
        const t = this._animTime;

        const isMoving = this.state === STATE_WANDER || this.state === STATE_CHASE;
        const isChasing = this.state === STATE_CHASE;
        const isAttacking = this.state === STATE_ATTACK;

        if (isMoving) {
            const speedMult = isChasing ? 14 : 8;
            this.walkCycle += dt * speedMult;
        } else {
            this.walkCycle *= 0.9;
        }

        const swing = Math.sin(this.walkCycle) * 0.45;

        for (const leg of this.legParts) {
            const isBack = leg.name.includes('_b');
            const isRight = leg.name.includes('_r');
            let phase = isBack ? -swing : swing;
            if (isRight) phase = -phase;

            if (this.type === MobType.SPIDER) {
                leg.mesh.rotation.z = phase * 0.6;
                leg.mesh.rotation.x = Math.abs(swing) * 0.35;
            } else {
                leg.mesh.rotation.x = phase;
            }
        }

        for (const mesh of this.allMeshes) {
            // Head tracking — look toward player when chasing
            if (mesh.name === 'head') {
                if (isChasing || isAttacking) {
                    mesh.rotation.x = 0.15; // look slightly down at player
                    mesh.rotation.y = Math.sin(t * 2) * 0.1;
                } else {
                    mesh.rotation.y = Math.sin(t * 0.6) * 0.12;
                    mesh.rotation.x = Math.sin(t * 0.4) * 0.04;
                }
            }

            // Body breathing
            if (mesh.name === 'body') {
                const breathe = 1 + Math.sin(t * 2.5) * 0.008;
                mesh.scale.set(breathe, 1, breathe);
            }

            // Zombie arms — reach forward when chasing, swing when attacking
            if (this.type === MobType.ZOMBIE && (mesh.name === 'arm_l' || mesh.name === 'arm_r')) {
                if (isAttacking) {
                    mesh.rotation.x = -1.5 + Math.sin(t * 10) * 0.3;
                } else {
                    mesh.rotation.x = -1.2 + Math.sin(this.walkCycle * 0.5) * 0.15;
                }
            }

            // Skeleton bow arm
            if (this.type === MobType.SKELETON && mesh.name === 'arm_r') {
                if (isChasing) {
                    mesh.rotation.x = -1.3 + Math.sin(t * 1.5) * 0.1;
                }
            }
        }

        // Creeper swell animation when fusing
        if (this.type === MobType.CREEPER && this.state === STATE_FUSE) {
            const swell = 1 + Math.sin(t * 15) * 0.08;
            this.group.scale.set(swell, swell, swell);
        } else if (this.type === MobType.CREEPER) {
            this.group.scale.set(1, 1, 1);
        }

        // Body tilt when moving
        if (isMoving) {
            this.group.rotation.x = isChasing ? 0.1 : 0.05;
        } else {
            this.group.rotation.x *= 0.9;
        }
    }

    _explode(world) {
        // Destroy blocks in a small radius
        const cx = Math.floor(this.position.x);
        const cy = Math.floor(this.position.y);
        const cz = Math.floor(this.position.z);
        const radius = 3;

        for (let dx = -radius; dx <= radius; dx++) {
            for (let dy = -radius; dy <= radius; dy++) {
                for (let dz = -radius; dz <= radius; dz++) {
                    if (dx*dx + dy*dy + dz*dz > radius*radius) continue;
                    const bx = cx + dx;
                    const by = cy + dy;
                    const bz = cz + dz;
                    const block = world.getBlock(bx, by, bz);
                    if (block !== BlockType.AIR && block !== BlockType.BEDROCK) {
                        // Random chance to not destroy (makes it look more natural)
                        if (Math.random() < 0.7) {
                            world.setBlock(bx, by, bz, BlockType.AIR);
                        }
                    }
                }
            }
        }

        this.dead = true;
    }

    takeDamage(amount) {
        this.health -= amount;
        this.hurtFlash = 0.3;
        if (this.health <= 0) {
            this.dead = true;
        }
    }

    consumeAttack() {
        if (this._lastAttackHit) {
            this._lastAttackHit = false;
            return this.def.damage;
        }
        return 0;
    }

    _updateHurtFlash(dt) {
        if (this.hurtFlash > 0) {
            this.hurtFlash -= dt;
            this._setFlashColor(this.hurtFlash > 0 ? 0xff4444 : null);
        }
    }

    _setFlashColor(color) {
        for (const mesh of this.allMeshes) {
            if (color !== null) {
                mesh.material.color.setHex(color);
            } else {
                mesh.material.color.setHex(mesh.userData.baseColor);
            }
        }
    }

    _syncPosition() {
        this.group.position.copy(this.position);
        this.group.rotation.y = this.yaw;
    }

    dispose() {
        this.group.traverse((child) => {
            if (child.isMesh && child.material) {
                child.material.dispose();
            }
        });
    }
}
