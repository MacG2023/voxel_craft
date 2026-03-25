import { CHUNK_SIZE, CHUNK_HEIGHT } from '../utils/CoordUtils.js';
import { BlockType } from './BlockTypes.js';
import { SimplexNoise } from '../utils/SimplexNoise.js';

// Biome types
export const Biome = {
    PLAINS: 'Plains',
    FOREST: 'Forest',
    DESERT: 'Desert',
    TAIGA: 'Taiga',
    MOUNTAINS: 'Mountains',
    OCEAN: 'Ocean',
    BEACH: 'Beach',
};

const SEA_LEVEL = 62;

export class TerrainGenerator {
    constructor(seed = 12345) {
        this.noise = new SimplexNoise(seed);
        this.treeNoise = new SimplexNoise(seed + 1);
        this.biomeNoise = new SimplexNoise(seed + 2);
        this.biomeNoise2 = new SimplexNoise(seed + 3);
        this.structNoise = new SimplexNoise(seed + 4);
        this.riverNoise = new SimplexNoise(seed + 5);
        this.lakeNoise = new SimplexNoise(seed + 6);
        this.pondNoise = new SimplexNoise(seed + 7);

        this.villagePositions = [];
    }

    getBiome(worldX, worldZ) {
        const temp = this.biomeNoise.noise2D(worldX * 0.003, worldZ * 0.003);
        const moisture = this.biomeNoise2.noise2D(worldX * 0.004 + 100, worldZ * 0.004 + 100);

        // Ocean: use large-scale noise for continent/ocean distribution
        const continentalness = this.noise.noise2D(worldX * 0.0015, worldZ * 0.0015);
        if (continentalness < -0.35) {
            return Biome.OCEAN;
        }
        // Beach: narrow band at ocean edge
        if (continentalness < -0.25) {
            return Biome.BEACH;
        }

        if (temp > 0.3) {
            return Biome.DESERT;
        } else if (temp < -0.3) {
            if (moisture > 0) return Biome.TAIGA;
            return Biome.MOUNTAINS;
        } else {
            if (moisture > 0.1) return Biome.FOREST;
            return Biome.PLAINS;
        }
    }

    getHeight(worldX, worldZ) {
        const biome = this.getBiome(worldX, worldZ);
        let height = 64;

        switch (biome) {
            case Biome.OCEAN:
                // Ocean floor: deep, 30-50 blocks
                height = 35 + this.noise.noise2D(worldX * 0.005, worldZ * 0.005) * 10;
                height += this.noise.noise2D(worldX * 0.02, worldZ * 0.02) * 3;
                break;
            case Biome.BEACH:
                // Beach: flat at sea level, gentle slope
                height = SEA_LEVEL - 1 + this.noise.noise2D(worldX * 0.01, worldZ * 0.01) * 2;
                break;
            case Biome.PLAINS:
                height += this.noise.noise2D(worldX * 0.008, worldZ * 0.008) * 8;
                height += this.noise.noise2D(worldX * 0.04, worldZ * 0.04) * 2;
                break;
            case Biome.FOREST:
                height += this.noise.noise2D(worldX * 0.01, worldZ * 0.01) * 15;
                height += this.noise.noise2D(worldX * 0.05, worldZ * 0.05) * 5;
                break;
            case Biome.DESERT:
                height += this.noise.noise2D(worldX * 0.007, worldZ * 0.007) * 6;
                height += this.noise.noise2D(worldX * 0.03, worldZ * 0.03) * 3;
                height += Math.abs(this.noise.noise2D(worldX * 0.06, worldZ * 0.06)) * 4;
                break;
            case Biome.TAIGA:
                height += this.noise.noise2D(worldX * 0.012, worldZ * 0.012) * 12;
                height += this.noise.noise2D(worldX * 0.05, worldZ * 0.05) * 4;
                break;
            case Biome.MOUNTAINS:
                height += this.noise.noise2D(worldX * 0.01, worldZ * 0.01) * 30;
                height += this.noise.noise2D(worldX * 0.04, worldZ * 0.04) * 10;
                height += Math.abs(this.noise.noise2D(worldX * 0.08, worldZ * 0.08)) * 8;
                break;
        }

        return Math.floor(height);
    }

