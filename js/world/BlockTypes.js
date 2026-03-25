// Block & item type definitions
// Colors in 0-1 range

export const BlockType = {
    AIR: 0,
    GRASS: 1,
    DIRT: 2,
    STONE: 3,
    WOOD: 4,
    LEAVES: 5,
    SAND: 6,
    WATER: 7,
    BEDROCK: 8,
    PLANKS: 9,
    COBBLESTONE: 10,
    BRICK: 11,
    GLASS: 12,
    IRON_ORE: 13,
    GOLD_ORE: 14,
    DIAMOND_ORE: 15,
    COAL_ORE: 16,
    SNOW: 17,
    ICE: 18,
    CLAY: 19,
    GRAVEL: 20,
    MOSSY_STONE: 21,
    OBSIDIAN: 22,
    TNT: 23,
    BOOKSHELF: 24,
    WOOL_WHITE: 25,
    WOOL_RED: 26,
    WOOL_BLUE: 27,
    WOOL_GREEN: 28,
    WOOL_YELLOW: 29,
    BED: 30,
    CHEST: 31,
    TORCH_BLOCK: 32,
    STAIRS_OAK: 33,
    STAIRS_COBBLE: 34,
    STAIRS_DARK_OAK: 35,
    DARK_OAK_PLANKS: 36,
    DARK_OAK_WOOD: 37,
    CARPET_RED: 38,
    BANNER_ILLAGER: 39,
};

// Item IDs start at 100 to not clash with blocks
export const ItemType = {
    STICK: 100,
    WOODEN_PICKAXE: 101,
    STONE_PICKAXE: 102,
    IRON_PICKAXE: 103,
    WOODEN_SWORD: 104,
    STONE_SWORD: 105,
    IRON_SWORD: 106,
    WOODEN_AXE: 107,
    WOODEN_SHOVEL: 108,
    COAL: 109,
    IRON_INGOT: 110,
    GOLD_INGOT: 111,
    DIAMOND: 112,
    TORCH: 113,
    APPLE: 114,
    BREAD: 115,
    COOKIE: 116,
    BANANA: 117,
    MANGO: 118,
    CAKE: 119,
    POTATO: 120,
    CARROT: 121,
    BEETROOT: 122,
    RAW_CHICKEN: 123,
    COOKED_CHICKEN: 124,
    RAW_MUTTON: 125,
    COOKED_MUTTON: 126,
    RAW_STEAK: 127,
    COOKED_STEAK: 128,
    BONE: 129,
    BOW: 130,
    ROTTEN_FLESH: 131,
    STRING: 132,
    RAW_PORKCHOP: 133,
    COOKED_PORKCHOP: 134,
    LEATHER: 135,
    // Full weapon tiers
    DIAMOND_SWORD: 136,
    GOLD_SWORD: 137,
    STONE_AXE: 138,
    IRON_AXE: 139,
    DIAMOND_AXE: 140,
    GOLD_AXE: 141,
    STONE_SHOVEL: 142,
    IRON_SHOVEL: 143,
    DIAMOND_SHOVEL: 144,
    GOLD_SHOVEL: 145,
    DIAMOND_PICKAXE: 146,
    GOLD_PICKAXE: 147,
    TRIDENT: 148,
    SPEAR: 149,
    IRON_SPEAR: 150,
    DIAMOND_SPEAR: 151,
    ARROW: 152,
};

