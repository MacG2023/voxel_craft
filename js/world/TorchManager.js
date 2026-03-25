import * as THREE from 'three';
import { BlockType } from './BlockTypes.js';
import { CHUNK_SIZE, CHUNK_HEIGHT } from '../utils/CoordUtils.js';

const TORCH_LIGHT_COLOR = 0xffaa44;
const TORCH_LIGHT_INTENSITY = 1.5;
const TORCH_LIGHT_DISTANCE = 12;
const MAX_TORCH_LIGHTS = 32; // limit for performance
const MAX_SHADOW_TORCHES = 6; // only closest torches cast shadows
const UPDATE_INTERVAL = 0.5; // seconds between full scans

export class TorchManager {
    constructor(scene, world) {
        this.scene = scene;
        this.world = world;
        this.torches = new Map(); // "x,y,z" -> { group, light, flame }
        this.updateTimer = 0;
        this._time = 0;

        // Shared geometries
        this._stickGeo = new THREE.BoxGeometry(0.15, 0.65, 0.15);
        this._topGeo = new THREE.BoxGeometry(0.2, 0.15, 0.2);
        this._flameGeo = new THREE.SphereGeometry(0.08, 6, 4);

        // Shared materials
        this._stickMat = new THREE.MeshLambertMaterial({ color: 0x8B6914 });
        this._topMat = new THREE.MeshLambertMaterial({ color: 0x222222 });
        this._flameMat = new THREE.MeshBasicMaterial({
            color: 0xffaa22,
            transparent: true,
            opacity: 0.9,
        });
        this._glowMat = new THREE.MeshBasicMaterial({
            color: 0xff8800,
            transparent: true,
            opacity: 0.4,
        });

        // Glow sphere geometry
        this._glowGeo = new THREE.SphereGeometry(0.2, 8, 6);

        // Particle pool for flame particles
        this._particleGeo = new THREE.BufferGeometry();
        this._particleMat = new THREE.PointsMaterial({
            color: 0xff6600,
            size: 0.08,
            transparent: true,
            opacity: 0.7,
            sizeAttenuation: true,
            depthWrite: false,
        });
    }

    // Called when a block is placed/broken to add/remove torch
    onBlockChanged(wx, wy, wz, blockId) {
        const key = `${wx},${wy},${wz}`;
        if (blockId === BlockType.TORCH_BLOCK) {
            if (!this.torches.has(key)) {
                this._addTorch(wx, wy, wz, key);
            }
        } else {
            if (this.torches.has(key)) {
                this._removeTorch(key);
            }
        }
    }

    _addTorch(wx, wy, wz, key) {
        const group = new THREE.Group();
        group.position.set(wx + 0.5, wy, wz + 0.5);

        // Stick (wooden post)
        const stick = new THREE.Mesh(this._stickGeo, this._stickMat);
        stick.position.y = 0.325;
        group.add(stick);

        // Charred top
        const top = new THREE.Mesh(this._topGeo, this._topMat);
        top.position.y = 0.65;
        group.add(top);

        // Flame (small bright sphere)
        const flame = new THREE.Mesh(this._flameGeo, this._flameMat.clone());
        flame.position.y = 0.78;
        group.add(flame);

        // Glow aura
        const glow = new THREE.Mesh(this._glowGeo, this._glowMat.clone());
        glow.position.y = 0.78;
        group.add(glow);

        // Point light
        let light = null;
        if (this.torches.size < MAX_TORCH_LIGHTS) {
            light = new THREE.PointLight(TORCH_LIGHT_COLOR, TORCH_LIGHT_INTENSITY, TORCH_LIGHT_DISTANCE);
            light.position.y = 0.9;
            light.castShadow = true;
            light.shadow.mapSize.width = 256;
            light.shadow.mapSize.height = 256;
            light.shadow.camera.near = 0.1;
            light.shadow.camera.far = TORCH_LIGHT_DISTANCE;
            light.shadow.bias = -0.005;
            group.add(light);
        }

        this.scene.add(group);
        this.torches.set(key, { group, light, flame, glow, wx, wy, wz });
    }