    // Check if a position is on a river
    _isRiver(worldX, worldZ) {
        // Rivers: use winding noise — river forms where the noise is near zero
        const riverVal = this.riverNoise.noise2D(worldX * 0.004, worldZ * 0.004);
        const riverWidth = 0.04; // narrow band
        // Second octave for winding
        const winding = this.riverNoise.noise2D(worldX * 0.01 + 500, worldZ * 0.01 + 500) * 0.02;
        return Math.abs(riverVal + winding) < riverWidth;
    }

    // River depth: deeper at center
    _getRiverDepth(worldX, worldZ) {
        const riverVal = this.riverNoise.noise2D(worldX * 0.004, worldZ * 0.004);
        const winding = this.riverNoise.noise2D(worldX * 0.01 + 500, worldZ * 0.01 + 500) * 0.02;
        const dist = Math.abs(riverVal + winding);
        const maxWidth = 0.04;
        const centerness = 1 - (dist / maxWidth);
        return Math.floor(centerness * 4) + 1; // 1-5 blocks deep
    }

    // Check if position is in a lake
    _isLake(worldX, worldZ) {
        const lakeVal = this.lakeNoise.noise2D(worldX * 0.008, worldZ * 0.008);
        return lakeVal > 0.55;
    }

    _getLakeDepth(worldX, worldZ) {
        const lakeVal = this.lakeNoise.noise2D(worldX * 0.008, worldZ * 0.008);
        const depth = (lakeVal - 0.55) * 20; // 0-9 blocks deep
        return Math.floor(Math.max(1, Math.min(8, depth)));
    }

    // Check if position is a small pond
    _isPond(worldX, worldZ) {
        const pondVal = this.pondNoise.noise2D(worldX * 0.03, worldZ * 0.03);
        return pondVal > 0.65;
    }

    _getPondDepth(worldX, worldZ) {
        const pondVal = this.pondNoise.noise2D(worldX * 0.03, worldZ * 0.03);
        return Math.floor((pondVal - 0.65) * 10) + 1; // 1-4 blocks deep
    }