export const BlockDefs = {
    [BlockType.AIR]: { name: 'Air', solid: false, transparent: true, colors: null },
    [BlockType.GRASS]: {
        name: 'Grass', solid: true, transparent: false,
        colors: { top: [0.36, 0.67, 0.24], side: [0.44, 0.33, 0.18], bottom: [0.44, 0.33, 0.18] },
    },
    [BlockType.DIRT]: {
        name: 'Dirt', solid: true, transparent: false,
        colors: { top: [0.44, 0.33, 0.18], side: [0.44, 0.33, 0.18], bottom: [0.44, 0.33, 0.18] },
    },
    [BlockType.STONE]: {
        name: 'Stone', solid: true, transparent: false,
        colors: { top: [0.5, 0.5, 0.5], side: [0.5, 0.5, 0.5], bottom: [0.5, 0.5, 0.5] },
    },
    [BlockType.WOOD]: {
        name: 'Wood', solid: true, transparent: false,
        colors: { top: [0.55, 0.38, 0.18], side: [0.40, 0.26, 0.13], bottom: [0.55, 0.38, 0.18] },
    },
    [BlockType.LEAVES]: {
        name: 'Leaves', solid: true, transparent: false,
        colors: { top: [0.22, 0.50, 0.15], side: [0.20, 0.45, 0.13], bottom: [0.18, 0.40, 0.12] },
    },
    [BlockType.SAND]: {
        name: 'Sand', solid: true, transparent: false,
        colors: { top: [0.86, 0.82, 0.60], side: [0.82, 0.78, 0.56], bottom: [0.78, 0.74, 0.52] },
    },
    [BlockType.WATER]: {
        name: 'Water', solid: false, transparent: true,
        colors: { top: [0.20, 0.40, 0.80], side: [0.20, 0.40, 0.80], bottom: [0.20, 0.40, 0.80] },
    },
    [BlockType.BEDROCK]: {
        name: 'Bedrock', solid: true, transparent: false,
        colors: { top: [0.2, 0.2, 0.2], side: [0.2, 0.2, 0.2], bottom: [0.2, 0.2, 0.2] },
    },
    [BlockType.PLANKS]: {
        name: 'Planks', solid: true, transparent: false,
        colors: { top: [0.65, 0.50, 0.28], side: [0.65, 0.50, 0.28], bottom: [0.65, 0.50, 0.28] },
    },
    [BlockType.COBBLESTONE]: {
        name: 'Cobblestone', solid: true, transparent: false,
        colors: { top: [0.45, 0.45, 0.45], side: [0.42, 0.42, 0.42], bottom: [0.40, 0.40, 0.40] },
    },
    [BlockType.BRICK]: {
        name: 'Brick', solid: true, transparent: false,
        colors: { top: [0.60, 0.30, 0.25], side: [0.58, 0.28, 0.22], bottom: [0.55, 0.26, 0.20] },
    },
    [BlockType.GLASS]: {
        name: 'Glass', solid: true, transparent: true,
        colors: { top: [0.75, 0.85, 0.90], side: [0.75, 0.85, 0.90], bottom: [0.75, 0.85, 0.90] },
    },
    [BlockType.IRON_ORE]: {
        name: 'Iron Ore', solid: true, transparent: false,
        colors: { top: [0.55, 0.48, 0.42], side: [0.55, 0.48, 0.42], bottom: [0.50, 0.45, 0.40] },
    },
    [BlockType.GOLD_ORE]: {
        name: 'Gold Ore', solid: true, transparent: false,
        colors: { top: [0.55, 0.52, 0.30], side: [0.55, 0.52, 0.30], bottom: [0.50, 0.48, 0.28] },
    },
    [BlockType.DIAMOND_ORE]: {
        name: 'Diamond Ore', solid: true, transparent: false,
        colors: { top: [0.45, 0.55, 0.60], side: [0.45, 0.55, 0.60], bottom: [0.42, 0.52, 0.58] },
    },
    [BlockType.COAL_ORE]: {
        name: 'Coal Ore', solid: true, transparent: false,
        colors: { top: [0.35, 0.35, 0.35], side: [0.32, 0.32, 0.32], bottom: [0.30, 0.30, 0.30] },
    },
    [BlockType.SNOW]: {
        name: 'Snow', solid: true, transparent: false,
        colors: { top: [0.95, 0.95, 0.98], side: [0.90, 0.90, 0.93], bottom: [0.85, 0.85, 0.88] },
    },
    [BlockType.ICE]: {
        name: 'Ice', solid: true, transparent: true,
        colors: { top: [0.65, 0.80, 0.92], side: [0.60, 0.75, 0.88], bottom: [0.55, 0.70, 0.85] },
    },
    [BlockType.CLAY]: {
        name: 'Clay', solid: true, transparent: false,
        colors: { top: [0.62, 0.58, 0.55], side: [0.60, 0.56, 0.53], bottom: [0.58, 0.54, 0.50] },
    },
    [BlockType.GRAVEL]: {
        name: 'Gravel', solid: true, transparent: false,
        colors: { top: [0.52, 0.50, 0.48], side: [0.50, 0.48, 0.46], bottom: [0.48, 0.46, 0.44] },
    },
    [BlockType.MOSSY_STONE]: {
        name: 'Mossy Stone', solid: true, transparent: false,
        colors: { top: [0.38, 0.48, 0.35], side: [0.36, 0.45, 0.33], bottom: [0.40, 0.42, 0.38] },
    },
    [BlockType.OBSIDIAN]: {
        name: 'Obsidian', solid: true, transparent: false,
        colors: { top: [0.10, 0.08, 0.15], side: [0.08, 0.06, 0.12], bottom: [0.06, 0.04, 0.10] },
    },
    [BlockType.TNT]: {
        name: 'TNT', solid: true, transparent: false,
        colors: { top: [0.80, 0.20, 0.15], side: [0.75, 0.18, 0.12], bottom: [0.50, 0.30, 0.20] },
    },
    [BlockType.BOOKSHELF]: {
        name: 'Bookshelf', solid: true, transparent: false,
        colors: { top: [0.60, 0.45, 0.25], side: [0.50, 0.35, 0.20], bottom: [0.60, 0.45, 0.25] },
    },
    [BlockType.WOOL_WHITE]: {
        name: 'White Wool', solid: true, transparent: false,
        colors: { top: [0.90, 0.90, 0.90], side: [0.88, 0.88, 0.88], bottom: [0.85, 0.85, 0.85] },
    },
    [BlockType.WOOL_RED]: {
        name: 'Red Wool', solid: true, transparent: false,
        colors: { top: [0.75, 0.20, 0.18], side: [0.70, 0.18, 0.15], bottom: [0.65, 0.15, 0.12] },
    },
    [BlockType.WOOL_BLUE]: {
        name: 'Blue Wool', solid: true, transparent: false,
        colors: { top: [0.20, 0.30, 0.75], side: [0.18, 0.28, 0.70], bottom: [0.15, 0.25, 0.65] },
    },
    [BlockType.WOOL_GREEN]: {
        name: 'Green Wool', solid: true, transparent: false,
        colors: { top: [0.25, 0.60, 0.22], side: [0.22, 0.55, 0.20], bottom: [0.20, 0.50, 0.18] },
    },
    [BlockType.WOOL_YELLOW]: {
        name: 'Yellow Wool', solid: true, transparent: false,
        colors: { top: [0.85, 0.80, 0.25], side: [0.80, 0.75, 0.22], bottom: [0.75, 0.70, 0.20] },
    },
    [BlockType.BED]: {
        name: 'Bed', solid: true, transparent: false,
        colors: { top: [0.75, 0.15, 0.15], side: [0.55, 0.30, 0.15], bottom: [0.55, 0.30, 0.15] },
    },
    [BlockType.CHEST]: {
        name: 'Chest', solid: true, transparent: false,
        colors: { top: [0.55, 0.38, 0.18], side: [0.50, 0.33, 0.15], bottom: [0.45, 0.28, 0.12] },
    },
    [BlockType.TORCH_BLOCK]: {
        name: 'Torch', solid: false, transparent: true,
        colors: { top: [0.9, 0.7, 0.2], side: [0.55, 0.38, 0.15], bottom: [0.55, 0.38, 0.15] },
    },
    [BlockType.STAIRS_OAK]: {
        name: 'Oak Stairs', solid: true, transparent: false,
        colors: { top: [0.65, 0.45, 0.20], side: [0.60, 0.40, 0.18], bottom: [0.55, 0.35, 0.15] },
    },
    [BlockType.STAIRS_COBBLE]: {
        name: 'Cobble Stairs', solid: true, transparent: false,
        colors: { top: [0.55, 0.55, 0.55], side: [0.50, 0.50, 0.50], bottom: [0.45, 0.45, 0.45] },
    },
    [BlockType.STAIRS_DARK_OAK]: {
        name: 'Dark Oak Stairs', solid: true, transparent: false,
        colors: { top: [0.30, 0.18, 0.08], side: [0.25, 0.15, 0.06], bottom: [0.22, 0.12, 0.05] },
    },
    [BlockType.DARK_OAK_PLANKS]: {
        name: 'Dark Oak Planks', solid: true, transparent: false,
        colors: { top: [0.30, 0.18, 0.08], side: [0.28, 0.16, 0.07], bottom: [0.25, 0.14, 0.06] },
    },
    [BlockType.DARK_OAK_WOOD]: {
        name: 'Dark Oak Wood', solid: true, transparent: false,
        colors: { top: [0.22, 0.14, 0.06], side: [0.20, 0.12, 0.05], bottom: [0.18, 0.10, 0.04] },
    },
    [BlockType.CARPET_RED]: {
        name: 'Red Carpet', solid: false, transparent: true,
        colors: { top: [0.70, 0.10, 0.10], side: [0.60, 0.08, 0.08], bottom: [0.55, 0.06, 0.06] },
    },
    [BlockType.BANNER_ILLAGER]: {
        name: 'Illager Banner', solid: false, transparent: true,
        colors: { top: [0.50, 0.50, 0.50], side: [0.15, 0.15, 0.15], bottom: [0.10, 0.10, 0.10] },
    },
};

