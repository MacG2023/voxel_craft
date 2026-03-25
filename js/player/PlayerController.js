import * as THREE from 'three';
import { BlockType, BlockDefs } from '../world/BlockTypes.js';

const WALK_SPEED = 4.3;
const SPRINT_SPEED = 5.6;
const SWIM_SPEED = 2.2;
const JUMP_VELOCITY = 8;
const GRAVITY = 20;
const WATER_GRAVITY = 4;
const TERMINAL_VELOCITY = -40;
const WATER_TERMINAL = -5;
const SWIM_UP_SPEED = 4;
const FOOTSTEP_INTERVAL = 0.4;

const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();

export class PlayerController {
    constructor(player, camera, inputManager, world) {
        this.player = player;
        this.camera = camera;
        this.input = inputManager;
        this.world = world;
        this.soundManager = null; // set from main.js

        // Water state
        this.inWater = false;
        this.wasInWater = false;
        this.headUnderwater = false;

        // Footstep timer
        this._stepTimer = 0;
        this._isMoving = false;

        // Camera bob
        this._bobTime = 0;
        this._bobAmount = 0;
    }

    update(dt) {
        if (!this.camera.isLocked) return;

        this._checkWater();
        this._handleMovement(dt);
        this._applyGravity(dt);
        this._resolveCollisions(dt);
        this._updateCameraBob(dt);
        this._syncCamera();
        this._handleHotbar();
        this._handleFootsteps(dt);
    }

    _checkWater() {
        // Check if player feet/body is in water
        const feetBlock = this.world.getBlock(
            Math.floor(this.player.position.x),
            Math.floor(this.player.position.y + 0.3),
            Math.floor(this.player.position.z)
        );
        const headBlock = this.world.getBlock(
            Math.floor(this.player.position.x),
            Math.floor(this.player.position.y + this.player.eyeHeight),
            Math.floor(this.player.position.z)
        );

        this.wasInWater = this.inWater;
        this.inWater = feetBlock === BlockType.WATER;
        this.headUnderwater = headBlock === BlockType.WATER;

        // Splash sound on water enter
        if (this.inWater && !this.wasInWater && this.soundManager) {
            this.soundManager.playSplash();
        }
    }

    _handleMovement(dt) {
        const inWater = this.inWater;
        const baseSpeed = inWater ? SWIM_SPEED :
            (this.input.isKeyDown('ShiftLeft') ? SPRINT_SPEED : WALK_SPEED);

        this.camera.camera.getWorldDirection(_forward);
        _forward.y = 0;
        _forward.normalize();
        _right.crossVectors(_forward, new THREE.Vector3(0, 1, 0)).normalize();

        let moveX = 0, moveZ = 0;
        if (this.input.isKeyDown('KeyW')) { moveX += _forward.x; moveZ += _forward.z; }
        if (this.input.isKeyDown('KeyS')) { moveX -= _forward.x; moveZ -= _forward.z; }
        if (this.input.isKeyDown('KeyA')) { moveX -= _right.x; moveZ -= _right.z; }
        if (this.input.isKeyDown('KeyD')) { moveX += _right.x; moveZ += _right.z; }

        const len = Math.sqrt(moveX * moveX + moveZ * moveZ);
        this._isMoving = len > 0;
        if (len > 0) {
            moveX = (moveX / len) * baseSpeed;
            moveZ = (moveZ / len) * baseSpeed;
        }

        // In water: apply drag
        if (inWater) {
            this.player.velocity.x = moveX * 0.8 + this.player.velocity.x * 0.2;
            this.player.velocity.z = moveZ * 0.8 + this.player.velocity.z * 0.2;
        } else {
            this.player.velocity.x = moveX;
            this.player.velocity.z = moveZ;
        }

        // Jump / swim up
        if (this.input.isKeyDown('Space')) {
            if (inWater) {
                this.player.velocity.y = SWIM_UP_SPEED;
            } else if (this.player.onGround) {
                this.player.velocity.y = JUMP_VELOCITY;
                this.player.onGround = false;
            }
        }
    }

    _applyGravity(dt) {
        if (this.inWater) {
            // Water: reduced gravity, buoyancy
            this.player.velocity.y -= WATER_GRAVITY * dt;
            if (this.player.velocity.y < WATER_TERMINAL) {
                this.player.velocity.y = WATER_TERMINAL;
            }
            // Water drag on Y
            this.player.velocity.y *= 0.95;
        } else {
            this.player.velocity.y -= GRAVITY * dt;
            if (this.player.velocity.y < TERMINAL_VELOCITY) {
                this.player.velocity.y = TERMINAL_VELOCITY;
            }
        }
    }