    generate(chunk) {
        const baseX = chunk.cx * CHUNK_SIZE;
        const baseZ = chunk.cz * CHUNK_SIZE;

        for (let x = 0; x < CHUNK_SIZE; x++) {
            for (let z = 0; z < CHUNK_SIZE; z++) {
                const worldX = baseX + x;
                const worldZ = baseZ + z;
                const biome = this.getBiome(worldX, worldZ);
                const height = this.getHeight(worldX, worldZ);

                // Place solid terrain
                for (let y = 0; y <= Math.min(height, CHUNK_HEIGHT - 1); y++) {
                    let blockType;
                    if (y === 0) {
                        blockType = BlockType.BEDROCK;
                    } else if (y < height - 3) {
                        blockType = BlockType.STONE;
                    } else if (y < height) {
                        blockType = this._getSubSurface(biome);
                    } else {
                        blockType = this._getSurface(biome, height);
                    }
                    chunk.setBlock(x, y, z, blockType);
                }

                // --- Water features ---

                // Ocean/beach: fill with water up to sea level
                if (biome === Biome.OCEAN || biome === Biome.BEACH) {
                    for (let y = height + 1; y <= SEA_LEVEL && y < CHUNK_HEIGHT; y++) {
                        chunk.setBlock(x, y, z, BlockType.WATER);
                    }
                    // Sand floor for ocean
                    if (biome === Biome.OCEAN && height > 0) {
                        chunk.setBlock(x, height, z, BlockType.SAND);
                        if (height > 1) chunk.setBlock(x, height - 1, z, BlockType.SAND);
                    }
                }

                // Rivers: carve channel and fill with water
                if (biome !== Biome.OCEAN && biome !== Biome.BEACH && biome !== Biome.DESERT) {
                    if (this._isRiver(worldX, worldZ)) {
                        const riverDepth = this._getRiverDepth(worldX, worldZ);
                        const riverSurface = Math.min(height, SEA_LEVEL);
                        const riverBottom = riverSurface - riverDepth;

                        // Carve the river channel
                        for (let y = riverBottom; y <= riverSurface; y++) {
                            if (y >= 0 && y < CHUNK_HEIGHT) {
                                chunk.setBlock(x, y, z, BlockType.WATER);
                            }
                        }
                        // Clear above river
                        for (let y = riverSurface + 1; y <= height + 1 && y < CHUNK_HEIGHT; y++) {
                            chunk.setBlock(x, y, z, BlockType.AIR);
                        }
                        // Sand/gravel riverbed
                        if (riverBottom > 0) {
                            chunk.setBlock(x, riverBottom, z, BlockType.SAND);
                            if (riverBottom > 1) chunk.setBlock(x, riverBottom - 1, z, BlockType.SAND);
                        }
                    }
                }

                // Lakes: medium-sized water bodies in plains and forest
                if ((biome === Biome.PLAINS || biome === Biome.FOREST) && !this._isRiver(worldX, worldZ)) {
                    if (this._isLake(worldX, worldZ)) {
                        const lakeDepth = this._getLakeDepth(worldX, worldZ);
                        const lakeSurface = height;
                        const lakeBottom = lakeSurface - lakeDepth;

                        for (let y = lakeBottom + 1; y <= lakeSurface && y < CHUNK_HEIGHT; y++) {
                            chunk.setBlock(x, y, z, BlockType.WATER);
                        }
                        // Clear above lake surface
                        for (let y = lakeSurface + 1; y <= lakeSurface + 2 && y < CHUNK_HEIGHT; y++) {
                            if (chunk.getBlock(x, y, z) !== BlockType.AIR) {
                                chunk.setBlock(x, y, z, BlockType.AIR);
                            }
                        }
                        // Sand bed
                        if (lakeBottom >= 0 && lakeBottom < CHUNK_HEIGHT) {
                            chunk.setBlock(x, lakeBottom, z, BlockType.SAND);
                        }
                    }
                }

                // Ponds: small water pools in plains/forest/taiga
                if ((biome === Biome.PLAINS || biome === Biome.FOREST || biome === Biome.TAIGA)
                    && !this._isRiver(worldX, worldZ) && !this._isLake(worldX, worldZ)) {
                    if (this._isPond(worldX, worldZ)) {
                        const pondDepth = this._getPondDepth(worldX, worldZ);
                        const pondSurface = height;
                        const pondBottom = pondSurface - pondDepth;

                        for (let y = pondBottom + 1; y <= pondSurface && y < CHUNK_HEIGHT; y++) {
                            chunk.setBlock(x, y, z, BlockType.WATER);
                        }
                        if (pondBottom >= 0 && pondBottom < CHUNK_HEIGHT) {
                            chunk.setBlock(x, pondBottom, z, BlockType.DIRT);
                        }
                    }
                }

                // Snow cap on mountains
                if (biome === Biome.MOUNTAINS && height > 82) {
                    chunk.setBlock(x, Math.min(height, CHUNK_HEIGHT - 1), z, BlockType.SNOW);
                }

                // Taiga snow layer on top
                if (biome === Biome.TAIGA && height > 60) {
                    // Don't place snow on water
                    const topBlock = chunk.getBlock(x, height, z);
                    if (topBlock !== BlockType.WATER) {
                        const snowY = height + 1;
                        if (snowY < CHUNK_HEIGHT) {
                            chunk.setBlock(x, snowY, z, BlockType.SNOW);
                        }
                    }
                }
            }
        }

        // Place biome-specific features (trees, structures)
        const centerBiome = this.getBiome(baseX + 8, baseZ + 8);
        this._placeTrees(chunk, baseX, baseZ, centerBiome);
        this._placeStructures(chunk, baseX, baseZ, centerBiome);
        this._placeWaterFeatures(chunk, baseX, baseZ, centerBiome);
    }

    _getSurface(biome, height) {
        switch (biome) {
            case Biome.OCEAN: return BlockType.SAND;
            case Biome.BEACH: return BlockType.SAND;
            case Biome.DESERT: return BlockType.SAND;
            case Biome.TAIGA: return BlockType.GRASS;
            case Biome.MOUNTAINS: return height > 82 ? BlockType.SNOW : BlockType.STONE;
            default: return BlockType.GRASS;
        }
    }

    _getSubSurface(biome) {
        switch (biome) {
            case Biome.DESERT: return BlockType.SAND;
            case Biome.OCEAN: return BlockType.SAND;
            case Biome.BEACH: return BlockType.SAND;
            default: return BlockType.DIRT;
        }
    }