    _removeTorch(key) {
        const torch = this.torches.get(key);
        if (!torch) return;
        this.scene.remove(torch.group);
        // Dispose cloned materials
        torch.flame.material.dispose();
        torch.glow.material.dispose();
        if (torch.light) torch.light.dispose();
        this.torches.delete(key);
    }

    // Call each frame for flickering animation
    update(dt, playerPos) {
        this._time += dt;

        // Scan for new torches from loaded chunks periodically
        this.updateTimer -= dt;
        if (this.updateTimer <= 0) {
            this.updateTimer = UPDATE_INTERVAL;
            this._scanChunks(playerPos);
        }

        // Animate flames + flicker lights
        for (const [key, torch] of this.torches) {
            // Flicker flame scale
            const flicker = 0.8 + Math.sin(this._time * 12 + torch.wx * 3.7) * 0.15
                          + Math.sin(this._time * 7.3 + torch.wz * 2.1) * 0.1;
            torch.flame.scale.set(flicker, 0.7 + flicker * 0.5, flicker);

            // Flame color shift
            const hue = 0.06 + Math.sin(this._time * 8 + torch.wy) * 0.02;
            torch.flame.material.color.setHSL(hue, 1, 0.55);
            torch.flame.material.opacity = 0.75 + flicker * 0.2;

            // Glow pulse
            const glowScale = 1.0 + Math.sin(this._time * 5 + torch.wx) * 0.3;
            torch.glow.scale.set(glowScale, glowScale, glowScale);
            torch.glow.material.opacity = 0.25 + Math.sin(this._time * 6) * 0.1;

            // Light flicker
            if (torch.light) {
                torch.light.intensity = TORCH_LIGHT_INTENSITY * (0.85 + flicker * 0.2);
            }

            // Slight flame sway
            torch.flame.position.x = Math.sin(this._time * 3 + torch.wz) * 0.02;
            torch.flame.position.z = Math.cos(this._time * 4 + torch.wx) * 0.02;
        }

        // Sort torches by distance to player; only closest get shadows
        const torchArr = [];
        for (const [key, torch] of this.torches) {
            const dx = torch.wx + 0.5 - playerPos.x;
            const dz = torch.wz + 0.5 - playerPos.z;
            const distSq = dx * dx + dz * dz;

            // Despawn torches too far from player
            if (distSq > 80 * 80) {
                this._removeTorch(key);
                continue;
            }

            torchArr.push({ torch, distSq });
        }

        // Sort by distance and assign shadows to closest ones only
        torchArr.sort((a, b) => a.distSq - b.distSq);
        for (let i = 0; i < torchArr.length; i++) {
            const { torch } = torchArr[i];
            if (torch.light) {
                torch.light.castShadow = i < MAX_SHADOW_TORCHES;
            }
        }
    }

    // Scan nearby chunks for TORCH_BLOCK and add missing torch objects
    _scanChunks(playerPos) {
        const cx = Math.floor(playerPos.x / CHUNK_SIZE);
        const cz = Math.floor(playerPos.z / CHUNK_SIZE);
        const scanRadius = 4;

        for (let dx = -scanRadius; dx <= scanRadius; dx++) {
            for (let dz = -scanRadius; dz <= scanRadius; dz++) {
                const chunk = this.world.getChunk(cx + dx, cz + dz);
                if (!chunk) continue;
                const baseX = chunk.cx * CHUNK_SIZE;
                const baseZ = chunk.cz * CHUNK_SIZE;

                for (let x = 0; x < CHUNK_SIZE; x++) {
                    for (let z = 0; z < CHUNK_SIZE; z++) {
                        // Only scan reasonable height range for torches
                        for (let y = 1; y < 100 && y < CHUNK_HEIGHT; y++) {
                            if (chunk.getBlock(x, y, z) === BlockType.TORCH_BLOCK) {
                                const wx = baseX + x;
                                const wz = baseZ + z;
                                const key = `${wx},${y},${wz}`;
                                if (!this.torches.has(key)) {
                                    this._addTorch(wx, y, wz, key);
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