// Item definitions (not placeable as blocks, used as tools/materials)
export const ItemDefs = {
    [ItemType.STICK]: {
        name: 'Stick', color: '#8B6914', symbol: '/',
        category: 'material',
    },
    // ---- SWORDS ----
    [ItemType.WOODEN_SWORD]: {
        name: 'Wood Sword', color: '#8B6914', symbol: '\u2694',
        category: 'weapon', damage: 4,
    },
    [ItemType.STONE_SWORD]: {
        name: 'Stone Sword', color: '#808080', symbol: '\u2694',
        category: 'weapon', damage: 5,
    },
    [ItemType.IRON_SWORD]: {
        name: 'Iron Sword', color: '#C0C0C0', symbol: '\u2694',
        category: 'weapon', damage: 6,
    },
    [ItemType.GOLD_SWORD]: {
        name: 'Gold Sword', color: '#FFD700', symbol: '\u2694',
        category: 'weapon', damage: 5,
    },
    [ItemType.DIAMOND_SWORD]: {
        name: 'Diamond Sword', color: '#5CE6E6', symbol: '\u2694',
        category: 'weapon', damage: 8,
    },
    // ---- AXES ----
    [ItemType.WOODEN_AXE]: {
        name: 'Wood Axe', color: '#8B6914', symbol: '\u2692',
        category: 'weapon', damage: 3,
    },
    [ItemType.STONE_AXE]: {
        name: 'Stone Axe', color: '#808080', symbol: '\u2692',
        category: 'weapon', damage: 4,
    },
    [ItemType.IRON_AXE]: {
        name: 'Iron Axe', color: '#C0C0C0', symbol: '\u2692',
        category: 'weapon', damage: 5,
    },
    [ItemType.GOLD_AXE]: {
        name: 'Gold Axe', color: '#FFD700', symbol: '\u2692',
        category: 'weapon', damage: 4,
    },
    [ItemType.DIAMOND_AXE]: {
        name: 'Diamond Axe', color: '#5CE6E6', symbol: '\u2692',
        category: 'weapon', damage: 7,
    },
    // ---- PICKAXES ----
    [ItemType.WOODEN_PICKAXE]: {
        name: 'Wood Pickaxe', color: '#8B6914', symbol: '\u26CF',
        category: 'tool', damage: 2,
    },
    [ItemType.STONE_PICKAXE]: {
        name: 'Stone Pickaxe', color: '#808080', symbol: '\u26CF',
        category: 'tool', damage: 3,
    },
    [ItemType.IRON_PICKAXE]: {
        name: 'Iron Pickaxe', color: '#C0C0C0', symbol: '\u26CF',
        category: 'tool', damage: 4,
    },
    [ItemType.GOLD_PICKAXE]: {
        name: 'Gold Pickaxe', color: '#FFD700', symbol: '\u26CF',
        category: 'tool', damage: 3,
    },
    [ItemType.DIAMOND_PICKAXE]: {
        name: 'Diamond Pickaxe', color: '#5CE6E6', symbol: '\u26CF',
        category: 'tool', damage: 5,
    },
    // ---- SHOVELS ----
    [ItemType.WOODEN_SHOVEL]: {
        name: 'Wood Shovel', color: '#8B6914', symbol: '\u2E15',
        category: 'tool', damage: 1,
    },
    [ItemType.STONE_SHOVEL]: {
        name: 'Stone Shovel', color: '#808080', symbol: '\u2E15',
        category: 'tool', damage: 2,
    },
    [ItemType.IRON_SHOVEL]: {
        name: 'Iron Shovel', color: '#C0C0C0', symbol: '\u2E15',
        category: 'tool', damage: 3,
    },
    [ItemType.GOLD_SHOVEL]: {
        name: 'Gold Shovel', color: '#FFD700', symbol: '\u2E15',
        category: 'tool', damage: 2,
    },
    [ItemType.DIAMOND_SHOVEL]: {
        name: 'Diamond Shovel', color: '#5CE6E6', symbol: '\u2E15',
        category: 'tool', damage: 4,
    },
    // ---- TRIDENT ----
    [ItemType.TRIDENT]: {
        name: 'Trident', color: '#44AAAA', symbol: '\u03C8',
        category: 'weapon', damage: 9,
    },
    // ---- SPEARS ----
    [ItemType.SPEAR]: {
        name: 'Wood Spear', color: '#8B6914', symbol: '\u2191',
        category: 'weapon', damage: 5,
    },
    [ItemType.IRON_SPEAR]: {
        name: 'Iron Spear', color: '#C0C0C0', symbol: '\u2191',
        category: 'weapon', damage: 7,
    },
    [ItemType.DIAMOND_SPEAR]: {
        name: 'Diamond Spear', color: '#5CE6E6', symbol: '\u2191',
        category: 'weapon', damage: 10,
    },
    [ItemType.COAL]: {
        name: 'Coal', color: '#2a2a2a', symbol: '*',
        category: 'material',
    },
    [ItemType.IRON_INGOT]: {
        name: 'Iron Ingot', color: '#C0C0C0', symbol: '=',
        category: 'material',
    },
    [ItemType.GOLD_INGOT]: {
        name: 'Gold Ingot', color: '#FFD700', symbol: '=',
        category: 'material',
    },
    [ItemType.DIAMOND]: {
        name: 'Diamond', color: '#5CE6E6', symbol: '*',
        category: 'material',
    },
    [ItemType.TORCH]: {
        name: 'Torch', color: '#FFaa22', symbol: 'i',
        category: 'material',
    },
    [ItemType.APPLE]: {
        name: 'Apple', color: '#DD2222', symbol: 'o',
        category: 'food',
    },
    [ItemType.BREAD]: {
        name: 'Bread', color: '#C8A24C', symbol: '~',
        category: 'food',
    },
    [ItemType.COOKIE]: {
        name: 'Cookie', color: '#C49A3C', symbol: '@',
        category: 'food',
    },
    [ItemType.BANANA]: {
        name: 'Banana', color: '#FFE135', symbol: ')',
        category: 'food',
    },
    [ItemType.MANGO]: {
        name: 'Mango', color: '#FF8C00', symbol: 'o',
        category: 'food',
    },
    [ItemType.CAKE]: {
        name: 'Cake', color: '#F5DEB3', symbol: '#',
        category: 'food',
    },
    [ItemType.POTATO]: {
        name: 'Potato', color: '#C4A35A', symbol: 'o',
        category: 'food',
    },
    [ItemType.CARROT]: {
        name: 'Carrot', color: '#ED7014', symbol: '\\',
        category: 'food',
    },
    [ItemType.BEETROOT]: {
        name: 'Beetroot', color: '#8B0045', symbol: 'o',
        category: 'food',
    },
    [ItemType.RAW_CHICKEN]: {
        name: 'Raw Chicken', color: '#FFAAAA', symbol: 'n',
        category: 'food',
    },
    [ItemType.COOKED_CHICKEN]: {
        name: 'Cooked Chicken', color: '#CC8844', symbol: 'n',
        category: 'food',
    },
    [ItemType.RAW_MUTTON]: {
        name: 'Raw Mutton', color: '#DD7777', symbol: 'm',
        category: 'food',
    },
    [ItemType.COOKED_MUTTON]: {
        name: 'Cooked Mutton', color: '#AA5533', symbol: 'm',
        category: 'food',
    },
    [ItemType.RAW_STEAK]: {
        name: 'Raw Steak', color: '#CC4444', symbol: 'M',
        category: 'food',
    },
    [ItemType.COOKED_STEAK]: {
        name: 'Cooked Steak', color: '#8B4513', symbol: 'M',
        category: 'food',
    },
    [ItemType.BONE]: {
        name: 'Bone', color: '#E8E0D0', symbol: '|',
        category: 'material',
    },
    [ItemType.BOW]: {
        name: 'Bow', color: '#8B6914', symbol: 'D',
        category: 'weapon', damage: 6,
    },
    [ItemType.ARROW]: {
        name: 'Arrow', color: '#8B6914', symbol: '\u2192',
        category: 'material',
    },
    [ItemType.ROTTEN_FLESH]: {
        name: 'Rotten Flesh', color: '#8B5A2B', symbol: '~',
        category: 'food',
    },
    [ItemType.STRING]: {
        name: 'String', color: '#CCCCCC', symbol: '~',
        category: 'material',
    },
    [ItemType.RAW_PORKCHOP]: {
        name: 'Raw Porkchop', color: '#EEAAAA', symbol: 'n',
        category: 'food',
    },
    [ItemType.COOKED_PORKCHOP]: {
        name: 'Cooked Porkchop', color: '#CC7744', symbol: 'n',
        category: 'food',
    },
    [ItemType.LEATHER]: {
        name: 'Leather', color: '#8B5E3C', symbol: '#',
        category: 'material',
    },
};