    // Add seagrass, coral, clay patches at lake/ocean edges
    _placeWaterFeatures(chunk, baseX, baseZ, biome) {
        if (biome === Biome.DESERT || biome === Biome.MOUNTAINS) return;

        for (let x = 1; x < CHUNK_SIZE - 1; x++) {
            for (let z = 1; z < CHUNK_SIZE - 1; z++) {
                const worldX = baseX + x;
                const worldZ = baseZ + z;

                // Sugar cane at river/lake edges
                const height = this.getHeight(worldX, worldZ);
                const isWater = this._isRiver(worldX, worldZ) || this._isLake(worldX, worldZ);
                if (!isWater) {
                    // Check if adjacent to water
                    const adjWater = this._isRiver(worldX + 1, worldZ) || this._isRiver(worldX - 1, worldZ)
                        || this._isRiver(worldX, worldZ + 1) || this._isRiver(worldX, worldZ - 1)
                        || this._isLake(worldX + 1, worldZ) || this._isLake(worldX - 1, worldZ)
                        || this._isLake(worldX, worldZ + 1) || this._isLake(worldX, worldZ - 1);
                    if (adjWater && Math.random() < 0.08) {
                        // Place sugar cane (using leaves block as placeholder)
                        const caneH = 1 + Math.floor(Math.random() * 3);
                        for (let y = height + 1; y <= height + caneH && y < CHUNK_HEIGHT; y++) {
                            if (chunk.getBlock(x, y, z) === BlockType.AIR) {
                                chunk.setBlock(x, y, z, BlockType.LEAVES);
                            }
                        }
                    }
                }

                // Clay patches on lake bottoms
                if (this._isLake(worldX, worldZ)) {
                    const lakeDepth = this._getLakeDepth(worldX, worldZ);
                    const bottom = height - lakeDepth;
                    if (bottom >= 0 && bottom < CHUNK_HEIGHT && Math.random() < 0.15) {
                        chunk.setBlock(x, bottom, z, BlockType.COBBLESTONE);
                    }
                }
            }
        }
    }

    _placeTrees(chunk, baseX, baseZ, biome) {
        if (biome === Biome.DESERT) return;
        if (biome === Biome.MOUNTAINS) return;
        if (biome === Biome.OCEAN) return;
        if (biome === Biome.BEACH) return;

        const spacing = biome === Biome.FOREST ? 3 : biome === Biome.TAIGA ? 4 : 6;
        const threshold = biome === Biome.FOREST ? 0.05 : biome === Biome.TAIGA ? 0.15 : 0.35;

        for (let x = 2; x < CHUNK_SIZE - 2; x += spacing) {
            for (let z = 2; z < CHUNK_SIZE - 2; z += spacing) {
                const worldX = baseX + x;
                const worldZ = baseZ + z;
                const treeVal = this.treeNoise.noise2D(worldX * 0.5, worldZ * 0.5);
                if (treeVal < threshold) continue;

                const height = this.getHeight(worldX, worldZ);
                if (height < 50 || height > 85) continue;

                // Don't place trees on water
                if (this._isRiver(worldX, worldZ) || this._isLake(worldX, worldZ) || this._isPond(worldX, worldZ)) continue;

                if (biome === Biome.TAIGA) {
                    this._placeSpruceTree(chunk, x, height + 1, z, treeVal);
                } else {
                    this._placeOakTree(chunk, x, height + 1, z, treeVal);
                }
            }
        }

        // Desert cacti
        if (biome === Biome.DESERT) {
            for (let x = 2; x < CHUNK_SIZE - 2; x += 7) {
                for (let z = 2; z < CHUNK_SIZE - 2; z += 7) {
                    const worldX = baseX + x;
                    const worldZ = baseZ + z;
                    const val = this.treeNoise.noise2D(worldX * 0.3, worldZ * 0.3);
                    if (val < 0.4) continue;
                    const height = this.getHeight(worldX, worldZ);
                    const h = 2 + Math.floor(val * 3);
                    for (let y = height + 1; y <= height + h && y < CHUNK_HEIGHT; y++) {
                        chunk.setBlock(x, y, z, BlockType.LEAVES);
                    }
                }
            }
        }
    }

    _placeOakTree(chunk, x, base, z, val) {
        const trunkHeight = 4 + Math.floor(val * 3);
        for (let y = base; y < base + trunkHeight && y < CHUNK_HEIGHT; y++) {
            chunk.setBlock(x, y, z, BlockType.WOOD);
        }
        const leafBase = base + trunkHeight - 2;
        for (let ly = leafBase; ly < base + trunkHeight + 2 && ly < CHUNK_HEIGHT; ly++) {
            const radius = ly < base + trunkHeight ? 2 : 1;
            for (let lx = -radius; lx <= radius; lx++) {
                for (let lz = -radius; lz <= radius; lz++) {
                    if (lx === 0 && lz === 0 && ly < base + trunkHeight) continue;
                    const bx = x + lx, bz2 = z + lz;
                    if (bx < 0 || bx >= CHUNK_SIZE || bz2 < 0 || bz2 >= CHUNK_SIZE) continue;
                    if (Math.abs(lx) === radius && Math.abs(lz) === radius && Math.random() > 0.6) continue;
                    if (chunk.getBlock(bx, ly, bz2) === 0) {
                        chunk.setBlock(bx, ly, bz2, BlockType.LEAVES);
                    }
                }
            }
        }
    }

