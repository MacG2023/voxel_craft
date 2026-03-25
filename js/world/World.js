import { CHUNK_SIZE, CHUNK_HEIGHT, worldToChunk } from '../utils/CoordUtils.js';
import { BlockType, BlockDefs } from './BlockTypes.js';
import { Chunk } from './Chunk.js';
import { ChunkMesher } from './ChunkMesher.js';
import { TerrainGenerator } from './TerrainGenerator.js';

export class World {
    constructor(scene, renderDistance = 8, atlas = null) {
        this.scene = scene;
        this.atlas = atlas;
        this.chunks = new Map();
        this.renderDistance = renderDistance;
        this.terrainGen = new TerrainGenerator();
        this.rebuildQueue = [];
        this.torchManager = null; // set from main.js
    }

    _key(cx, cz) {
        return `${cx},${cz}`;
    }

    getChunk(cx, cz) {
        return this.chunks.get(this._key(cx, cz)) || null;
    }

    getBlock(wx, wy, wz) {
        if (wy < 0 || wy >= CHUNK_HEIGHT) return BlockType.AIR;
        const { cx, cz, lx, lz } = worldToChunk(Math.floor(wx), Math.floor(wz));
        const chunk = this.getChunk(cx, cz);
        if (!chunk) return BlockType.STONE; // Assume solid for unloaded chunks
        return chunk.getBlock(lx, Math.floor(wy), lz);
    }

    setBlock(wx, wy, wz, blockId) {
        if (wy < 0 || wy >= CHUNK_HEIGHT) return;
        wx = Math.floor(wx);
        wy = Math.floor(wy);
        wz = Math.floor(wz);
        const { cx, cz, lx, lz } = worldToChunk(wx, wz);
        const chunk = this.getChunk(cx, cz);
        if (!chunk) return;

        chunk.setBlock(lx, wy, lz, blockId);
        this._queueRebuild(chunk);

        // Notify torch manager
        if (this.torchManager) {
            this.torchManager.onBlockChanged(wx, wy, wz, blockId);
        }

        // Mark neighbor chunks dirty if block is on edge
        if (lx === 0) this._markNeighborDirty(cx - 1, cz);
        if (lx === CHUNK_SIZE - 1) this._markNeighborDirty(cx + 1, cz);
        if (lz === 0) this._markNeighborDirty(cx, cz - 1);
        if (lz === CHUNK_SIZE - 1) this._markNeighborDirty(cx, cz + 1);
    }

    _markNeighborDirty(cx, cz) {
        const chunk = this.getChunk(cx, cz);
        if (chunk) {
            chunk.dirty = true;
            this._queueRebuild(chunk);
        }
    }

    _queueRebuild(chunk) {
        if (!this.rebuildQueue.includes(chunk)) {
            this.rebuildQueue.push(chunk);
        }
    }

    _createChunk(cx, cz) {
        const chunk = new Chunk(cx, cz);
        this.terrainGen.generate(chunk);
        this.chunks.set(this._key(cx, cz), chunk);
        return chunk;
    }

    _buildChunkMesh(chunk) {
        // Remove old mesh
        if (chunk.mesh) {
            this.scene.remove(chunk.mesh);
            chunk.mesh.geometry.dispose();
            chunk.mesh = null;
        }

        const mesh = ChunkMesher.buildMesh(chunk, this, this.atlas);
        if (mesh) {
            chunk.mesh = mesh;
            this.scene.add(mesh);
        }
        chunk.dirty = false;
    }

    updateChunksAroundPlayer(playerX, playerZ) {
        const { cx: pcx, cz: pcz } = worldToChunk(Math.floor(playerX), Math.floor(playerZ));
        const rd = this.renderDistance;

        // Load new chunks
        let chunksLoadedThisFrame = 0;
        for (let dx = -rd; dx <= rd; dx++) {
            for (let dz = -rd; dz <= rd; dz++) {
                if (dx * dx + dz * dz > rd * rd) continue; // Circular render distance
                const cx = pcx + dx;
                const cz = pcz + dz;
                const key = this._key(cx, cz);
                if (!this.chunks.has(key)) {
                    if (chunksLoadedThisFrame >= 2) continue; // Max 2 new chunks per frame
                    const chunk = this._createChunk(cx, cz);
                    this._buildChunkMesh(chunk);
                    chunksLoadedThisFrame++;
                }
            }
        }

        // Unload distant chunks
        const unloadDist = rd + 2;
        for (const [key, chunk] of this.chunks) {
            const dx = chunk.cx - pcx;
            const dz = chunk.cz - pcz;
            if (dx * dx + dz * dz > unloadDist * unloadDist) {
                if (chunk.mesh) {
                    this.scene.remove(chunk.mesh);
                    chunk.mesh.geometry.dispose();
                }
                this.chunks.delete(key);
            }
        }

        // Rebuild dirty chunks (max 4 per frame)
        let rebuildsThisFrame = 0;
        while (this.rebuildQueue.length > 0 && rebuildsThisFrame < 4) {
            const chunk = this.rebuildQueue.shift();
            if (chunk.dirty && this.chunks.has(this._key(chunk.cx, chunk.cz))) {
                this._buildChunkMesh(chunk);
                rebuildsThisFrame++;
            }
        }
    }

    getHeightAt(wx, wz) {
        wx = Math.floor(wx);
        wz = Math.floor(wz);
        for (let y = CHUNK_HEIGHT - 1; y >= 0; y--) {
            const block = this.getBlock(wx, y, wz);
            if (BlockDefs[block] && BlockDefs[block].solid) {
                return y + 1;
            }
        }
        return 0;
    }

    get chunkCount() {
        return this.chunks.size;
    }
}
