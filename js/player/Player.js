import * as THREE from 'three';
import { HOTBAR_BLOCKS, isPlaceable } from '../world/BlockTypes.js';

export const GameMode = {
    SURVIVAL: 'Survival',
    CREATIVE: 'Creative',
};

export class Player {
    constructor() {
        this.position = new THREE.Vector3(0, 80, 0);
        this.velocity = new THREE.Vector3(0, 0, 0);
        this.onGround = false;

        // Dimensions
        this.width = 0.6;
        this.height = 1.8;
        this.eyeHeight = 1.62;

        // Hotbar
        this.selectedSlot = 0;
        this.hotbar = [...HOTBAR_BLOCKS];

        // Health
        this.maxHealth = 20;
        this.health = 20;
        this.hurtTimer = 0;
        this.hurtCooldown = 0.5;

        // Game mode
        this.gameMode = GameMode.SURVIVAL;
    }

    takeDamage(amount) {
        if (this.gameMode === GameMode.CREATIVE) return; // no damage in creative
        if (this.hurtTimer > 0) return;
        this.health = Math.max(0, this.health - amount);
        this.hurtTimer = this.hurtCooldown;
    }

    updateTimers(dt) {
        if (this.hurtTimer > 0) this.hurtTimer -= dt;
    }

    get isDead() {
        if (this.gameMode === GameMode.CREATIVE) return false;
        return this.health <= 0;
    }

    respawn(x, y, z) {
        this.health = this.maxHealth;
        this.hurtTimer = 0;
        this.position.set(x, y, z);
        this.velocity.set(0, 0, 0);
    }

    toggleGameMode() {
        if (this.gameMode === GameMode.SURVIVAL) {
            this.gameMode = GameMode.CREATIVE;
            this.health = this.maxHealth; // full heal on switch
        } else {
            this.gameMode = GameMode.SURVIVAL;
        }
        return this.gameMode;
    }

    get isCreative() {
        return this.gameMode === GameMode.CREATIVE;
    }

    get eyePosition() {
        return new THREE.Vector3(
            this.position.x,
            this.position.y + this.eyeHeight,
            this.position.z
        );
    }

    getAABB() {
        const hw = this.width / 2;
        return {
            minX: this.position.x - hw,
            minY: this.position.y,
            maxX: this.position.x + hw,
            maxY: this.position.y + this.height,
            minZ: this.position.z - hw,
            maxZ: this.position.z + hw,
        };
    }

    get selectedBlock() {
        const id = this.hotbar[this.selectedSlot];
        return isPlaceable(id) ? id : null;
    }

    get selectedItem() {
        return this.hotbar[this.selectedSlot];
    }
}