    _placeSpruceTree(chunk, x, base, z, val) {
        const trunkHeight = 6 + Math.floor(val * 3);
        for (let y = base; y < base + trunkHeight && y < CHUNK_HEIGHT; y++) {
            chunk.setBlock(x, y, z, BlockType.WOOD);
        }
        for (let layer = 0; layer < trunkHeight - 1; layer++) {
            const ly = base + 2 + layer;
            if (ly >= CHUNK_HEIGHT) break;
            const radius = Math.max(0, Math.floor((trunkHeight - layer) / 2.5));
            if (radius === 0) {
                if (chunk.getBlock(x, ly, z) === 0) chunk.setBlock(x, ly, z, BlockType.LEAVES);
                continue;
            }
            for (let lx = -radius; lx <= radius; lx++) {
                for (let lz = -radius; lz <= radius; lz++) {
                    if (lx === 0 && lz === 0) continue;
                    const bx = x + lx, bz2 = z + lz;
                    if (bx < 0 || bx >= CHUNK_SIZE || bz2 < 0 || bz2 >= CHUNK_SIZE) continue;
                    if (Math.abs(lx) + Math.abs(lz) > radius + 1) continue;
                    if (chunk.getBlock(bx, ly, bz2) === 0) {
                        chunk.setBlock(bx, ly, bz2, BlockType.LEAVES);
                    }
                }
            }
        }
        const topY = base + trunkHeight;
        if (topY < CHUNK_HEIGHT) chunk.setBlock(x, topY, z, BlockType.LEAVES);
    }

    // ---- Structure generation ----
    _placeStructures(chunk, baseX, baseZ, biome) {
        // Villages in plains/desert
        if (biome === Biome.PLAINS || biome === Biome.DESERT) {
            const structVal = this.structNoise.noise2D(chunk.cx * 0.7, chunk.cz * 0.7);
            if (structVal >= 0.7) {
                const height = this.getHeight(baseX + 8, baseZ + 8);
                this._placeVillage(chunk, baseX, baseZ, height, biome);
                this.villagePositions.push({ x: baseX + 8, z: baseZ + 8 });
                return;
            }
        }

        // Woodland Mansion in forest (very rare, ~1 in 100 chunks)
        if (biome === Biome.FOREST) {
            const mansionVal = this.structNoise.noise2D(chunk.cx * 0.5 + 200, chunk.cz * 0.5 + 200);
            if (mansionVal >= 0.82) {
                const height = this.getHeight(baseX + 8, baseZ + 8);
                this._placeWoodlandMansion(chunk, baseX, baseZ, height);
                this.mansionPositions = this.mansionPositions || [];
                this.mansionPositions.push({ x: baseX + 8, z: baseZ + 8 });
            }
        }
    }

    _placeVillage(chunk, baseX, baseZ, groundY, biome) {
        const wallBlock = biome === Biome.DESERT ? BlockType.SAND : BlockType.PLANKS;
        const floorBlock = biome === Biome.DESERT ? BlockType.SAND : BlockType.COBBLESTONE;
        const roofBlock = biome === Biome.DESERT ? BlockType.SAND : BlockType.PLANKS;

        for (let x = 1; x < 15; x++) {
            for (let z = 1; z < 15; z++) {
                for (let y = groundY - 2; y <= groundY; y++) {
                    if (y >= 0 && y < CHUNK_HEIGHT) {
                        chunk.setBlock(x, y, z, floorBlock);
                    }
                }
                for (let y = groundY + 1; y <= groundY + 8 && y < CHUNK_HEIGHT; y++) {
                    chunk.setBlock(x, y, z, BlockType.AIR);
                }
            }
        }

        for (let z = 0; z < CHUNK_SIZE; z++) {
            for (let px = 6; px <= 9; px++) {
                chunk.setBlock(px, groundY, z, floorBlock);
            }
        }

        this._placeHouse(chunk, 1, groundY, 1, 5, 4, 5, wallBlock, roofBlock, floorBlock);
        this._placeHouse(chunk, 10, groundY, 1, 5, 4, 5, wallBlock, roofBlock, floorBlock);
        this._placeHouse(chunk, 1, groundY, 9, 5, 4, 5, wallBlock, roofBlock, floorBlock);

        this._placeWell(chunk, 7, groundY, 7, floorBlock);

        this._placeLampPost(chunk, 6, groundY, 0);
        this._placeLampPost(chunk, 9, groundY, 14);
        this._placeLampPost(chunk, 6, groundY, 7);
        this._placeLampPost(chunk, 9, groundY, 7);
    }

