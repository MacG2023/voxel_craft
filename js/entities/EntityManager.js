import { Animal } from './Animal.js';
import { Mob } from './Mob.js';
import { SPAWN_TABLE, AQUATIC_SPAWN_TABLE, AnimalType } from './AnimalDefs.js';
import { MOB_SPAWN_TABLE, MANSION_MOB_TABLE } from './MobDefs.js';

const MAX_ANIMALS = 40;
const MAX_AQUATIC = 25;
const MAX_MOBS = 20;
const MAX_MANSION_MOBS = 15;
const MAX_VILLAGERS = 12;
const SPAWN_RADIUS = 50;
const DESPAWN_RADIUS = 80;
const ANIMAL_SPAWN_INTERVAL = 3;
const AQUATIC_SPAWN_INTERVAL = 4;
const MOB_SPAWN_INTERVAL = 5;
const VILLAGER_SPAWN_INTERVAL = 8;
const MIN_SPAWN_DIST = 15;
const VILLAGE_RADIUS = 20;

export class EntityManager {
    constructor(scene, world) {
        this.scene = scene;
        this.world = world;
        this.animals = [];
        this.aquatic = [];
        this.mobs = [];
        this.villagers = [];
        this.animalSpawnTimer = 1;
        this.aquaticSpawnTimer = 2;
        this.mobSpawnTimer = 8;
        this.villagerSpawnTimer = 2;

        this._animalTotalWeight = 0;
        for (const entry of SPAWN_TABLE) this._animalTotalWeight += entry.weight;

        this._aquaticTotalWeight = 0;
        for (const entry of AQUATIC_SPAWN_TABLE) this._aquaticTotalWeight += entry.weight;

        this._mobTotalWeight = 0;
        for (const entry of MOB_SPAWN_TABLE) this._mobTotalWeight += entry.weight;

        this._mansionMobWeight = 0;
        for (const entry of MANSION_MOB_TABLE) this._mansionMobWeight += entry.weight;
        this.mansionMobs = [];
        this.mansionSpawnTimer = 5;
    }