// Helper: get def for any ID (block or item)
export function getItemDef(id) {
    if (id === null || id === undefined) return null;
    if (BlockDefs[id]) return BlockDefs[id];
    if (ItemDefs[id]) return ItemDefs[id];
    return null;
}

// Helper: get weapon/tool damage (returns 0 if not a weapon)
export function getWeaponDamage(id) {
    if (id === null || id === undefined) return 0;
    const def = ItemDefs[id];
    return (def && def.damage) ? def.damage : 0;
}

// Helper: is this ID a block that can be placed?
export function isPlaceable(id) {
    return id !== null && id !== undefined && id < 100 && id !== BlockType.AIR && BlockDefs[id] !== undefined;
}

// Block drop table: what item(s) drop when a block is broken in survival
// { id: item/block id, count: number, chance: 0-1 }
export const BLOCK_DROPS = {
    [BlockType.GRASS]:       [{ id: BlockType.DIRT, count: 1 }],
    [BlockType.DIRT]:        [{ id: BlockType.DIRT, count: 1 }],
    [BlockType.STONE]:       [{ id: BlockType.COBBLESTONE, count: 1 }],
    [BlockType.WOOD]:        [{ id: BlockType.WOOD, count: 1 }],
    [BlockType.LEAVES]:      [{ id: BlockType.LEAVES, count: 1 }, { id: ItemType.STICK, count: 1, chance: 0.2 }, { id: ItemType.APPLE, count: 1, chance: 0.05 }],
    [BlockType.SAND]:        [{ id: BlockType.SAND, count: 1 }],
    [BlockType.PLANKS]:      [{ id: BlockType.PLANKS, count: 1 }],
    [BlockType.COBBLESTONE]: [{ id: BlockType.COBBLESTONE, count: 1 }],
    [BlockType.BRICK]:       [{ id: BlockType.BRICK, count: 1 }],
    [BlockType.GLASS]:       [], // glass breaks, drops nothing
    [BlockType.IRON_ORE]:    [{ id: ItemType.IRON_INGOT, count: 1 }],
    [BlockType.GOLD_ORE]:    [{ id: ItemType.GOLD_INGOT, count: 1 }],
    [BlockType.DIAMOND_ORE]: [{ id: ItemType.DIAMOND, count: 1 }],
    [BlockType.COAL_ORE]:    [{ id: ItemType.COAL, count: 1 }],
    [BlockType.SNOW]:        [{ id: BlockType.SNOW, count: 1 }],
    [BlockType.ICE]:         [{ id: BlockType.ICE, count: 1 }],
    [BlockType.CLAY]:        [{ id: BlockType.CLAY, count: 1 }],
    [BlockType.GRAVEL]:      [{ id: BlockType.GRAVEL, count: 1 }],
    [BlockType.MOSSY_STONE]: [{ id: BlockType.MOSSY_STONE, count: 1 }],
    [BlockType.OBSIDIAN]:    [{ id: BlockType.OBSIDIAN, count: 1 }],
    [BlockType.TNT]:         [{ id: BlockType.TNT, count: 1 }],
    [BlockType.BOOKSHELF]:   [{ id: BlockType.PLANKS, count: 3 }],
    [BlockType.WOOL_WHITE]:  [{ id: BlockType.WOOL_WHITE, count: 1 }],
    [BlockType.WOOL_RED]:    [{ id: BlockType.WOOL_RED, count: 1 }],
    [BlockType.WOOL_BLUE]:   [{ id: BlockType.WOOL_BLUE, count: 1 }],
    [BlockType.WOOL_GREEN]:  [{ id: BlockType.WOOL_GREEN, count: 1 }],
    [BlockType.WOOL_YELLOW]: [{ id: BlockType.WOOL_YELLOW, count: 1 }],
    [BlockType.BED]: [{ id: BlockType.BED, count: 1 }],
    [BlockType.CHEST]: [{ id: BlockType.CHEST, count: 1 }],
    [BlockType.TORCH_BLOCK]: [{ id: BlockType.TORCH_BLOCK, count: 1 }],
    [BlockType.STAIRS_OAK]: [{ id: BlockType.STAIRS_OAK, count: 1 }],
    [BlockType.STAIRS_COBBLE]: [{ id: BlockType.STAIRS_COBBLE, count: 1 }],
    [BlockType.STAIRS_DARK_OAK]: [{ id: BlockType.STAIRS_DARK_OAK, count: 1 }],
    [BlockType.DARK_OAK_PLANKS]: [{ id: BlockType.DARK_OAK_PLANKS, count: 1 }],
    [BlockType.DARK_OAK_WOOD]: [{ id: BlockType.DARK_OAK_WOOD, count: 1 }],
    [BlockType.CARPET_RED]: [{ id: BlockType.CARPET_RED, count: 1 }],
    [BlockType.BANNER_ILLAGER]: [{ id: BlockType.BANNER_ILLAGER, count: 1 }],
};