    _placeHouse(chunk, sx, gy, sz, w, h, d, wallBlock, roofBlock, floorBlock) {
        const base = gy + 1;
        for (let x = sx; x < sx + w && x < CHUNK_SIZE; x++) {
            for (let z = sz; z < sz + d && z < CHUNK_SIZE; z++) {
                chunk.setBlock(x, gy, z, floorBlock);
            }
        }
        for (let y = base; y < base + h && y < CHUNK_HEIGHT; y++) {
            for (let x = sx; x < sx + w && x < CHUNK_SIZE; x++) {
                for (let z = sz; z < sz + d && z < CHUNK_SIZE; z++) {
                    const isEdgeX = (x === sx || x === sx + w - 1);
                    const isEdgeZ = (z === sz || z === sz + d - 1);
                    if (isEdgeX || isEdgeZ) {
                        if (x === sx + Math.floor(w / 2) && z === sz && y < base + 2) {
                            continue;
                        }
                        if (y === base + 1 && !isEdgeX && (z === sz || z === sz + d - 1)) {
                            chunk.setBlock(x, y, z, BlockType.GLASS);
                            continue;
                        }
                        if (y === base + 1 && !isEdgeZ && (x === sx || x === sx + w - 1)) {
                            chunk.setBlock(x, y, z, BlockType.GLASS);
                            continue;
                        }
                        chunk.setBlock(x, y, z, wallBlock);
                    }
                }
            }
        }
        // Bed
        const bedX = sx + w - 2;
        const bedZ = sz + d - 2;
        if (bedX >= 0 && bedX < CHUNK_SIZE && bedZ >= 0 && bedZ < CHUNK_SIZE && base < CHUNK_HEIGHT) {
            chunk.setBlock(bedX, base, bedZ, BlockType.BED);
        }

        // Chest
        const chestX = sx + 1;
        const chestZ = sz + d - 2;
        if (chestX >= 0 && chestX < CHUNK_SIZE && chestZ >= 0 && chestZ < CHUNK_SIZE && base < CHUNK_HEIGHT) {
            chunk.setBlock(chestX, base, chestZ, BlockType.CHEST);
        }

        // Torch on back wall
        const torchX = sx + Math.floor(w / 2);
        const torchZ = sz + d - 2;
        const torchY = base + 1;
        if (torchX >= 0 && torchX < CHUNK_SIZE && torchZ >= 0 && torchZ < CHUNK_SIZE && torchY < CHUNK_HEIGHT) {
            chunk.setBlock(torchX, torchY, torchZ, BlockType.TORCH_BLOCK);
        }

        // Flat roof
        const roofY = base + h;
        if (roofY < CHUNK_HEIGHT) {
            for (let x = sx; x < sx + w && x < CHUNK_SIZE; x++) {
                for (let z = sz; z < sz + d && z < CHUNK_SIZE; z++) {
                    chunk.setBlock(x, roofY, z, roofBlock);
                }
            }
        }
    }

    _placeWell(chunk, cx, gy, cz, stoneBlock) {
        for (let dx = -1; dx <= 1; dx++) {
            for (let dz = -1; dz <= 1; dz++) {
                const x = cx + dx, z = cz + dz;
                if (x < 0 || x >= CHUNK_SIZE || z < 0 || z >= CHUNK_SIZE) continue;
                if (Math.abs(dx) + Math.abs(dz) === 0) {
                    for (let y = gy - 3; y <= gy; y++) {
                        if (y >= 0) chunk.setBlock(x, y, z, BlockType.WATER);
                    }
                } else {
                    chunk.setBlock(x, gy + 1, z, stoneBlock);
                }
            }
        }
        chunk.setBlock(cx - 1, gy + 2, cz - 1, BlockType.WOOD);
        chunk.setBlock(cx + 1, gy + 2, cz - 1, BlockType.WOOD);
        chunk.setBlock(cx - 1, gy + 2, cz + 1, BlockType.WOOD);
        chunk.setBlock(cx + 1, gy + 2, cz + 1, BlockType.WOOD);
        for (let dx = -1; dx <= 1; dx++) {
            for (let dz = -1; dz <= 1; dz++) {
                const x = cx + dx, z = cz + dz;
                if (x >= 0 && x < CHUNK_SIZE && z >= 0 && z < CHUNK_SIZE) {
                    if (gy + 3 < CHUNK_HEIGHT) chunk.setBlock(x, gy + 3, z, BlockType.PLANKS);
                }
            }
        }
    }

