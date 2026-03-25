import * as THREE from 'three';
import { AnimalDefs } from './AnimalDefs.js';
import { BlockDefs } from '../world/BlockTypes.js';

// AI states
const STATE_IDLE = 0;
const STATE_WALK = 1;
const STATE_LOOK = 2;

// Reusable geometry cache to avoid creating thousands of identical geometries
const _geoCache = new Map();
function getCachedGeo(w, h, d) {
    const key = `${w},${h},${d}`;
    if (!_geoCache.has(key)) {
        _geoCache.set(key, new THREE.BoxGeometry(w, h, d));
    }
    return _geoCache.get(key);
}

export class Animal {
    constructor(type, x, y, z) {
        this.type = type;
        this.def = AnimalDefs[type];

        this.position = new THREE.Vector3(x, y, z);
        this.velocity = new THREE.Vector3(0, 0, 0);
        this.yaw = Math.random() * Math.PI * 2;
        this.dead = false;

        // Health
        this.health = this.def.health || 8;
        this.hurtFlash = 0;

        // AI
        this.state = STATE_IDLE;
        this.stateTimer = 1 + Math.random() * 3;
        this.targetYaw = this.yaw;
        this.fleeTimer = 0;

        // Animation
        this.walkCycle = 0;
        this.legParts = [];
        this.allMeshes = [];

        // Build 3D model
        this.group = new THREE.Group();
        this._buildModel();
        this._syncPosition();
    }

    _buildModel() {
        const parts = this.def.parts;
        for (const part of parts) {
            const geo = getCachedGeo(part.size[0], part.size[1], part.size[2]);
            const isEye = part.name.startsWith('eye') || part.name.startsWith('pupil');
            const mat = new THREE.MeshLambertMaterial({
                color: part.color,
                emissive: isEye ? part.color : 0x000000,
                emissiveIntensity: isEye ? 0.3 : 0,
            });
            const mesh = new THREE.Mesh(geo, mat);
            mesh.position.set(part.offset[0], part.offset[1], part.offset[2]);
            mesh.castShadow = false;
            mesh.name = part.name;
            mesh.userData.baseColor = part.color;
            this.group.add(mesh);
            this.allMeshes.push(mesh);

            // Track legs for walk animation
            if (part.name.startsWith('leg_') || part.name.startsWith('wing_')) {
                this.legParts.push({ mesh, baseY: part.offset[1], name: part.name });
            }
        }
    }

    update(dt, world) {
        if (this.dead) return;
        this._updateAI(dt, world);
        this._applyPhysics(dt, world);
        this._animate(dt);
        this._updateHurtFlash(dt);
        this._syncPosition();
    }

    takeDamage(amount) {
        this.health -= amount;
        this.hurtFlash = 0.3;
        // Flee when hit
        this.fleeTimer = 3;
        this.state = STATE_WALK;
        this.targetYaw = this.yaw + Math.PI + (Math.random() - 0.5) * 1;
        this.stateTimer = 3;
        if (this.health <= 0) {
            this.dead = true;
        }
    }

    _updateHurtFlash(dt) {
        if (this.hurtFlash > 0) {
            this.hurtFlash -= dt;
            const flash = this.hurtFlash > 0;
            for (const mesh of this.allMeshes) {
                if (flash) {
                    mesh.material.color.setHex(0xff4444);
                } else {
                    mesh.material.color.setHex(mesh.userData.baseColor);
                }
            }
        }
    }