// All placeable block types for the hotbar
export const HOTBAR_BLOCKS = [
    BlockType.GRASS,
    BlockType.DIRT,
    BlockType.STONE,
    BlockType.WOOD,
    BlockType.LEAVES,
    BlockType.SAND,
    BlockType.PLANKS,
    BlockType.COBBLESTONE,
    BlockType.BRICK,
];

// Inventory categories for the creative inventory tabs
export const INVENTORY_CATEGORIES = {
    'Building': [
        BlockType.GRASS, BlockType.DIRT, BlockType.STONE, BlockType.COBBLESTONE,
        BlockType.PLANKS, BlockType.WOOD, BlockType.BRICK, BlockType.SAND,
        BlockType.GRAVEL, BlockType.CLAY, BlockType.SNOW, BlockType.ICE,
        BlockType.OBSIDIAN, BlockType.BEDROCK, BlockType.GLASS,
        BlockType.BOOKSHELF, BlockType.MOSSY_STONE,
        BlockType.DARK_OAK_PLANKS, BlockType.DARK_OAK_WOOD,
        BlockType.STAIRS_OAK, BlockType.STAIRS_COBBLE, BlockType.STAIRS_DARK_OAK,
    ],
    'Decoration': [
        BlockType.WOOL_WHITE, BlockType.WOOL_RED, BlockType.WOOL_BLUE,
        BlockType.WOOL_GREEN, BlockType.WOOL_YELLOW, BlockType.LEAVES,
        BlockType.TNT, BlockType.WATER, BlockType.BED, BlockType.CHEST,
        BlockType.TORCH_BLOCK, BlockType.CARPET_RED, BlockType.BANNER_ILLAGER,
    ],
    'Ores': [
        BlockType.COAL_ORE, BlockType.IRON_ORE, BlockType.GOLD_ORE,
        BlockType.DIAMOND_ORE,
    ],
    'Weapons': [
        ItemType.WOODEN_SWORD, ItemType.STONE_SWORD, ItemType.IRON_SWORD,
        ItemType.GOLD_SWORD, ItemType.DIAMOND_SWORD,
        ItemType.WOODEN_AXE, ItemType.STONE_AXE, ItemType.IRON_AXE,
        ItemType.GOLD_AXE, ItemType.DIAMOND_AXE,
        ItemType.SPEAR, ItemType.IRON_SPEAR, ItemType.DIAMOND_SPEAR,
        ItemType.TRIDENT, ItemType.BOW, ItemType.ARROW,
    ],
    'Tools': [
        ItemType.WOODEN_PICKAXE, ItemType.STONE_PICKAXE, ItemType.IRON_PICKAXE,
        ItemType.GOLD_PICKAXE, ItemType.DIAMOND_PICKAXE,
        ItemType.WOODEN_SHOVEL, ItemType.STONE_SHOVEL, ItemType.IRON_SHOVEL,
        ItemType.GOLD_SHOVEL, ItemType.DIAMOND_SHOVEL,
    ],
    'Materials': [
        ItemType.STICK, ItemType.COAL, ItemType.IRON_INGOT,
        ItemType.GOLD_INGOT, ItemType.DIAMOND, ItemType.TORCH, ItemType.BONE,
        ItemType.STRING, ItemType.LEATHER,
    ],
    'Food': [
        ItemType.APPLE, ItemType.BREAD, ItemType.COOKIE,
        ItemType.BANANA, ItemType.MANGO, ItemType.CAKE,
        ItemType.POTATO, ItemType.CARROT, ItemType.BEETROOT,
        ItemType.RAW_CHICKEN, ItemType.COOKED_CHICKEN,
        ItemType.RAW_MUTTON, ItemType.COOKED_MUTTON,
        ItemType.RAW_PORKCHOP, ItemType.COOKED_PORKCHOP,
        ItemType.RAW_STEAK, ItemType.COOKED_STEAK,
        ItemType.ROTTEN_FLESH,
    ],
};