    _placeWoodlandMansion(chunk, baseX, baseZ, groundY) {
        const W = BlockType.DARK_OAK_WOOD;
        const P = BlockType.DARK_OAK_PLANKS;
        const S = BlockType.STAIRS_DARK_OAK;
        const G = BlockType.GLASS;
        const C = BlockType.CARPET_RED;
        const B = BlockType.BANNER_ILLAGER;

        // Mansion footprint: 14x14 within the chunk, 3 floors
        const sx = 1, sz = 1, mw = 14, md = 14;
        const floorH = 4; // each floor height

        // Flatten area
        for (let x = 0; x < CHUNK_SIZE; x++) {
            for (let z = 0; z < CHUNK_SIZE; z++) {
                for (let y = groundY - 2; y <= groundY; y++) {
                    if (y >= 0 && y < CHUNK_HEIGHT) chunk.setBlock(x, y, z, BlockType.COBBLESTONE);
                }
                for (let y = groundY + 1; y <= groundY + 16 && y < CHUNK_HEIGHT; y++) {
                    chunk.setBlock(x, y, z, BlockType.AIR);
                }
            }
        }

        // Build 3 floors
        for (let floor = 0; floor < 3; floor++) {
            const fy = groundY + 1 + floor * floorH;

            // Floor/ceiling
            for (let x = sx; x < sx + mw && x < CHUNK_SIZE; x++) {
                for (let z = sz; z < sz + md && z < CHUNK_SIZE; z++) {
                    if (fy < CHUNK_HEIGHT) chunk.setBlock(x, fy, z, P);
                }
            }

            // Walls
            for (let y = fy + 1; y < fy + floorH && y < CHUNK_HEIGHT; y++) {
                for (let x = sx; x < sx + mw && x < CHUNK_SIZE; x++) {
                    for (let z = sz; z < sz + md && z < CHUNK_SIZE; z++) {
                        const isEdgeX = (x === sx || x === sx + mw - 1);
                        const isEdgeZ = (z === sz || z === sz + md - 1);
                        if (!isEdgeX && !isEdgeZ) continue;

                        // Windows every 3 blocks on middle wall height
                        if (y === fy + 2 && !isEdgeX && (z === sz || z === sz + md - 1)) {
                            if (x % 3 === 0) { chunk.setBlock(x, y, z, G); continue; }
                        }
                        if (y === fy + 2 && !isEdgeZ && (x === sx || x === sx + mw - 1)) {
                            if (z % 3 === 0) { chunk.setBlock(x, y, z, G); continue; }
                        }

                        chunk.setBlock(x, y, z, W);
                    }
                }
            }

            // Door on ground floor front
            if (floor === 0) {
                const doorX = sx + Math.floor(mw / 2);
                for (let y = fy + 1; y <= fy + 2 && y < CHUNK_HEIGHT; y++) {
                    chunk.setBlock(doorX, y, sz, BlockType.AIR);
                    chunk.setBlock(doorX + 1, y, sz, BlockType.AIR);
                }
            }

            // Interior columns (dark oak wood pillars)
            const pillars = [[sx + 3, sz + 3], [sx + mw - 4, sz + 3], [sx + 3, sz + md - 4], [sx + mw - 4, sz + md - 4]];
            for (const [px, pz] of pillars) {
                if (px < CHUNK_SIZE && pz < CHUNK_SIZE) {
                    for (let y = fy + 1; y < fy + floorH && y < CHUNK_HEIGHT; y++) {
                        chunk.setBlock(px, y, pz, W);
                    }
                }
            }

            // Red carpet runner down the center
            for (let z = sz + 1; z < sz + md - 1 && z < CHUNK_SIZE; z++) {
                const cx1 = sx + Math.floor(mw / 2) - 1;
                const cx2 = sx + Math.floor(mw / 2);
                if (cx1 < CHUNK_SIZE) chunk.setBlock(cx1, fy + 1, z, C);
                if (cx2 < CHUNK_SIZE) chunk.setBlock(cx2, fy + 1, z, C);
            }

            // Room dividers on upper floors
            if (floor > 0) {
                const midZ = sz + Math.floor(md / 2);
                for (let x = sx + 1; x < sx + mw - 1 && x < CHUNK_SIZE; x++) {
                    // Leave gap for doorway
                    if (x >= sx + Math.floor(mw / 2) - 1 && x <= sx + Math.floor(mw / 2)) continue;
                    for (let y = fy + 1; y < fy + floorH && y < CHUNK_HEIGHT; y++) {
                        if (midZ < CHUNK_SIZE) chunk.setBlock(x, y, midZ, P);
                    }
                }
            }
        }

        // Roof (dark oak stairs pattern — peaked roof)
        const roofBase = groundY + 1 + 3 * floorH;
        for (let layer = 0; layer <= Math.floor(mw / 2); layer++) {
            const roofY = roofBase + layer;
            if (roofY >= CHUNK_HEIGHT) break;
            for (let z = sz; z < sz + md && z < CHUNK_SIZE; z++) {
                const x1 = sx + layer;
                const x2 = sx + mw - 1 - layer;
                if (x1 < CHUNK_SIZE) chunk.setBlock(x1, roofY, z, S);
                if (x2 < CHUNK_SIZE && x2 !== x1) chunk.setBlock(x2, roofY, z, S);
                // Fill between with planks
                for (let x = x1 + 1; x < x2 && x < CHUNK_SIZE; x++) {
                    chunk.setBlock(x, roofY, z, P);
                }
            }
        }

        // Illager banners at entrance
        const bannerX = sx + Math.floor(mw / 2) - 1;
        const bannerY = groundY + 4;
        if (bannerX >= 0 && bannerX < CHUNK_SIZE && bannerY < CHUNK_HEIGHT) {
            chunk.setBlock(bannerX, bannerY, sz, B);
            chunk.setBlock(bannerX + 2, bannerY, sz, B);
        }

        // Chests with loot on each floor
        for (let floor = 0; floor < 3; floor++) {
            const fy = groundY + 2 + floor * floorH;
            const cx = sx + mw - 3;
            const cz = sz + md - 3;
            if (cx < CHUNK_SIZE && cz < CHUNK_SIZE && fy < CHUNK_HEIGHT) {
                chunk.setBlock(cx, fy, cz, BlockType.CHEST);
            }
        }

        // Torches inside
        for (let floor = 0; floor < 3; floor++) {
            const fy = groundY + 3 + floor * floorH;
            if (fy >= CHUNK_HEIGHT) break;
            // Torches on pillars
            for (const [px, pz] of [[sx + 3, sz + 3], [sx + mw - 4, sz + 3], [sx + 3, sz + md - 4], [sx + mw - 4, sz + md - 4]]) {
                if (px + 1 < CHUNK_SIZE && pz < CHUNK_SIZE && fy < CHUNK_HEIGHT) {
                    chunk.setBlock(px + 1, fy, pz, BlockType.TORCH_BLOCK);
                }
            }
        }

        // Stairs between floors (interior spiral)
        for (let floor = 0; floor < 2; floor++) {
            const stairBase = groundY + 2 + floor * floorH;
            const stairX = sx + 1;
            const stairZ = sz + 1;
            for (let step = 0; step < floorH; step++) {
                const sy = stairBase + step;
                const sz2 = stairZ + step;
                if (stairX < CHUNK_SIZE && sz2 < CHUNK_SIZE && sy < CHUNK_HEIGHT) {
                    chunk.setBlock(stairX, sy, sz2, S);
                    // Clear above stairs
                    if (sy + 1 < CHUNK_HEIGHT) chunk.setBlock(stairX, sy + 1, sz2, BlockType.AIR);
                    if (sy + 2 < CHUNK_HEIGHT) chunk.setBlock(stairX, sy + 2, sz2, BlockType.AIR);
                }
            }
        }
    }

    _placeLampPost(chunk, x, gy, z) {
        if (x < 0 || x >= CHUNK_SIZE || z < 0 || z >= CHUNK_SIZE) return;
        for (let y = gy + 1; y <= gy + 3 && y < CHUNK_HEIGHT; y++) {
            chunk.setBlock(x, y, z, BlockType.WOOD);
        }
        if (gy + 4 < CHUNK_HEIGHT) {
            chunk.setBlock(x, gy + 4, z, BlockType.TORCH_BLOCK);
        }
    }
}