    _updateAI(dt, world) {
        this.stateTimer -= dt;

        if (this.stateTimer <= 0) {
            // Pick new state
            const r = Math.random();
            if (r < 0.4) {
                this.state = STATE_IDLE;
                this.stateTimer = 2 + Math.random() * 4;
            } else if (r < 0.85) {
                this.state = STATE_WALK;
                this.stateTimer = 2 + Math.random() * 5;
                this.targetYaw = Math.random() * Math.PI * 2;
            } else {
                this.state = STATE_LOOK;
                this.stateTimer = 1 + Math.random() * 2;
                this.targetYaw = this.yaw + (Math.random() - 0.5) * Math.PI;
            }
        }

        // Smoothly rotate toward target yaw
        let dyaw = this.targetYaw - this.yaw;
        while (dyaw > Math.PI) dyaw -= Math.PI * 2;
        while (dyaw < -Math.PI) dyaw += Math.PI * 2;
        this.yaw += dyaw * Math.min(1, dt * 3);

        // Flee timer
        if (this.fleeTimer > 0) this.fleeTimer -= dt;

        if (this.state === STATE_WALK) {
            const speed = this.fleeTimer > 0 ? this.def.speed * 2 : this.def.speed;
            this.velocity.x = Math.sin(this.yaw) * speed;
            this.velocity.z = Math.cos(this.yaw) * speed;

            if (this.def.aquatic) {
                // Aquatic: check for leaving water — turn back if no water ahead
                const aheadX = this.position.x + Math.sin(this.yaw) * 2;
                const aheadZ = this.position.z + Math.cos(this.yaw) * 2;
                const waterAhead = this._findWaterSurface(world, aheadX, aheadZ);
                if (waterAhead <= 0) {
                    // No water ahead — turn around
                    this.targetYaw = this.yaw + Math.PI + (Math.random() - 0.5) * 1;
                    this.stateTimer = 0.5;
                }
            } else {
                // Land: check for cliff / wall ahead
                const aheadX = this.position.x + Math.sin(this.yaw) * 1.2;
                const aheadZ = this.position.z + Math.cos(this.yaw) * 1.2;
                const groundAhead = this._getGroundHeight(world, aheadX, aheadZ);
                const groundHere = this._getGroundHeight(world, this.position.x, this.position.z);

                if (groundAhead < groundHere - 2 || groundAhead > groundHere + 1) {
                    this.targetYaw = this.yaw + Math.PI + (Math.random() - 0.5) * 1;
                    this.stateTimer = 0.5;
                }
            }
        } else {
            this.velocity.x = 0;
            this.velocity.z = 0;
        }
    }

    _applyPhysics(dt, world) {
        const isFlying = this.def.flying;
        const isAquatic = this.def.aquatic;

        if (isFlying) {
            const groundY = this._getGroundHeight(world, this.position.x, this.position.z);
            const targetY = groundY + (this.def.flyHeight || 2.5);
            this.position.y += (targetY - this.position.y) * dt * 2;
            this.position.y += Math.sin(performance.now() * 0.003) * 0.005;
        } else if (isAquatic) {
            // Aquatic: stay submerged in water, swim freely
            const swimDepth = this.def.swimDepth || 3;
            const waterSurface = this._findWaterSurface(world, this.position.x, this.position.z);

            if (waterSurface > 0) {
                // Swim at target depth below water surface
                const targetY = waterSurface - swimDepth + Math.sin(performance.now() * 0.001 + this.position.x) * 0.5;
                const groundY = this._getGroundHeight(world, this.position.x, this.position.z);

                // Don't go below ground
                const clampedTarget = Math.max(groundY + 0.5, targetY);
                this.position.y += (clampedTarget - this.position.y) * dt * 2;

                // Gentle undulation
                this.position.y += Math.sin(performance.now() * 0.002 + this.position.z * 0.5) * 0.02;
            } else {
                // No water — fall with gravity and try to find water
                this.velocity.y -= 15 * dt;
                if (this.velocity.y < -20) this.velocity.y = -20;
                this.position.y += this.velocity.y * dt;
                const groundY = this._getGroundHeight(world, this.position.x, this.position.z);
                if (this.position.y <= groundY) {
                    this.position.y = groundY;
                    this.velocity.y = 0;
                }
            }
        } else {
            // Gravity
            this.velocity.y -= 15 * dt;
            if (this.velocity.y < -20) this.velocity.y = -20;
        }

        // Move
        this.position.x += this.velocity.x * dt;
        this.position.z += this.velocity.z * dt;

        if (!isFlying && !isAquatic) {
            this.position.y += this.velocity.y * dt;

            // Ground collision
            const groundY = this._getGroundHeight(world, this.position.x, this.position.z);
            if (this.position.y <= groundY) {
                this.position.y = groundY;
                this.velocity.y = 0;
            }
        }
    }

    // Find the Y level of the water surface above a position
    _findWaterSurface(world, wx, wz) {
        const bx = Math.floor(wx);
        const bz = Math.floor(wz);
        const startY = Math.floor(this.position.y) + 10;
        let highestWater = -1;
        for (let y = startY; y >= 0; y--) {
            const block = world.getBlock(bx, y, bz);
            if (block === 7) { // BlockType.WATER = 7
                if (highestWater < 0) highestWater = y + 1;
            } else if (highestWater > 0) {
                break; // found top of water column
            }
        }
        return highestWater;
    }