    update(dt, playerPos, gameScene) {
        const isNight = gameScene ? gameScene.timeOfDay < 0.2 || gameScene.timeOfDay > 0.75 : false;

        // Update animals
        for (const animal of this.animals) {
            animal.update(dt, this.world);
        }

        // Update mobs
        for (const mob of this.mobs) {
            mob.update(dt, this.world, playerPos);
        }

        // Remove dead mobs
        for (let i = this.mobs.length - 1; i >= 0; i--) {
            if (this.mobs[i].dead) {
                this._removeMob(i);
            }
        }

        // Remove dead animals
        for (let i = this.animals.length - 1; i >= 0; i--) {
            if (this.animals[i].dead) {
                this._removeAnimal(i);
            }
        }

        // Despawn distant animals
        for (let i = this.animals.length - 1; i >= 0; i--) {
            const a = this.animals[i];
            const dx = a.position.x - playerPos.x;
            const dz = a.position.z - playerPos.z;
            if (dx * dx + dz * dz > DESPAWN_RADIUS * DESPAWN_RADIUS) {
                this._removeAnimal(i);
            }
        }

        // Despawn distant mobs
        for (let i = this.mobs.length - 1; i >= 0; i--) {
            const m = this.mobs[i];
            const dx = m.position.x - playerPos.x;
            const dz = m.position.z - playerPos.z;
            if (dx * dx + dz * dz > DESPAWN_RADIUS * DESPAWN_RADIUS) {
                this._removeMob(i);
            }
        }

        // Despawn mobs during day (burn in sunlight)
        if (!isNight) {
            for (let i = this.mobs.length - 1; i >= 0; i--) {
                const m = this.mobs[i];
                // Slowly damage mobs in daylight
                m.takeDamage(dt * 5);
            }
        }

        // Spawn land animals (daytime preferred)
        this.animalSpawnTimer -= dt;
        if (this.animalSpawnTimer <= 0) {
            this.animalSpawnTimer = ANIMAL_SPAWN_INTERVAL;
            if (this.animals.length < MAX_ANIMALS) {
                this._trySpawnAnimal(playerPos);
            }
        }

        // Update aquatic animals
        for (const a of this.aquatic) {
            a.update(dt, this.world);
        }

        // Remove dead aquatic
        for (let i = this.aquatic.length - 1; i >= 0; i--) {
            if (this.aquatic[i].dead) {
                this._removeAquatic(i);
            }
        }

        // Despawn distant aquatic
        for (let i = this.aquatic.length - 1; i >= 0; i--) {
            const a = this.aquatic[i];
            const dx = a.position.x - playerPos.x;
            const dz = a.position.z - playerPos.z;
            if (dx * dx + dz * dz > DESPAWN_RADIUS * DESPAWN_RADIUS) {
                this._removeAquatic(i);
            }
        }

        // Spawn aquatic animals in water
        this.aquaticSpawnTimer -= dt;
        if (this.aquaticSpawnTimer <= 0) {
            this.aquaticSpawnTimer = AQUATIC_SPAWN_INTERVAL;
            if (this.aquatic.length < MAX_AQUATIC) {
                this._trySpawnAquatic(playerPos);
            }
        }

        // Spawn mobs (night only)
        this.mobSpawnTimer -= dt;
        if (this.mobSpawnTimer <= 0) {
            this.mobSpawnTimer = MOB_SPAWN_INTERVAL;
            if (isNight && this.mobs.length < MAX_MOBS) {
                this._trySpawnMob(playerPos);
            }
        }

        // Update villagers
        for (const v of this.villagers) {
            v.update(dt, this.world);
        }

        // Remove dead villagers
        for (let i = this.villagers.length - 1; i >= 0; i--) {
            if (this.villagers[i].dead) {
                this._removeVillager(i);
            }
        }

        // Despawn distant villagers
        for (let i = this.villagers.length - 1; i >= 0; i--) {
            const v = this.villagers[i];
            const dx = v.position.x - playerPos.x;
            const dz = v.position.z - playerPos.z;
            if (dx * dx + dz * dz > DESPAWN_RADIUS * DESPAWN_RADIUS) {
                this._removeVillager(i);
            }
        }

        // Spawn villagers near villages
        this.villagerSpawnTimer -= dt;
        if (this.villagerSpawnTimer <= 0) {
            this.villagerSpawnTimer = VILLAGER_SPAWN_INTERVAL;
            if (this.villagers.length < MAX_VILLAGERS) {
                this._trySpawnVillager(playerPos);
            }
        }

        // Update mansion mobs
        for (const mob of this.mansionMobs) {
            mob.update(dt, this.world, playerPos);
        }
        for (let i = this.mansionMobs.length - 1; i >= 0; i--) {
            if (this.mansionMobs[i].dead) {
                this.scene.remove(this.mansionMobs[i].group);
                this.mansionMobs[i].dispose();
                this.mansionMobs.splice(i, 1);
            }
        }
        for (let i = this.mansionMobs.length - 1; i >= 0; i--) {
            const m = this.mansionMobs[i];
            const dx = m.position.x - playerPos.x;
            const dz = m.position.z - playerPos.z;
            if (dx * dx + dz * dz > DESPAWN_RADIUS * DESPAWN_RADIUS) {
                this.scene.remove(m.group);
                m.dispose();
                this.mansionMobs.splice(i, 1);
            }
        }

        // Spawn mansion mobs near mansions
        this.mansionSpawnTimer -= dt;
        if (this.mansionSpawnTimer <= 0) {
            this.mansionSpawnTimer = 6;
            if (this.mansionMobs.length < MAX_MANSION_MOBS) {
                this._trySpawnMansionMob(playerPos);
            }
        }

        // Check mob attacks on player (return total damage)
        let damageToPlayer = 0;
        for (const mob of this.mobs) {
            damageToPlayer += mob.consumeAttack();
        }
        // Mansion mob attacks
        for (const mob of this.mansionMobs) {
            damageToPlayer += mob.consumeAttack();
        }

        // Hostile aquatic animals (sharks, orcas) damage player when close
        for (const a of this.aquatic) {
            if (a.dead || !a.def.hostile) continue;
            const dx = a.position.x - playerPos.x;
            const dy = a.position.y - playerPos.y;
            const dz = a.position.z - playerPos.z;
            const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
            if (dist < (a.def.detectRange || 8)) {
                // Chase player
                a.targetYaw = Math.atan2(playerPos.x - a.position.x, playerPos.z - a.position.z);
                a.state = 1; // STATE_WALK
                a.stateTimer = 1;
                // Attack if very close
                if (dist < 2) {
                    if (!a._attackCooldown || a._attackCooldown <= 0) {
                        damageToPlayer += a.def.attackDamage || 3;
                        a._attackCooldown = 1.5;
                    }
                }
            }
            if (a._attackCooldown > 0) a._attackCooldown -= dt;
        }

        return damageToPlayer;
    }

