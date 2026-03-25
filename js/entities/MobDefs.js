// Hostile mob definitions: body parts, colors, sizes, behavior
import { ItemType, BlockType } from '../world/BlockTypes.js';

export const MobType = {
    ZOMBIE: 'zombie',
    SKELETON: 'skeleton',
    SPIDER: 'spider',
    CREEPER: 'creeper',
    PILLAGER: 'pillager',
    VINDICATOR: 'vindicator',
    EVOKER: 'evoker',
    VEX: 'vex',
};

export const MobDefs = {
    [MobType.ZOMBIE]: {
        name: 'Zombie',
        speed: 1.8,
        chaseSpeed: 3.0,
        bodyHeight: 1.8,
        damage: 3,
        health: 20,
        aggroRange: 5,
        attackRange: 1.5,
        attackCooldown: 1.0,
        drops: [{ id: ItemType.ROTTEN_FLESH, count: 1, chance: 0.99 }],
        parts: [
            // Torso
            { name: 'body', size: [0.5, 0.65, 0.3], offset: [0, 1.15, 0], color: 0x4a7a3a },
            // Head
            { name: 'head', size: [0.45, 0.45, 0.45], offset: [0, 1.72, 0], color: 0x5a8a4a },
            // Eyes
            { name: 'eye_l', size: [0.1, 0.06, 0.04], offset: [-0.1, 1.76, 0.23], color: 0x111111 },
            { name: 'eye_r', size: [0.1, 0.06, 0.04], offset: [0.1, 1.76, 0.23], color: 0x111111 },
            // Mouth
            { name: 'mouth', size: [0.2, 0.06, 0.04], offset: [0, 1.62, 0.23], color: 0x333322 },
            // Arms - outstretched forward
            { name: 'arm_l', size: [0.2, 0.55, 0.2], offset: [-0.35, 1.2, 0.3], color: 0x4a7a3a },
            { name: 'arm_r', size: [0.2, 0.55, 0.2], offset: [0.35, 1.2, 0.3], color: 0x4a7a3a },
            // Legs
            { name: 'leg_fl', size: [0.22, 0.6, 0.22], offset: [-0.13, 0.3, 0], color: 0x2244aa },
            { name: 'leg_fr', size: [0.22, 0.6, 0.22], offset: [0.13, 0.3, 0], color: 0x2244aa },
            // Shirt torn detail
            { name: 'shirt', size: [0.52, 0.2, 0.32], offset: [0, 1.38, 0], color: 0x3a6a2a },
        ],
    },

    [MobType.SKELETON]: {
        name: 'Skeleton',
        speed: 2.0,
        chaseSpeed: 3.2,
        bodyHeight: 1.8,
        damage: 2,
        health: 16,
        aggroRange: 6,
        attackRange: 1.5,
        attackCooldown: 1.2,
        drops: [{ id: ItemType.BONE, count: 1, chance: 0.99 }, { id: ItemType.BOW, count: 1, chance: 0.75 }],
        parts: [
            // Torso (thin ribcage)
            { name: 'body', size: [0.4, 0.6, 0.2], offset: [0, 1.15, 0], color: 0xddddcc },
            // Ribs
            { name: 'rib1', size: [0.38, 0.04, 0.18], offset: [0, 1.35, 0], color: 0xccccbb },
            { name: 'rib2', size: [0.36, 0.04, 0.16], offset: [0, 1.25, 0], color: 0xccccbb },
            { name: 'rib3', size: [0.34, 0.04, 0.14], offset: [0, 1.15, 0], color: 0xccccbb },
            // Head (skull)
            { name: 'head', size: [0.42, 0.42, 0.42], offset: [0, 1.7, 0], color: 0xeeeedd },
            // Eyes (dark hollow sockets)
            { name: 'eye_l', size: [0.1, 0.1, 0.05], offset: [-0.09, 1.74, 0.2], color: 0x111111 },
            { name: 'eye_r', size: [0.1, 0.1, 0.05], offset: [0.09, 1.74, 0.2], color: 0x111111 },
            // Jaw
            { name: 'jaw', size: [0.3, 0.08, 0.2], offset: [0, 1.52, 0.05], color: 0xddddcc },
            // Arms (bony thin)
            { name: 'arm_l', size: [0.12, 0.55, 0.12], offset: [-0.28, 1.15, 0], color: 0xddddcc },
            { name: 'arm_r', size: [0.12, 0.55, 0.12], offset: [0.28, 1.15, 0], color: 0xddddcc },
            // Legs (bony thin)
            { name: 'leg_fl', size: [0.14, 0.6, 0.14], offset: [-0.1, 0.3, 0], color: 0xddddcc },
            { name: 'leg_fr', size: [0.14, 0.6, 0.14], offset: [0.1, 0.3, 0], color: 0xddddcc },
        ],
    },

    [MobType.SPIDER]: {
        name: 'Spider',
        speed: 2.5,
        chaseSpeed: 4.0,
        bodyHeight: 0.65,
        damage: 2,
        health: 16,
        aggroRange: 7,
        attackRange: 1.8,
        attackCooldown: 0.8,
        drops: [{ id: ItemType.STRING, count: 2, chance: 1.0 }],
        parts: [
            // Abdomen (back)
            { name: 'body', size: [0.6, 0.45, 0.7], offset: [0, 0.4, -0.25], color: 0x333333 },
            // Thorax (front)
            { name: 'thorax', size: [0.5, 0.35, 0.4], offset: [0, 0.38, 0.25], color: 0x3a3a3a },
            // Head
            { name: 'head', size: [0.4, 0.3, 0.3], offset: [0, 0.4, 0.52], color: 0x2a2a2a },
            // Eyes (8 red eyes, 4 main ones visible)
            { name: 'eye_l1', size: [0.08, 0.08, 0.04], offset: [-0.1, 0.48, 0.68], color: 0xcc0000 },
            { name: 'eye_r1', size: [0.08, 0.08, 0.04], offset: [0.1, 0.48, 0.68], color: 0xcc0000 },
            { name: 'eye_l2', size: [0.06, 0.06, 0.04], offset: [-0.16, 0.44, 0.67], color: 0xaa0000 },
            { name: 'eye_r2', size: [0.06, 0.06, 0.04], offset: [0.16, 0.44, 0.67], color: 0xaa0000 },
            // Fangs
            { name: 'fang_l', size: [0.04, 0.1, 0.04], offset: [-0.06, 0.28, 0.66], color: 0xccccaa },
            { name: 'fang_r', size: [0.04, 0.1, 0.04], offset: [0.06, 0.28, 0.66], color: 0xccccaa },
            // Legs (8 legs, 4 per side)
            { name: 'leg_fl', size: [0.6, 0.06, 0.06], offset: [-0.48, 0.35, 0.3], color: 0x2a2a2a },
            { name: 'leg_fr', size: [0.6, 0.06, 0.06], offset: [0.48, 0.35, 0.3], color: 0x2a2a2a },
            { name: 'leg_ml', size: [0.65, 0.06, 0.06], offset: [-0.52, 0.35, 0.1], color: 0x2a2a2a },
            { name: 'leg_mr', size: [0.65, 0.06, 0.06], offset: [0.52, 0.35, 0.1], color: 0x2a2a2a },
            { name: 'leg_bl', size: [0.6, 0.06, 0.06], offset: [-0.48, 0.35, -0.1], color: 0x2a2a2a },
            { name: 'leg_br', size: [0.6, 0.06, 0.06], offset: [0.48, 0.35, -0.1], color: 0x2a2a2a },
            { name: 'leg_bbl', size: [0.55, 0.06, 0.06], offset: [-0.45, 0.35, -0.3], color: 0x2a2a2a },
            { name: 'leg_bbr', size: [0.55, 0.06, 0.06], offset: [0.45, 0.35, -0.3], color: 0x2a2a2a },
        ],
    },

    [MobType.CREEPER]: {
        name: 'Creeper',
        speed: 1.5,
        chaseSpeed: 2.8,
        bodyHeight: 1.5,
        damage: 10,
        health: 20,
        aggroRange: 4,
        attackRange: 2.5,
        attackCooldown: 0, // explodes instead
        fuseTime: 1.5,     // seconds before exploding
        drops: [{ id: ItemType.COAL, count: 2, chance: 0.5 }],
        parts: [
            // Body (tall and thin)
            { name: 'body', size: [0.45, 0.75, 0.3], offset: [0, 0.95, 0], color: 0x55aa44 },
            // Head
            { name: 'head', size: [0.45, 0.45, 0.45], offset: [0, 1.55, 0], color: 0x66bb55 },
            // Face (dark sad/angry expression)
            { name: 'eye_l', size: [0.08, 0.12, 0.04], offset: [-0.1, 1.62, 0.23], color: 0x111111 },
            { name: 'eye_r', size: [0.08, 0.12, 0.04], offset: [0.1, 1.62, 0.23], color: 0x111111 },
            { name: 'mouth_t', size: [0.12, 0.04, 0.04], offset: [0, 1.5, 0.23], color: 0x111111 },
            { name: 'mouth_b', size: [0.2, 0.08, 0.04], offset: [0, 1.44, 0.23], color: 0x111111 },
            // Spots/texture
            { name: 'spot1', size: [0.15, 0.15, 0.01], offset: [0.12, 1.05, 0.16], color: 0x44993a },
            { name: 'spot2', size: [0.12, 0.12, 0.01], offset: [-0.1, 0.85, 0.16], color: 0x44993a },
            // 4 short legs
            { name: 'leg_fl', size: [0.2, 0.4, 0.15], offset: [-0.12, 0.2, 0.08], color: 0x55aa44 },
            { name: 'leg_fr', size: [0.2, 0.4, 0.15], offset: [0.12, 0.2, 0.08], color: 0x55aa44 },
            { name: 'leg_bl', size: [0.2, 0.4, 0.15], offset: [-0.12, 0.2, -0.08], color: 0x55aa44 },
            { name: 'leg_br', size: [0.2, 0.4, 0.15], offset: [0.12, 0.2, -0.08], color: 0x55aa44 },
        ],
    },
    // ---- ILLAGER MOBS (Woodland Mansion) ----

    [MobType.PILLAGER]: {
        name: 'Pillager',
        speed: 2.0,
        chaseSpeed: 3.5,
        bodyHeight: 1.9,
        damage: 4,
        health: 24,
        aggroRange: 7,
        attackRange: 1.8,
        attackCooldown: 1.2,
        mansionMob: true,
        drops: [
            { id: ItemType.ARROW, count: 3, chance: 0.8 },
            { id: ItemType.BOW, count: 1, chance: 0.3 },
        ],
        parts: [
            // Gray tunic body
            { name: 'body', size: [0.5, 0.65, 0.3], offset: [0, 1.15, 0], color: 0x555566 },
            { name: 'robe', size: [0.52, 0.35, 0.32], offset: [0, 0.72, 0], color: 0x444455 },
            // Head (gray skin with big nose like villager)
            { name: 'head', size: [0.42, 0.42, 0.42], offset: [0, 1.68, 0], color: 0xC8B496 },
            { name: 'nose', size: [0.1, 0.15, 0.12], offset: [0, 1.62, 0.25], color: 0xB8A486 },
            // Dark eyebrows (angry look)
            { name: 'brow_l', size: [0.12, 0.04, 0.04], offset: [-0.1, 1.8, 0.22], color: 0x333333 },
            { name: 'brow_r', size: [0.12, 0.04, 0.04], offset: [0.1, 1.8, 0.22], color: 0x333333 },
            { name: 'eye_l', size: [0.08, 0.06, 0.04], offset: [-0.1, 1.72, 0.22], color: 0x444444 },
            { name: 'eye_r', size: [0.08, 0.06, 0.04], offset: [0.1, 1.72, 0.22], color: 0x444444 },
            // Hood/cap
            { name: 'hood', size: [0.46, 0.1, 0.46], offset: [0, 1.92, 0], color: 0x333344 },
            // Arms holding crossbow
            { name: 'arm_l', size: [0.18, 0.5, 0.18], offset: [-0.34, 1.12, 0.08], color: 0x555566 },
            { name: 'arm_r', size: [0.18, 0.5, 0.18], offset: [0.34, 1.12, 0.08], color: 0x555566 },
            // Crossbow in hands
            { name: 'crossbow', size: [0.08, 0.3, 0.4], offset: [0.34, 0.95, 0.28], color: 0x6B4226 },
            // Legs
            { name: 'leg_fl', size: [0.18, 0.5, 0.18], offset: [-0.12, 0.25, 0], color: 0x444455 },
            { name: 'leg_fr', size: [0.18, 0.5, 0.18], offset: [0.12, 0.25, 0], color: 0x444455 },
        ],
    },

    [MobType.VINDICATOR]: {
        name: 'Vindicator',
        speed: 2.2,
        chaseSpeed: 4.0,
        bodyHeight: 1.9,
        damage: 7,
        health: 24,
        aggroRange: 6,
        attackRange: 2.0,
        attackCooldown: 0.8,
        mansionMob: true,
        drops: [
            { id: ItemType.IRON_AXE, count: 1, chance: 0.4 },
            { id: ItemType.DIAMOND, count: 1, chance: 0.1 },
        ],
        parts: [
            // Dark gray tunic
            { name: 'body', size: [0.5, 0.65, 0.3], offset: [0, 1.15, 0], color: 0x3a3a4a },
            { name: 'robe', size: [0.52, 0.35, 0.32], offset: [0, 0.72, 0], color: 0x2a2a3a },
            // Head
            { name: 'head', size: [0.42, 0.42, 0.42], offset: [0, 1.68, 0], color: 0xC8B496 },
            { name: 'nose', size: [0.1, 0.15, 0.12], offset: [0, 1.62, 0.25], color: 0xB8A486 },
            // Angry brows
            { name: 'brow_l', size: [0.12, 0.05, 0.04], offset: [-0.1, 1.8, 0.22], color: 0x222222 },
            { name: 'brow_r', size: [0.12, 0.05, 0.04], offset: [0.1, 1.8, 0.22], color: 0x222222 },
            { name: 'eye_l', size: [0.08, 0.06, 0.04], offset: [-0.1, 1.72, 0.22], color: 0x444444 },
            { name: 'eye_r', size: [0.08, 0.06, 0.04], offset: [0.1, 1.72, 0.22], color: 0x444444 },
            // Arms — right arm raised with axe
            { name: 'arm_l', size: [0.18, 0.5, 0.18], offset: [-0.34, 1.12, 0], color: 0x3a3a4a },
            { name: 'arm_r', size: [0.18, 0.55, 0.18], offset: [0.34, 1.15, 0.05], color: 0x3a3a4a },
            // Iron axe
            { name: 'axe_handle', size: [0.06, 0.5, 0.06], offset: [0.34, 1.4, 0.2], color: 0x8B6914 },
            { name: 'axe_blade', size: [0.2, 0.2, 0.04], offset: [0.44, 1.55, 0.2], color: 0xaaaaaa },
            // Legs
            { name: 'leg_fl', size: [0.18, 0.5, 0.18], offset: [-0.12, 0.25, 0], color: 0x2a2a3a },
            { name: 'leg_fr', size: [0.18, 0.5, 0.18], offset: [0.12, 0.25, 0], color: 0x2a2a3a },
        ],
    },

    [MobType.EVOKER]: {
        name: 'Evoker',
        speed: 1.5,
        chaseSpeed: 2.5,
        bodyHeight: 1.9,
        damage: 6,
        health: 24,
        aggroRange: 7,
        attackRange: 5,
        attackCooldown: 2.5,
        mansionMob: true,
        drops: [
            { id: ItemType.GOLD_INGOT, count: 1, chance: 1.0 },
        ],
        parts: [
            // Dark robes (distinguished from other illagers)
            { name: 'body', size: [0.5, 0.65, 0.3], offset: [0, 1.15, 0], color: 0x1a1a2a },
            { name: 'robe', size: [0.54, 0.4, 0.34], offset: [0, 0.7, 0], color: 0x111122 },
            // Gold trim on robe
            { name: 'trim', size: [0.55, 0.04, 0.35], offset: [0, 0.92, 0], color: 0xccaa33 },
            // Head
            { name: 'head', size: [0.42, 0.42, 0.42], offset: [0, 1.68, 0], color: 0xC8B496 },
            { name: 'nose', size: [0.1, 0.15, 0.12], offset: [0, 1.62, 0.25], color: 0xB8A486 },
            // Glowing eyes (evoker has magic)
            { name: 'eye_l', size: [0.08, 0.06, 0.04], offset: [-0.1, 1.72, 0.22], color: 0x33ff33 },
            { name: 'eye_r', size: [0.08, 0.06, 0.04], offset: [0.1, 1.72, 0.22], color: 0x33ff33 },
            { name: 'brow_l', size: [0.12, 0.04, 0.04], offset: [-0.1, 1.8, 0.22], color: 0x111111 },
            { name: 'brow_r', size: [0.12, 0.04, 0.04], offset: [0.1, 1.8, 0.22], color: 0x111111 },
            // Hood
            { name: 'hood', size: [0.48, 0.14, 0.48], offset: [0, 1.92, 0], color: 0x111122 },
            // Arms raised (casting spell)
            { name: 'arm_l', size: [0.18, 0.5, 0.18], offset: [-0.34, 1.2, 0.1], color: 0x1a1a2a },
            { name: 'arm_r', size: [0.18, 0.5, 0.18], offset: [0.34, 1.2, 0.1], color: 0x1a1a2a },
            // Magic particles in hands (small glowing cubes)
            { name: 'magic_l', size: [0.1, 0.1, 0.1], offset: [-0.34, 0.92, 0.18], color: 0x55ff55 },
            { name: 'magic_r', size: [0.1, 0.1, 0.1], offset: [0.34, 0.92, 0.18], color: 0x55ff55 },
            // Legs
            { name: 'leg_fl', size: [0.18, 0.5, 0.18], offset: [-0.12, 0.25, 0], color: 0x111122 },
            { name: 'leg_fr', size: [0.18, 0.5, 0.18], offset: [0.12, 0.25, 0], color: 0x111122 },
        ],
    },

    [MobType.VEX]: {
        name: 'Vex',
        speed: 3.5,
        chaseSpeed: 5.0,
        bodyHeight: 0.7,
        damage: 5,
        health: 14,
        aggroRange: 7,
        attackRange: 1.5,
        attackCooldown: 1.0,
        mansionMob: true,
        flying: true,
        flyHeight: 2.5,
        drops: [],
        parts: [
            // Small ghostly body (translucent blue-white)
            { name: 'body', size: [0.25, 0.35, 0.15], offset: [0, 0.4, 0], color: 0x8899cc },
            // Head (large relative to body)
            { name: 'head', size: [0.3, 0.3, 0.3], offset: [0, 0.75, 0], color: 0xaabbdd },
            // Red angry eyes
            { name: 'eye_l', size: [0.06, 0.06, 0.03], offset: [-0.08, 0.78, 0.16], color: 0xff3333 },
            { name: 'eye_r', size: [0.06, 0.06, 0.03], offset: [0.08, 0.78, 0.16], color: 0xff3333 },
            // Translucent wings
            { name: 'wing_l', size: [0.25, 0.3, 0.04], offset: [-0.22, 0.55, -0.05], color: 0xccddff },
            { name: 'wing_r', size: [0.25, 0.3, 0.04], offset: [0.22, 0.55, -0.05], color: 0xccddff },
            // Arms with sword
            { name: 'arm_l', size: [0.08, 0.25, 0.08], offset: [-0.16, 0.35, 0], color: 0x8899cc },
            { name: 'arm_r', size: [0.08, 0.25, 0.08], offset: [0.16, 0.35, 0], color: 0x8899cc },
            // Iron sword in right hand
            { name: 'sword', size: [0.04, 0.3, 0.04], offset: [0.16, 0.15, 0.06], color: 0xcccccc },
            { name: 'sword_guard', size: [0.1, 0.04, 0.04], offset: [0.16, 0.22, 0.06], color: 0x8B6914 },
        ],
    },
};

// Regular hostile mob spawn weights (night / low light)
export const MOB_SPAWN_TABLE = [
    { type: MobType.ZOMBIE, weight: 30 },
    { type: MobType.SKELETON, weight: 25 },
    { type: MobType.SPIDER, weight: 25 },
    { type: MobType.CREEPER, weight: 20 },
];

// Mansion mob spawn table
export const MANSION_MOB_TABLE = [
    { type: MobType.PILLAGER, weight: 25 },
    { type: MobType.VINDICATOR, weight: 30 },
    { type: MobType.EVOKER, weight: 15 },
    { type: MobType.VEX, weight: 10 },
];