    _getGroundHeight(world, wx, wz) {
        const bx = Math.floor(wx);
        const bz = Math.floor(wz);
        // Scan down from a reasonable height
        const startY = Math.floor(this.position.y) + 5;
        for (let y = startY; y >= 0; y--) {
            const block = world.getBlock(bx, y, bz);
            const def = BlockDefs[block];
            if (def && def.solid) {
                return y + 1;
            }
        }
        return 0;
    }

    _animate(dt) {
        this._animTime = (this._animTime || 0) + dt;
        const t = this._animTime;

        // Walk cycle
        if (this.state === STATE_WALK) {
            const speedMul = this.fleeTimer > 0 ? 14 : 8;
            this.walkCycle += dt * speedMul;
        } else {
            this.walkCycle *= 0.9;
        }

        const swing = Math.sin(this.walkCycle) * 0.35;

        // Leg animation
        for (const leg of this.legParts) {
            const isBack = leg.name.includes('_b');
            const isRight = leg.name.includes('_r');
            const isWing = leg.name.includes('wing');
            let phase = isBack ? -swing : swing;
            if (isRight) phase = -phase;

            if (isWing) {
                leg.mesh.rotation.z = phase * 1.5;
            } else {
                leg.mesh.rotation.x = phase;
            }
        }

        // Head look — gentle random look around when idle
        for (const mesh of this.allMeshes) {
            if (mesh.name === 'head') {
                const idleLook = this.state === STATE_LOOK ? 0.3 : 0.1;
                mesh.rotation.y = Math.sin(t * 0.8) * idleLook;
                mesh.rotation.x = Math.sin(t * 0.5) * 0.05;
                // Peck animation for chickens
                if (this.type === 'chicken' && this.state === STATE_IDLE) {
                    mesh.rotation.x = Math.abs(Math.sin(t * 3)) * 0.4;
                }
            }

            // Tail wag
            if (mesh.name === 'tail' || mesh.name === 'tail_tip') {
                const wagSpeed = this.state === STATE_WALK ? 6 : 2;
                const wagAmount = this.state === STATE_WALK ? 0.4 : 0.15;
                mesh.rotation.y = Math.sin(t * wagSpeed) * wagAmount;
            }

            // Ear twitch
            if (mesh.name.startsWith('ear_')) {
                mesh.rotation.z = Math.sin(t * 1.5 + (mesh.name.includes('_r') ? 1 : 0)) * 0.08;
            }

            // Body breathing — subtle scale pulse
            if (mesh.name === 'body') {
                const breathe = 1 + Math.sin(t * 2) * 0.01;
                mesh.scale.set(breathe, 1, breathe);
            }
        }

        // Bee: wing buzz speed
        if (this.def.flying) {
            for (const leg of this.legParts) {
                if (leg.name.includes('wing')) {
                    leg.mesh.rotation.z = Math.sin(t * 40) * 0.6;
                }
            }
        }

        // Aquatic swimming animations
        if (this.def.aquatic) {
            const swimSpeed = this.state === STATE_WALK ? 6 : 2;
            const swimAmount = this.state === STATE_WALK ? 0.3 : 0.1;

            for (const mesh of this.allMeshes) {
                // Tail swish — main propulsion animation
                if (mesh.name === 'tail' || mesh.name === 'tail_low') {
                    mesh.rotation.y = Math.sin(t * swimSpeed) * swimAmount * 1.5;
                }
                // Fin movement — pectoral fins angle with swimming
                if (mesh.name === 'fin_l') {
                    mesh.rotation.z = -0.2 + Math.sin(t * swimSpeed * 0.5) * 0.15;
                }
                if (mesh.name === 'fin_r') {
                    mesh.rotation.z = 0.2 - Math.sin(t * swimSpeed * 0.5) * 0.15;
                }
                // Dorsal fin slight sway
                if (mesh.name === 'fin_top') {
                    mesh.rotation.x = Math.sin(t * 1.5) * 0.03;
                }
            }

            // Body undulation — subtle S-curve while swimming
            if (this.state === STATE_WALK) {
                this.group.rotation.z = Math.sin(t * swimSpeed) * 0.05;
            } else {
                this.group.rotation.z *= 0.95;
            }
        }
    }

    _syncPosition() {
        this.group.position.copy(this.position);
        this.group.rotation.y = this.yaw;
        // Slight body tilt when moving
        if (this.state === STATE_WALK) {
            this.group.rotation.x = 0.05;
        } else {
            this.group.rotation.x *= 0.9;
        }
    }

    dispose() {
        // Dispose materials (geometries are shared/cached)
        this.group.traverse((child) => {
            if (child.isMesh && child.material) {
                child.material.dispose();
            }
        });
    }
}