    _trySpawnAnimal(playerPos) {
        const pos = this._getSpawnPos(playerPos);
        if (!pos) return;
        const type = this._pickRandom(SPAWN_TABLE, this._animalTotalWeight);
        const animal = new Animal(type, pos.x, pos.y, pos.z);
        this.animals.push(animal);
        this.scene.add(animal.group);
    }

    _trySpawnAquatic(playerPos) {
        const pos = this._getAquaticSpawnPos(playerPos);
        if (!pos) return;
        const type = this._pickRandom(AQUATIC_SPAWN_TABLE, this._aquaticTotalWeight);
        const animal = new Animal(type, pos.x, pos.y, pos.z);
        this.aquatic.push(animal);
        this.scene.add(animal.group);
    }

    _getAquaticSpawnPos(playerPos) {
        const angle = Math.random() * Math.PI * 2;
        const dist = MIN_SPAWN_DIST + Math.random() * (SPAWN_RADIUS - MIN_SPAWN_DIST);
        const wx = playerPos.x + Math.cos(angle) * dist;
        const wz = playerPos.z + Math.sin(angle) * dist;
        const bx = Math.floor(wx);
        const bz = Math.floor(wz);

        // Must be in ocean or near water
        const biome = this.world.terrainGen.getBiome(bx, bz);
        const isOcean = biome === 'Ocean';

        // Check for water column — scan down from surface
        let waterTop = -1;
        let waterBottom = -1;
        for (let y = 80; y >= 0; y--) {
            const block = this.world.getBlock(bx, y, bz);
            if (block === 7) { // WATER
                if (waterTop < 0) waterTop = y;
                waterBottom = y;
            } else if (waterTop > 0) {
                break;
            }
        }

        // Need at least 3 blocks of water depth
        if (waterTop < 0 || waterTop - waterBottom < 3) return null;

        // Spawn in the middle of the water column
        const spawnY = waterBottom + Math.floor((waterTop - waterBottom) * 0.5);

        // For large creatures (whale, orca), prefer deeper water
        if (!isOcean && waterTop - waterBottom < 5) {
            // Only spawn fish/dolphin in shallow water
        }

        return { x: wx, y: spawnY, z: wz };
    }

    _trySpawnMansionMob(playerPos) {
        // Check if player is near any mansion
        const mansionPositions = this.world.terrainGen.mansionPositions;
        if (!mansionPositions || mansionPositions.length === 0) return;

        for (const mp of mansionPositions) {
            const dx = mp.x - playerPos.x;
            const dz = mp.z - playerPos.z;
            const dist = Math.sqrt(dx * dx + dz * dz);
            if (dist < SPAWN_RADIUS && dist > 5) {
                // Spawn inside mansion area
                const wx = mp.x + (Math.random() - 0.5) * 12;
                const wz = mp.z + (Math.random() - 0.5) * 12;
                const gy = this.world.getHeightAt(Math.floor(wx), Math.floor(wz));

                const type = this._pickRandom(MANSION_MOB_TABLE, this._mansionMobWeight);
                const mob = new Mob(type, wx, gy + 1, wz);
                this.mansionMobs.push(mob);
                this.scene.add(mob.group);
                return;
            }
        }
    }

