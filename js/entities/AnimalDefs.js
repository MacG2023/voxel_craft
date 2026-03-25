// Animal definitions: body parts, colors, sizes, behavior
// All measurements in blocks (1 block = 1 unit)
// Parts are boxes: [width, height, depth] positioned relative to body center

export const AnimalType = {
    SHEEP: 'sheep',
    CAT: 'cat',
    DOG: 'dog',
    PIG: 'pig',
    COW: 'cow',
    CHICKEN: 'chicken',
    HORSE: 'horse',
    MULE: 'mule',
    BEE: 'bee',
    FROG: 'frog',
    FOX: 'fox',
    VILLAGER: 'villager',
    FISH: 'fish',
    SHARK: 'shark',
    WHALE: 'whale',
    DOLPHIN: 'dolphin',
    ORCA: 'orca',
};

// Import item types for drops
import { ItemType, BlockType } from '../world/BlockTypes.js';

// Body part: { size: [w,h,d], offset: [x,y,z], color: hex, name }
// offset is from the entity origin (ground center)

export const AnimalDefs = {
    [AnimalType.SHEEP]: {
        name: 'Sheep',
        speed: 1.2,
        health: 8,
        bodyHeight: 0.85,
        drops: [{ id: ItemType.RAW_MUTTON, count: 2 }, { id: BlockType.WOOL_WHITE, count: 1 }],
        parts: [
            { name: 'body', size: [0.7, 0.6, 1.0], offset: [0, 0.65, 0], color: 0xeeeeee },
            { name: 'head', size: [0.4, 0.4, 0.4], offset: [0, 1.0, 0.6], color: 0xcccccc },
            { name: 'snout', size: [0.25, 0.2, 0.15], offset: [0, 0.88, 0.85], color: 0xddbbaa },
            { name: 'leg_fl', size: [0.15, 0.45, 0.15], offset: [-0.2, 0.22, 0.3], color: 0xddbbaa },
            { name: 'leg_fr', size: [0.15, 0.45, 0.15], offset: [0.2, 0.22, 0.3], color: 0xddbbaa },
            { name: 'leg_bl', size: [0.15, 0.45, 0.15], offset: [-0.2, 0.22, -0.3], color: 0xddbbaa },
            { name: 'leg_br', size: [0.15, 0.45, 0.15], offset: [0.2, 0.22, -0.3], color: 0xddbbaa },
        ],
    },

    [AnimalType.CAT]: {
        name: 'Cat',
        speed: 2.0,
        health: 6,
        bodyHeight: 0.55,
        drops: [],
        parts: [
            { name: 'body', size: [0.35, 0.3, 0.7], offset: [0, 0.45, 0], color: 0xdd8833 },
            { name: 'head', size: [0.35, 0.3, 0.3], offset: [0, 0.65, 0.42], color: 0xdd8833 },
            { name: 'ear_l', size: [0.08, 0.12, 0.06], offset: [-0.12, 0.85, 0.45], color: 0xcc7722 },
            { name: 'ear_r', size: [0.08, 0.12, 0.06], offset: [0.12, 0.85, 0.45], color: 0xcc7722 },
            { name: 'nose', size: [0.08, 0.06, 0.05], offset: [0, 0.62, 0.6], color: 0xff8899 },
            { name: 'tail', size: [0.08, 0.08, 0.5], offset: [0, 0.6, -0.45], color: 0xdd8833 },
            { name: 'leg_fl', size: [0.1, 0.3, 0.1], offset: [-0.1, 0.15, 0.22], color: 0xeeaa55 },
            { name: 'leg_fr', size: [0.1, 0.3, 0.1], offset: [0.1, 0.15, 0.22], color: 0xeeaa55 },
            { name: 'leg_bl', size: [0.1, 0.3, 0.1], offset: [-0.1, 0.15, -0.22], color: 0xeeaa55 },
            { name: 'leg_br', size: [0.1, 0.3, 0.1], offset: [0.1, 0.15, -0.22], color: 0xeeaa55 },
        ],
    },

    [AnimalType.DOG]: {
        name: 'Dog',
        speed: 2.2,
        health: 8,
        bodyHeight: 0.65,
        drops: [],
        parts: [
            { name: 'body', size: [0.4, 0.35, 0.75], offset: [0, 0.52, 0], color: 0xaa7744 },
            { name: 'head', size: [0.38, 0.35, 0.35], offset: [0, 0.72, 0.48], color: 0xbb8855 },
            { name: 'snout', size: [0.2, 0.18, 0.2], offset: [0, 0.65, 0.72], color: 0xccaa88 },
            { name: 'nose', size: [0.08, 0.06, 0.04], offset: [0, 0.68, 0.83], color: 0x222222 },
            { name: 'ear_l', size: [0.12, 0.2, 0.08], offset: [-0.15, 0.88, 0.52], color: 0x886633 },
            { name: 'ear_r', size: [0.12, 0.2, 0.08], offset: [0.15, 0.88, 0.52], color: 0x886633 },
            { name: 'tail', size: [0.08, 0.3, 0.08], offset: [0, 0.72, -0.4], color: 0xaa7744 },
            { name: 'leg_fl', size: [0.12, 0.38, 0.12], offset: [-0.12, 0.19, 0.25], color: 0xbb8855 },
            { name: 'leg_fr', size: [0.12, 0.38, 0.12], offset: [0.12, 0.19, 0.25], color: 0xbb8855 },
            { name: 'leg_bl', size: [0.12, 0.38, 0.12], offset: [-0.12, 0.19, -0.25], color: 0xbb8855 },
            { name: 'leg_br', size: [0.12, 0.38, 0.12], offset: [0.12, 0.19, -0.25], color: 0xbb8855 },
        ],
    },

    [AnimalType.PIG]: {
        name: 'Pig',
        speed: 1.3,
        health: 10,
        bodyHeight: 0.7,
        drops: [{ id: ItemType.RAW_PORKCHOP, count: 2 }],
        parts: [
            { name: 'body', size: [0.6, 0.5, 0.8], offset: [0, 0.55, 0], color: 0xee9999 },
            { name: 'head', size: [0.45, 0.4, 0.4], offset: [0, 0.75, 0.52], color: 0xeeaaaa },
            { name: 'snout', size: [0.22, 0.18, 0.12], offset: [0, 0.68, 0.76], color: 0xffbbbb },
            { name: 'ear_l', size: [0.12, 0.1, 0.08], offset: [-0.16, 0.98, 0.52], color: 0xdd8888 },
            { name: 'ear_r', size: [0.12, 0.1, 0.08], offset: [0.16, 0.98, 0.52], color: 0xdd8888 },
            { name: 'leg_fl', size: [0.15, 0.35, 0.15], offset: [-0.18, 0.17, 0.25], color: 0xeeaaaa },
            { name: 'leg_fr', size: [0.15, 0.35, 0.15], offset: [0.18, 0.17, 0.25], color: 0xeeaaaa },
            { name: 'leg_bl', size: [0.15, 0.35, 0.15], offset: [-0.18, 0.17, -0.25], color: 0xeeaaaa },
            { name: 'leg_br', size: [0.15, 0.35, 0.15], offset: [0.18, 0.17, -0.25], color: 0xeeaaaa },
        ],
    },

    [AnimalType.COW]: {
        name: 'Cow',
        speed: 1.0,
        health: 10,
        bodyHeight: 1.0,
        drops: [{ id: ItemType.RAW_STEAK, count: 3 }],
        parts: [
            { name: 'body', size: [0.7, 0.6, 1.1], offset: [0, 0.8, 0], color: 0x664433 },
            { name: 'belly', size: [0.6, 0.4, 0.8], offset: [0, 0.65, 0], color: 0xeeeeee },
            { name: 'head', size: [0.45, 0.45, 0.4], offset: [0, 1.1, 0.65], color: 0x554433 },
            { name: 'snout', size: [0.3, 0.2, 0.12], offset: [0, 1.0, 0.88], color: 0xddccbb },
            { name: 'horn_l', size: [0.06, 0.15, 0.06], offset: [-0.18, 1.4, 0.65], color: 0xeeeecc },
            { name: 'horn_r', size: [0.06, 0.15, 0.06], offset: [0.18, 1.4, 0.65], color: 0xeeeecc },
            { name: 'leg_fl', size: [0.15, 0.55, 0.15], offset: [-0.22, 0.27, 0.35], color: 0x554433 },
            { name: 'leg_fr', size: [0.15, 0.55, 0.15], offset: [0.22, 0.27, 0.35], color: 0x554433 },
            { name: 'leg_bl', size: [0.15, 0.55, 0.15], offset: [-0.22, 0.27, -0.35], color: 0x554433 },
            { name: 'leg_br', size: [0.15, 0.55, 0.15], offset: [0.22, 0.27, -0.35], color: 0x554433 },
        ],
    },

    [AnimalType.CHICKEN]: {
        name: 'Chicken',
        speed: 1.5,
        health: 4,
        bodyHeight: 0.55,
        drops: [{ id: ItemType.RAW_CHICKEN, count: 1 }],
        parts: [
            { name: 'body', size: [0.35, 0.3, 0.4], offset: [0, 0.4, 0], color: 0xeeeeee },
            { name: 'head', size: [0.22, 0.22, 0.22], offset: [0, 0.7, 0.25], color: 0xeeeeee },
            { name: 'beak', size: [0.1, 0.06, 0.12], offset: [0, 0.66, 0.42], color: 0xee8800 },
            { name: 'comb', size: [0.04, 0.1, 0.1], offset: [0, 0.84, 0.28], color: 0xdd2222 },
            { name: 'wattle', size: [0.06, 0.08, 0.04], offset: [0, 0.6, 0.38], color: 0xdd2222 },
            { name: 'wing_l', size: [0.05, 0.2, 0.3], offset: [-0.2, 0.42, -0.02], color: 0xdddddd },
            { name: 'wing_r', size: [0.05, 0.2, 0.3], offset: [0.2, 0.42, -0.02], color: 0xdddddd },
            { name: 'leg_l', size: [0.06, 0.2, 0.06], offset: [-0.08, 0.1, 0.02], color: 0xee8800 },
            { name: 'leg_r', size: [0.06, 0.2, 0.06], offset: [0.08, 0.1, 0.02], color: 0xee8800 },
            { name: 'tail', size: [0.1, 0.2, 0.12], offset: [0, 0.55, -0.25], color: 0xddddcc },
        ],
    },

    [AnimalType.HORSE]: {
        name: 'Horse',
        speed: 3.0,
        health: 15,
        bodyHeight: 1.3,
        drops: [{ id: ItemType.LEATHER, count: 2, chance: 0.95 }],
        parts: [
            { name: 'body', size: [0.65, 0.6, 1.3], offset: [0, 1.0, 0], color: 0x884422 },
            { name: 'neck', size: [0.3, 0.6, 0.3], offset: [0, 1.35, 0.6], color: 0x884422 },
            { name: 'head', size: [0.3, 0.35, 0.55], offset: [0, 1.55, 0.85], color: 0x995533 },
            { name: 'snout', size: [0.22, 0.2, 0.2], offset: [0, 1.42, 1.12], color: 0xaa7755 },
            { name: 'ear_l', size: [0.06, 0.14, 0.06], offset: [-0.1, 1.78, 0.85], color: 0x884422 },
            { name: 'ear_r', size: [0.06, 0.14, 0.06], offset: [0.1, 1.78, 0.85], color: 0x884422 },
            { name: 'mane', size: [0.06, 0.35, 0.5], offset: [0, 1.52, 0.45], color: 0x332211 },
            { name: 'tail', size: [0.08, 0.5, 0.08], offset: [0, 0.95, -0.7], color: 0x332211 },
            { name: 'leg_fl', size: [0.15, 0.7, 0.15], offset: [-0.2, 0.35, 0.45], color: 0x884422 },
            { name: 'leg_fr', size: [0.15, 0.7, 0.15], offset: [0.2, 0.35, 0.45], color: 0x884422 },
            { name: 'leg_bl', size: [0.15, 0.7, 0.15], offset: [-0.2, 0.35, -0.45], color: 0x884422 },
            { name: 'leg_br', size: [0.15, 0.7, 0.15], offset: [0.2, 0.35, -0.45], color: 0x884422 },
        ],
    },

    [AnimalType.MULE]: {
        name: 'Mule',
        speed: 2.5,
        health: 15,
        bodyHeight: 1.2,
        drops: [],
        parts: [
            { name: 'body', size: [0.6, 0.55, 1.2], offset: [0, 0.95, 0], color: 0x7a6652 },
            { name: 'neck', size: [0.28, 0.55, 0.28], offset: [0, 1.28, 0.55], color: 0x7a6652 },
            { name: 'head', size: [0.28, 0.35, 0.5], offset: [0, 1.48, 0.78], color: 0x8a7662 },
            { name: 'snout', size: [0.2, 0.18, 0.18], offset: [0, 1.36, 1.05], color: 0x9a8672 },
            { name: 'ear_l', size: [0.07, 0.22, 0.07], offset: [-0.1, 1.75, 0.78], color: 0x6a5642 },
            { name: 'ear_r', size: [0.07, 0.22, 0.07], offset: [0.1, 1.75, 0.78], color: 0x6a5642 },
            { name: 'mane', size: [0.05, 0.2, 0.35], offset: [0, 1.42, 0.42], color: 0x332211 },
            { name: 'tail', size: [0.07, 0.4, 0.07], offset: [0, 0.9, -0.65], color: 0x332211 },
            { name: 'leg_fl', size: [0.14, 0.65, 0.14], offset: [-0.18, 0.32, 0.4], color: 0x7a6652 },
            { name: 'leg_fr', size: [0.14, 0.65, 0.14], offset: [0.18, 0.32, 0.4], color: 0x7a6652 },
            { name: 'leg_bl', size: [0.14, 0.65, 0.14], offset: [-0.18, 0.32, -0.4], color: 0x7a6652 },
            { name: 'leg_br', size: [0.14, 0.65, 0.14], offset: [0.18, 0.32, -0.4], color: 0x7a6652 },
        ],
    },

    [AnimalType.BEE]: {
        name: 'Bee',
        speed: 2.5,
        health: 3,
        bodyHeight: 0.35,
        drops: [],
        flying: true,
        flyHeight: 2.5,
        parts: [
            { name: 'body', size: [0.2, 0.18, 0.3], offset: [0, 0, 0], color: 0xeecc00 },
            { name: 'stripe1', size: [0.21, 0.06, 0.08], offset: [0, 0, 0.02], color: 0x222222 },
            { name: 'stripe2', size: [0.21, 0.06, 0.08], offset: [0, 0, -0.1], color: 0x222222 },
            { name: 'head', size: [0.16, 0.14, 0.1], offset: [0, 0.02, 0.2], color: 0xeecc00 },
            { name: 'eye_l', size: [0.04, 0.05, 0.03], offset: [-0.06, 0.05, 0.26], color: 0x222222 },
            { name: 'eye_r', size: [0.04, 0.05, 0.03], offset: [0.06, 0.05, 0.26], color: 0x222222 },
            { name: 'wing_l', size: [0.18, 0.02, 0.15], offset: [-0.14, 0.1, 0.02], color: 0xccddff },
            { name: 'wing_r', size: [0.18, 0.02, 0.15], offset: [0.14, 0.1, 0.02], color: 0xccddff },
            { name: 'stinger', size: [0.04, 0.04, 0.08], offset: [0, -0.02, -0.18], color: 0x111111 },
        ],
    },

    [AnimalType.FROG]: {
        name: 'Frog',
        speed: 1.8,
        health: 4,
        bodyHeight: 0.35,
        drops: [],
        parts: [
            { name: 'body', size: [0.35, 0.2, 0.35], offset: [0, 0.2, 0], color: 0x44aa33 },
            { name: 'head', size: [0.38, 0.2, 0.2], offset: [0, 0.3, 0.22], color: 0x55bb44 },
            { name: 'eye_l', size: [0.1, 0.12, 0.1], offset: [-0.14, 0.42, 0.25], color: 0xeeff00 },
            { name: 'eye_r', size: [0.1, 0.12, 0.1], offset: [0.14, 0.42, 0.25], color: 0xeeff00 },
            { name: 'pupil_l', size: [0.04, 0.06, 0.04], offset: [-0.14, 0.44, 0.31], color: 0x111111 },
            { name: 'pupil_r', size: [0.04, 0.06, 0.04], offset: [0.14, 0.44, 0.31], color: 0x111111 },
            { name: 'leg_fl', size: [0.1, 0.12, 0.15], offset: [-0.2, 0.06, 0.15], color: 0x44aa33 },
            { name: 'leg_fr', size: [0.1, 0.12, 0.15], offset: [0.2, 0.06, 0.15], color: 0x44aa33 },
            { name: 'leg_bl', size: [0.12, 0.1, 0.25], offset: [-0.2, 0.08, -0.18], color: 0x44aa33 },
            { name: 'leg_br', size: [0.12, 0.1, 0.25], offset: [0.2, 0.08, -0.18], color: 0x44aa33 },
        ],
    },

    [AnimalType.FOX]: {
        name: 'Fox',
        speed: 2.8,
        health: 8,
        bodyHeight: 0.6,
        drops: [{ id: ItemType.RAW_MUTTON, count: 1 }],
        parts: [
            { name: 'body', size: [0.35, 0.3, 0.7], offset: [0, 0.48, 0], color: 0xdd6622 },
            { name: 'head', size: [0.35, 0.28, 0.32], offset: [0, 0.62, 0.44], color: 0xdd6622 },
            { name: 'snout', size: [0.16, 0.14, 0.22], offset: [0, 0.55, 0.66], color: 0xeeeeee },
            { name: 'nose', size: [0.06, 0.05, 0.04], offset: [0, 0.58, 0.78], color: 0x222222 },
            { name: 'ear_l', size: [0.1, 0.18, 0.06], offset: [-0.12, 0.82, 0.48], color: 0xdd6622 },
            { name: 'ear_r', size: [0.1, 0.18, 0.06], offset: [0.12, 0.82, 0.48], color: 0xdd6622 },
            { name: 'ear_tip_l', size: [0.06, 0.06, 0.04], offset: [-0.12, 0.92, 0.48], color: 0x222222 },
            { name: 'ear_tip_r', size: [0.06, 0.06, 0.04], offset: [0.12, 0.92, 0.48], color: 0x222222 },
            { name: 'chest', size: [0.3, 0.2, 0.25], offset: [0, 0.42, 0.28], color: 0xeeeeee },
            { name: 'tail', size: [0.12, 0.12, 0.45], offset: [0, 0.52, -0.52], color: 0xdd6622 },
            { name: 'tail_tip', size: [0.1, 0.1, 0.12], offset: [0, 0.52, -0.78], color: 0xeeeeee },
            { name: 'leg_fl', size: [0.1, 0.32, 0.1], offset: [-0.1, 0.16, 0.2], color: 0x222222 },
            { name: 'leg_fr', size: [0.1, 0.32, 0.1], offset: [0.1, 0.16, 0.2], color: 0x222222 },
            { name: 'leg_bl', size: [0.1, 0.32, 0.1], offset: [-0.1, 0.16, -0.2], color: 0x222222 },
            { name: 'leg_br', size: [0.1, 0.32, 0.1], offset: [0.1, 0.16, -0.2], color: 0x222222 },
        ],
    },

    [AnimalType.VILLAGER]: {
        name: 'Villager',
        speed: 1.0,
        health: 20,
        bodyHeight: 1.8,
        drops: [{ id: ItemType.BREAD, count: 1, chance: 0.5 }, { id: ItemType.APPLE, count: 1, chance: 0.3 }],
        villagerOnly: true, // only spawns in villages
        parts: [
            // Body (brown robe)
            { name: 'body', size: [0.5, 0.65, 0.3], offset: [0, 1.15, 0], color: 0x8B6914 },
            // Robe bottom
            { name: 'robe', size: [0.52, 0.35, 0.32], offset: [0, 0.72, 0], color: 0x7a5c12 },
            // Head
            { name: 'head', size: [0.42, 0.42, 0.42], offset: [0, 1.68, 0], color: 0xDDB88C },
            // Big nose
            { name: 'nose', size: [0.1, 0.15, 0.12], offset: [0, 1.62, 0.25], color: 0xCCA87A },
            // Eyes
            { name: 'eye_l', size: [0.08, 0.06, 0.04], offset: [-0.1, 1.72, 0.22], color: 0x3a6622 },
            { name: 'eye_r', size: [0.08, 0.06, 0.04], offset: [0.1, 1.72, 0.22], color: 0x3a6622 },
            // Eyebrows
            { name: 'brow_l', size: [0.1, 0.03, 0.04], offset: [-0.1, 1.78, 0.22], color: 0x5a4020 },
            { name: 'brow_r', size: [0.1, 0.03, 0.04], offset: [0.1, 1.78, 0.22], color: 0x5a4020 },
            // Hood/hat
            { name: 'hood', size: [0.46, 0.12, 0.46], offset: [0, 1.92, 0], color: 0x7a5c12 },
            // Arms (crossed/at sides)
            { name: 'arm_l', size: [0.18, 0.5, 0.18], offset: [-0.34, 1.12, 0], color: 0x8B6914 },
            { name: 'arm_r', size: [0.18, 0.5, 0.18], offset: [0.34, 1.12, 0], color: 0x8B6914 },
            // Legs (hidden by robe, but needed for walking animation)
            { name: 'leg_fl', size: [0.18, 0.5, 0.18], offset: [-0.12, 0.25, 0], color: 0x6a4c10 },
            { name: 'leg_fr', size: [0.18, 0.5, 0.18], offset: [0.12, 0.25, 0], color: 0x6a4c10 },
        ],
    },
    // ---- AQUATIC ANIMALS ----

    [AnimalType.FISH]: {
        name: 'Fish',
        speed: 2.0,
        health: 3,
        bodyHeight: 0.25,
        aquatic: true,
        swimDepth: 2,
        drops: [{ id: ItemType.RAW_CHICKEN, count: 1 }], // raw fish placeholder
        parts: [
            { name: 'body', size: [0.12, 0.18, 0.4], offset: [0, 0, 0], color: 0xee8833 },
            { name: 'head', size: [0.1, 0.14, 0.1], offset: [0, 0.01, 0.22], color: 0xdd7722 },
            { name: 'eye_l', size: [0.03, 0.04, 0.03], offset: [-0.06, 0.04, 0.24], color: 0x111111 },
            { name: 'eye_r', size: [0.03, 0.04, 0.03], offset: [0.06, 0.04, 0.24], color: 0x111111 },
            { name: 'tail', size: [0.02, 0.16, 0.12], offset: [0, 0.01, -0.28], color: 0xff9944 },
            { name: 'fin_top', size: [0.02, 0.08, 0.15], offset: [0, 0.12, -0.02], color: 0xdd7722 },
            { name: 'fin_l', size: [0.1, 0.02, 0.08], offset: [-0.08, -0.04, 0.08], color: 0xee8833 },
            { name: 'fin_r', size: [0.1, 0.02, 0.08], offset: [0.08, -0.04, 0.08], color: 0xee8833 },
        ],
    },

    [AnimalType.SHARK]: {
        name: 'Shark',
        speed: 3.5,
        health: 25,
        bodyHeight: 0.8,
        aquatic: true,
        swimDepth: 4,
        hostile: true,
        detectRange: 12,
        attackDamage: 4,
        drops: [{ id: ItemType.BONE, count: 2 }],
        parts: [
            // Main body — sleek gray torpedo
            { name: 'body', size: [0.5, 0.45, 1.8], offset: [0, 0, 0], color: 0x667788 },
            { name: 'belly', size: [0.4, 0.2, 1.5], offset: [0, -0.12, 0], color: 0xcccccc },
            // Head / snout
            { name: 'head', size: [0.38, 0.35, 0.5], offset: [0, 0.02, 1.0], color: 0x778899 },
            { name: 'snout', size: [0.25, 0.2, 0.3], offset: [0, -0.03, 1.3], color: 0x8899aa },
            // Jaw
            { name: 'jaw', size: [0.2, 0.06, 0.2], offset: [0, -0.14, 1.2], color: 0xdddddd },
            // Eyes
            { name: 'eye_l', size: [0.06, 0.06, 0.06], offset: [-0.2, 0.08, 1.05], color: 0x111111 },
            { name: 'eye_r', size: [0.06, 0.06, 0.06], offset: [0.2, 0.08, 1.05], color: 0x111111 },
            // Dorsal fin (iconic top fin)
            { name: 'fin_top', size: [0.06, 0.45, 0.35], offset: [0, 0.4, 0.1], color: 0x556677 },
            // Pectoral fins (side fins)
            { name: 'fin_l', size: [0.5, 0.04, 0.3], offset: [-0.35, -0.1, 0.4], color: 0x667788 },
            { name: 'fin_r', size: [0.5, 0.04, 0.3], offset: [0.35, -0.1, 0.4], color: 0x667788 },
            // Tail fin
            { name: 'tail', size: [0.06, 0.5, 0.25], offset: [0, 0.1, -1.05], color: 0x667788 },
            // Lower tail lobe
            { name: 'tail_low', size: [0.05, 0.25, 0.15], offset: [0, -0.15, -1.0], color: 0x667788 },
        ],
    },

    [AnimalType.WHALE]: {
        name: 'Whale',
        speed: 1.5,
        health: 80,
        bodyHeight: 2.5,
        aquatic: true,
        swimDepth: 8,
        drops: [{ id: ItemType.BONE, count: 5 }],
        parts: [
            // Massive body
            { name: 'body', size: [2.0, 1.8, 4.5], offset: [0, 0, 0], color: 0x334466 },
            { name: 'belly', size: [1.6, 0.8, 3.5], offset: [0, -0.5, 0], color: 0x889aaa },
            // Head
            { name: 'head', size: [1.8, 1.5, 1.5], offset: [0, 0, 2.5], color: 0x3a5070 },
            // Jaw grooves (baleen whale look)
            { name: 'jaw', size: [1.4, 0.5, 1.2], offset: [0, -0.7, 2.3], color: 0x7a8a9a },
            // Eyes (small for such a big creature)
            { name: 'eye_l', size: [0.12, 0.1, 0.1], offset: [-0.9, 0.2, 2.8], color: 0x111122 },
            { name: 'eye_r', size: [0.12, 0.1, 0.1], offset: [0.9, 0.2, 2.8], color: 0x111122 },
            // Flippers
            { name: 'fin_l', size: [1.5, 0.15, 0.7], offset: [-1.2, -0.3, 0.8], color: 0x334466 },
            { name: 'fin_r', size: [1.5, 0.15, 0.7], offset: [1.2, -0.3, 0.8], color: 0x334466 },
            // Dorsal fin (small)
            { name: 'fin_top', size: [0.12, 0.35, 0.4], offset: [0, 1.05, -0.5], color: 0x2a3a5a },
            // Tail flukes (horizontal)
            { name: 'tail', size: [2.0, 0.15, 0.8], offset: [0, 0, -2.8], color: 0x334466 },
        ],
    },

    [AnimalType.DOLPHIN]: {
        name: 'Dolphin',
        speed: 4.0,
        health: 12,
        bodyHeight: 0.6,
        aquatic: true,
        swimDepth: 3,
        drops: [{ id: ItemType.RAW_CHICKEN, count: 1 }],
        parts: [
            // Sleek body
            { name: 'body', size: [0.4, 0.35, 1.3], offset: [0, 0, 0], color: 0x6688aa },
            { name: 'belly', size: [0.3, 0.15, 1.0], offset: [0, -0.1, 0], color: 0xbbccdd },
            // Beak/snout (long, pointed)
            { name: 'head', size: [0.3, 0.28, 0.4], offset: [0, 0.02, 0.7], color: 0x7799bb },
            { name: 'snout', size: [0.15, 0.12, 0.35], offset: [0, -0.03, 1.0], color: 0x88aacc },
            // Melon (forehead bump)
            { name: 'melon', size: [0.25, 0.18, 0.2], offset: [0, 0.14, 0.75], color: 0x7799bb },
            // Eyes
            { name: 'eye_l', size: [0.05, 0.05, 0.05], offset: [-0.16, 0.06, 0.8], color: 0x111111 },
            { name: 'eye_r', size: [0.05, 0.05, 0.05], offset: [0.16, 0.06, 0.8], color: 0x111111 },
            // Dorsal fin
            { name: 'fin_top', size: [0.05, 0.3, 0.25], offset: [0, 0.3, 0], color: 0x5577aa },
            // Pectoral fins
            { name: 'fin_l', size: [0.35, 0.04, 0.18], offset: [-0.25, -0.08, 0.3], color: 0x6688aa },
            { name: 'fin_r', size: [0.35, 0.04, 0.18], offset: [0.25, -0.08, 0.3], color: 0x6688aa },
            // Tail flukes (horizontal)
            { name: 'tail', size: [0.45, 0.05, 0.2], offset: [0, 0, -0.8], color: 0x6688aa },
        ],
    },

    [AnimalType.ORCA]: {
        name: 'Orca',
        speed: 3.0,
        health: 40,
        bodyHeight: 1.2,
        aquatic: true,
        swimDepth: 5,
        hostile: true,
        detectRange: 10,
        attackDamage: 6,
        drops: [{ id: ItemType.BONE, count: 3 }],
        parts: [
            // Body — black with white patches
            { name: 'body', size: [0.8, 0.7, 2.5], offset: [0, 0, 0], color: 0x111118 },
            { name: 'belly', size: [0.65, 0.3, 2.0], offset: [0, -0.2, 0], color: 0xeeeeee },
            // White eye patch
            { name: 'patch_l', size: [0.15, 0.12, 0.18], offset: [-0.38, 0.15, 0.9], color: 0xeeeeee },
            { name: 'patch_r', size: [0.15, 0.12, 0.18], offset: [0.38, 0.15, 0.9], color: 0xeeeeee },
            // White saddle patch behind dorsal fin
            { name: 'saddle', size: [0.6, 0.2, 0.4], offset: [0, 0.25, -0.3], color: 0x888888 },
            // Head
            { name: 'head', size: [0.7, 0.55, 0.7], offset: [0, 0, 1.2], color: 0x111118 },
            { name: 'jaw', size: [0.5, 0.15, 0.5], offset: [0, -0.25, 1.2], color: 0xeeeeee },
            // Eyes
            { name: 'eye_l', size: [0.06, 0.06, 0.06], offset: [-0.35, 0.1, 1.3], color: 0x222222 },
            { name: 'eye_r', size: [0.06, 0.06, 0.06], offset: [0.35, 0.1, 1.3], color: 0x222222 },
            // Tall dorsal fin (orca signature)
            { name: 'fin_top', size: [0.08, 0.7, 0.4], offset: [0, 0.65, 0], color: 0x111118 },
            // Pectoral fins
            { name: 'fin_l', size: [0.6, 0.06, 0.3], offset: [-0.5, -0.15, 0.5], color: 0x111118 },
            { name: 'fin_r', size: [0.6, 0.06, 0.3], offset: [0.5, -0.15, 0.5], color: 0x111118 },
            // Tail flukes
            { name: 'tail', size: [0.8, 0.06, 0.35], offset: [0, 0, -1.5], color: 0x111118 },
        ],
    },
};

// Land animals spawn table (villagers excluded — they spawn in villages only)
export const SPAWN_TABLE = [
    { type: AnimalType.SHEEP, weight: 15 },
    { type: AnimalType.COW, weight: 12 },
    { type: AnimalType.PIG, weight: 12 },
    { type: AnimalType.CHICKEN, weight: 15 },
    { type: AnimalType.HORSE, weight: 6 },
    { type: AnimalType.MULE, weight: 4 },
    { type: AnimalType.DOG, weight: 8 },
    { type: AnimalType.CAT, weight: 8 },
    { type: AnimalType.FOX, weight: 6 },
    { type: AnimalType.FROG, weight: 8 },
    { type: AnimalType.BEE, weight: 6 },
];

// Aquatic animals spawn table (spawns in ocean/water)
export const AQUATIC_SPAWN_TABLE = [
    { type: AnimalType.FISH, weight: 30 },
    { type: AnimalType.DOLPHIN, weight: 12 },
    { type: AnimalType.SHARK, weight: 8 },
    { type: AnimalType.ORCA, weight: 5 },
    { type: AnimalType.WHALE, weight: 3 },
];