    _resolveCollisions(dt) {
        const player = this.player;
        const vel = player.velocity;

        player.position.y += vel.y * dt;
        if (this._checkAndResolveAxis('y', dt)) {
            if (vel.y < 0) player.onGround = true;
            vel.y = 0;
        } else {
            player.onGround = false;
        }

        player.position.x += vel.x * dt;
        if (this._checkAndResolveAxis('x', dt)) {
            vel.x = 0;
        }

        player.position.z += vel.z * dt;
        if (this._checkAndResolveAxis('z', dt)) {
            vel.z = 0;
        }
    }

    _checkAndResolveAxis(axis, dt) {
        const player = this.player;
        const aabb = player.getAABB();
        const hw = player.width / 2;

        const minBX = Math.floor(aabb.minX - 0.01);
        const maxBX = Math.floor(aabb.maxX + 0.01);
        const minBY = Math.floor(aabb.minY - 0.01);
        const maxBY = Math.floor(aabb.maxY + 0.01);
        const minBZ = Math.floor(aabb.minZ - 0.01);
        const maxBZ = Math.floor(aabb.maxZ + 0.01);

        let collided = false;

        for (let bx = minBX; bx <= maxBX; bx++) {
            for (let by = minBY; by <= maxBY; by++) {
                for (let bz = minBZ; bz <= maxBZ; bz++) {
                    const blockId = this.world.getBlock(bx, by, bz);
                    const def = BlockDefs[blockId];
                    if (!def || !def.solid) continue;

                    const bMinX = bx, bMaxX = bx + 1;
                    const bMinY = by, bMaxY = by + 1;
                    const bMinZ = bz, bMaxZ = bz + 1;

                    if (aabb.maxX > bMinX && aabb.minX < bMaxX &&
                        aabb.maxY > bMinY && aabb.minY < bMaxY &&
                        aabb.maxZ > bMinZ && aabb.minZ < bMaxZ) {

                        collided = true;

                        if (axis === 'y') {
                            if (player.velocity.y < 0) {
                                player.position.y = bMaxY;
                            } else {
                                player.position.y = bMinY - player.height;
                            }
                        } else if (axis === 'x') {
                            if (player.velocity.x > 0) {
                                player.position.x = bMinX - hw;
                            } else {
                                player.position.x = bMaxX + hw;
                            }
                        } else if (axis === 'z') {
                            if (player.velocity.z > 0) {
                                player.position.z = bMinZ - hw;
                            } else {
                                player.position.z = bMaxZ + hw;
                            }
                        }

                        return true;
                    }
                }
            }
        }

        return collided;
    }

    _updateCameraBob(dt) {
        if (this._isMoving && this.player.onGround && !this.inWater) {
            const speed = this.input.isKeyDown('ShiftLeft') ? 14 : 10;
            this._bobTime += dt * speed;
            this._bobAmount += (0.03 - this._bobAmount) * dt * 10;
        } else if (this.inWater) {
            // Gentle underwater sway
            this._bobTime += dt * 2;
            this._bobAmount += (0.02 - this._bobAmount) * dt * 5;
        } else {
            this._bobAmount *= 0.9;
        }
    }

    _syncCamera() {
        const eye = this.player.eyePosition;
        const bob = Math.sin(this._bobTime) * this._bobAmount;
        this.camera.camera.position.set(eye.x, eye.y + bob, eye.z);
    }

    _handleHotbar() {
        for (let i = 1; i <= 9; i++) {
            if (this.input.isKeyDown(`Digit${i}`)) {
                this.player.selectedSlot = i - 1;
            }
        }
        const scroll = this.input.consumeScroll();
        if (scroll !== 0) {
            this.player.selectedSlot = ((this.player.selectedSlot + scroll) % 9 + 9) % 9;
        }
    }

    _handleFootsteps(dt) {
        if (!this.soundManager) return;
        if (this._isMoving && this.player.onGround && !this.inWater) {
            this._stepTimer -= dt;
            if (this._stepTimer <= 0) {
                this._stepTimer = this.input.isKeyDown('ShiftLeft') ?
                    FOOTSTEP_INTERVAL * 0.7 : FOOTSTEP_INTERVAL;
                this.soundManager.playFootstep();
            }
        } else {
            this._stepTimer = 0;
        }
    }
}