    _removeAquatic(index) {
        const a = this.aquatic[index];
        this.scene.remove(a.group);
        a.dispose();
        this.aquatic.splice(index, 1);
    }

    _trySpawnMob(playerPos) {
        const pos = this._getSpawnPos(playerPos);
        if (!pos) return;
        const type = this._pickRandom(MOB_SPAWN_TABLE, this._mobTotalWeight);
        const mob = new Mob(type, pos.x, pos.y, pos.z);
        this.mobs.push(mob);
        this.scene.add(mob.group);
    }

    _getSpawnPos(playerPos) {
        const angle = Math.random() * Math.PI * 2;
        const dist = MIN_SPAWN_DIST + Math.random() * (SPAWN_RADIUS - MIN_SPAWN_DIST);
        const wx = playerPos.x + Math.cos(angle) * dist;
        const wz = playerPos.z + Math.sin(angle) * dist;
        const gy = this.world.getHeightAt(Math.floor(wx), Math.floor(wz));
        if (gy < 5 || gy > 120) return null;

        // Don't spawn in water/ocean
        const biome = this.world.terrainGen.getBiome(Math.floor(wx), Math.floor(wz));
        if (biome === 'Ocean' || biome === 'Beach') return null;

        // Check the block at spawn pos isn't water
        const blockAtFeet = this.world.getBlock(Math.floor(wx), gy, Math.floor(wz));
        if (blockAtFeet === 7) return null; // BlockType.WATER = 7

        return { x: wx, y: gy, z: wz };
    }

    _pickRandom(table, totalWeight) {
        let r = Math.random() * totalWeight;
        for (const entry of table) {
            r -= entry.weight;
            if (r <= 0) return entry.type;
        }
        return table[0].type;
    }

    _trySpawnVillager(playerPos) {
        // Get village positions from terrain generator
        const villages = this.world.terrainGen ? this.world.terrainGen.villagePositions : [];
        if (villages.length === 0) return;

        // Find a village near the player
        let nearestVillage = null;
        let nearestDist = SPAWN_RADIUS;
        for (const v of villages) {
            const dx = v.x - playerPos.x;
            const dz = v.z - playerPos.z;
            const dist = Math.sqrt(dx * dx + dz * dz);
            if (dist < nearestDist) {
                nearestDist = dist;
                nearestVillage = v;
            }
        }

        if (!nearestVillage) return;

        // Spawn within the village radius
        const angle = Math.random() * Math.PI * 2;
        const dist = Math.random() * VILLAGE_RADIUS;
        const wx = nearestVillage.x + Math.cos(angle) * dist;
        const wz = nearestVillage.z + Math.sin(angle) * dist;
        const gy = this.world.getHeightAt(Math.floor(wx), Math.floor(wz));
        if (gy < 5 || gy > 120) return;

        const villager = new Animal(AnimalType.VILLAGER, wx, gy, wz);
        this.villagers.push(villager);
        this.scene.add(villager.group);
    }

    _removeVillager(index) {
        const villager = this.villagers[index];
        this.scene.remove(villager.group);
        villager.dispose();
        this.villagers.splice(index, 1);
    }

    _removeAnimal(index) {
        const animal = this.animals[index];
        this.scene.remove(animal.group);
        animal.dispose();
        this.animals.splice(index, 1);
    }

    _removeMob(index) {
        const mob = this.mobs[index];
        this.scene.remove(mob.group);
        mob.dispose();
        this.mobs.splice(index, 1);
    }

    get count() {
        return this.animals.length;
    }

    get mobCount() {
        return this.mobs.length;
    }

    get villagerCount() {
        return this.villagers.length;
    }
}
