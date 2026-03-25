import { BlockType, BlockDefs, ItemType, ItemDefs, getItemDef } from '../world/BlockTypes.js';

const SIZE = 32; // pixel size of each icon
const _cache = new Map();

function seededRng(seed) {
    let s = seed;
    return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

function px(ctx, x, y, r, g, b, a = 1) {
    ctx.fillStyle = `rgba(${r|0},${g|0},${b|0},${a})`;
    ctx.fillRect(x * 2, y * 2, 2, 2); // 2x scale for 16->32
}

function rect(ctx, x, y, w, h, r, g, b) {
    ctx.fillStyle = `rgb(${r|0},${g|0},${b|0})`;
    ctx.fillRect(x * 2, y * 2, w * 2, h * 2);
}

// ---- Block icon: 3D isometric cube look ----
function renderBlockIcon(ctx, topC, sideC, bottomC) {
    // Top face (lighter)
    const tr = topC[0]*255, tg = topC[1]*255, tb = topC[2]*255;
    const sr = sideC[0]*255, sg = sideC[1]*255, sb = sideC[2]*255;

    // Fill background transparent
    ctx.clearRect(0, 0, SIZE, SIZE);

    // Draw a simple 3D block (isometric-ish)
    // Top face
    rect(ctx, 2, 1, 12, 5, tr, tg, tb);
    // Highlight on top
    rect(ctx, 3, 2, 10, 1, tr*1.15, tg*1.15, tb*1.15);

    // Front face
    rect(ctx, 2, 6, 12, 8, sr, sg, sb);
    // Shade gradient on front
    rect(ctx, 2, 11, 12, 3, sr*0.85, sg*0.85, sb*0.85);

    // Right face (darker)
    rect(ctx, 12, 3, 2, 11, sr*0.7, sg*0.7, sb*0.7);

    // Top edge line
    rect(ctx, 2, 1, 12, 1, tr*0.8, tg*0.8, tb*0.8);

    // Add some pixel noise for texture
    const rng = seededRng((tr * 100 + sg * 10 + sb)|0);
    for (let y = 6; y < 14; y++) {
        for (let x = 2; x < 14; x++) {
            if (rng() < 0.15) {
                const v = (rng() - 0.5) * 25;
                px(ctx, x, y, sr+v, sg+v, sb+v);
            }
        }
    }
    for (let y = 1; y < 6; y++) {
        for (let x = 2; x < 14; x++) {
            if (rng() < 0.1) {
                const v = (rng() - 0.5) * 20;
                px(ctx, x, y, tr+v, tg+v, tb+v);
            }
        }
    }
}

// ---- Tool/Weapon icons ----
function renderSword(ctx, bladeColor, handleColor) {
    ctx.clearRect(0, 0, SIZE, SIZE);
    // Handle
    rect(ctx, 6, 11, 4, 4, handleColor[0], handleColor[1], handleColor[2]);
    // Guard
    rect(ctx, 4, 10, 8, 1, handleColor[0]*0.7, handleColor[1]*0.7, handleColor[2]*0.7);
    // Pommel
    rect(ctx, 7, 14, 2, 1, handleColor[0]*0.6, handleColor[1]*0.6, handleColor[2]*0.6);
    // Blade
    rect(ctx, 7, 2, 2, 8, bladeColor[0], bladeColor[1], bladeColor[2]);
    // Blade highlight
    rect(ctx, 8, 2, 1, 7, bladeColor[0]*1.2, bladeColor[1]*1.2, bladeColor[2]*1.2);
    // Tip
    px(ctx, 7, 1, bladeColor[0]*1.1, bladeColor[1]*1.1, bladeColor[2]*1.1);
    px(ctx, 8, 1, bladeColor[0]*1.3, bladeColor[1]*1.3, bladeColor[2]*1.3);
}

function renderAxe(ctx, headColor, handleColor) {
    ctx.clearRect(0, 0, SIZE, SIZE);
    // Handle (diagonal-ish, simplified as vertical)
    rect(ctx, 7, 5, 2, 10, handleColor[0], handleColor[1], handleColor[2]);
    // Axe head
    rect(ctx, 3, 2, 5, 5, headColor[0], headColor[1], headColor[2]);
    rect(ctx, 2, 3, 1, 3, headColor[0]*0.9, headColor[1]*0.9, headColor[2]*0.9);
    // Highlight
    rect(ctx, 4, 3, 2, 3, headColor[0]*1.2, headColor[1]*1.2, headColor[2]*1.2);
}

function renderPickaxe(ctx, headColor, handleColor) {
    ctx.clearRect(0, 0, SIZE, SIZE);
    // Handle
    rect(ctx, 7, 6, 2, 9, handleColor[0], handleColor[1], handleColor[2]);
    // Head horizontal bar
    rect(ctx, 2, 3, 12, 2, headColor[0], headColor[1], headColor[2]);
    // Points
    rect(ctx, 2, 2, 2, 1, headColor[0]*0.9, headColor[1]*0.9, headColor[2]*0.9);
    rect(ctx, 12, 2, 2, 1, headColor[0]*0.9, headColor[1]*0.9, headColor[2]*0.9);
    // Highlight
    rect(ctx, 4, 3, 8, 1, headColor[0]*1.15, headColor[1]*1.15, headColor[2]*1.15);
}

function renderShovel(ctx, headColor, handleColor) {
    ctx.clearRect(0, 0, SIZE, SIZE);
    // Handle
    rect(ctx, 7, 6, 2, 9, handleColor[0], handleColor[1], handleColor[2]);
    // Blade
    rect(ctx, 5, 1, 6, 5, headColor[0], headColor[1], headColor[2]);
    // Rounded tip
    rect(ctx, 6, 0, 4, 1, headColor[0]*1.1, headColor[1]*1.1, headColor[2]*1.1);
    // Highlight
    rect(ctx, 6, 2, 3, 3, headColor[0]*1.15, headColor[1]*1.15, headColor[2]*1.15);
}

function renderBow(ctx) {
    ctx.clearRect(0, 0, SIZE, SIZE);
    const brown = [139, 105, 20];
    const string = [200, 200, 200];
    // Bow curve (left side arc)
    rect(ctx, 3, 2, 2, 1, brown[0], brown[1], brown[2]);
    rect(ctx, 2, 3, 2, 2, brown[0], brown[1], brown[2]);
    rect(ctx, 2, 5, 2, 3, brown[0]*0.9, brown[1]*0.9, brown[2]*0.9);
    rect(ctx, 2, 8, 2, 2, brown[0], brown[1], brown[2]);
    rect(ctx, 3, 10, 2, 2, brown[0], brown[1], brown[2]);
    rect(ctx, 4, 12, 2, 1, brown[0]*0.9, brown[1]*0.9, brown[2]*0.9);
    // String
    rect(ctx, 5, 2, 1, 11, string[0], string[1], string[2]);
}

function renderArrow(ctx) {
    ctx.clearRect(0, 0, SIZE, SIZE);
    // Shaft
    rect(ctx, 7, 3, 2, 9, 139, 105, 20);
    // Arrowhead
    rect(ctx, 6, 1, 4, 2, 160, 160, 160);
    px(ctx, 7, 0, 180, 180, 180);
    px(ctx, 8, 0, 180, 180, 180);
    // Fletching
    rect(ctx, 5, 12, 2, 2, 200, 200, 200);
    rect(ctx, 9, 12, 2, 2, 200, 200, 200);
    rect(ctx, 6, 13, 1, 1, 180, 30, 30);
    rect(ctx, 9, 13, 1, 1, 180, 30, 30);
}

function renderTrident(ctx) {
    ctx.clearRect(0, 0, SIZE, SIZE);
    const c = [68, 170, 170];
    // Handle
    rect(ctx, 7, 6, 2, 9, c[0]*0.7, c[1]*0.7, c[2]*0.7);
    // Center prong
    rect(ctx, 7, 1, 2, 5, c[0], c[1], c[2]);
    // Left prong
    rect(ctx, 4, 1, 2, 4, c[0], c[1], c[2]);
    rect(ctx, 5, 5, 2, 1, c[0]*0.8, c[1]*0.8, c[2]*0.8);
    // Right prong
    rect(ctx, 10, 1, 2, 4, c[0], c[1], c[2]);
    rect(ctx, 9, 5, 2, 1, c[0]*0.8, c[1]*0.8, c[2]*0.8);
    // Tips
    px(ctx, 4, 0, c[0]*1.2, c[1]*1.2, c[2]*1.2);
    px(ctx, 7, 0, c[0]*1.2, c[1]*1.2, c[2]*1.2);
    px(ctx, 10, 0, c[0]*1.2, c[1]*1.2, c[2]*1.2);
}

function renderSpear(ctx, color) {
    ctx.clearRect(0, 0, SIZE, SIZE);
    // Long shaft
    rect(ctx, 7, 4, 2, 11, 139, 105, 20);
    // Spear head
    rect(ctx, 6, 1, 4, 3, color[0], color[1], color[2]);
    px(ctx, 7, 0, color[0]*1.2, color[1]*1.2, color[2]*1.2);
    px(ctx, 8, 0, color[0]*1.2, color[1]*1.2, color[2]*1.2);
    // Highlight
    rect(ctx, 7, 1, 1, 2, color[0]*1.2, color[1]*1.2, color[2]*1.2);
}

// ---- Food icons ----
function renderFood(ctx, mainColor, shape, detail) {
    ctx.clearRect(0, 0, SIZE, SIZE);
    const [r, g, b] = mainColor;

    if (shape === 'round') {
        // Apple, mango, potato, beetroot, cookie
        rect(ctx, 4, 4, 8, 8, r, g, b);
        rect(ctx, 5, 3, 6, 1, r*1.05, g*1.05, b*1.05);
        rect(ctx, 5, 12, 6, 1, r*0.9, g*0.9, b*0.9);
        rect(ctx, 3, 5, 1, 6, r*0.9, g*0.9, b*0.9);
        rect(ctx, 12, 5, 1, 6, r*0.85, g*0.85, b*0.85);
        // Highlight
        rect(ctx, 5, 5, 3, 2, r*1.2, g*1.2, b*1.2);
        // Stem/detail
        if (detail === 'stem') {
            rect(ctx, 7, 2, 2, 2, 80, 50, 20);
            px(ctx, 9, 2, 50, 120, 30);
        }
    } else if (shape === 'bread') {
        rect(ctx, 3, 6, 10, 6, r, g, b);
        rect(ctx, 4, 5, 8, 1, r*1.1, g*1.1, b*1.1);
        rect(ctx, 5, 4, 6, 1, r*1.15, g*1.15, b*1.15);
        rect(ctx, 4, 12, 8, 1, r*0.85, g*0.85, b*0.85);
        // Highlight
        rect(ctx, 5, 6, 4, 2, r*1.2, g*1.2, b*1.2);
    } else if (shape === 'meat') {
        // Meat chop shape
        rect(ctx, 3, 5, 9, 7, r, g, b);
        rect(ctx, 4, 4, 7, 1, r*1.05, g*1.05, b*1.05);
        rect(ctx, 4, 12, 7, 1, r*0.9, g*0.9, b*0.9);
        // Bone
        if (detail === 'bone') {
            rect(ctx, 11, 6, 3, 2, 230, 220, 200);
            px(ctx, 14, 5, 240, 235, 220);
            px(ctx, 14, 8, 240, 235, 220);
        }
        // Fat/highlight
        rect(ctx, 4, 6, 3, 2, r*1.2, g*1.2, b*1.2);
    } else if (shape === 'cake') {
        // Cake
        rect(ctx, 2, 6, 12, 6, 240, 230, 210); // cream
        rect(ctx, 2, 12, 12, 2, r*0.9, g*0.9, b*0.9); // base
        rect(ctx, 3, 5, 10, 1, 250, 245, 230); // frosting top
        // Strawberry on top
        px(ctx, 5, 4, 220, 30, 30);
        px(ctx, 8, 4, 220, 30, 30);
        px(ctx, 11, 4, 220, 30, 30);
    } else if (shape === 'carrot') {
        // Carrot - tapered
        rect(ctx, 6, 3, 4, 2, 60, 140, 30); // leaves
        rect(ctx, 7, 5, 3, 3, r, g, b);
        rect(ctx, 7, 8, 2, 3, r*0.95, g*0.95, b*0.95);
        rect(ctx, 7, 11, 2, 2, r*0.9, g*0.9, b*0.9);
        px(ctx, 8, 13, r*0.85, g*0.85, b*0.85);
    } else if (shape === 'banana') {
        rect(ctx, 5, 3, 6, 2, r*1.1, g*1.1, b*1.1);
        rect(ctx, 4, 5, 5, 3, r, g, b);
        rect(ctx, 3, 8, 5, 2, r*0.95, g*0.95, b*0.95);
        rect(ctx, 4, 10, 4, 2, r*0.9, g*0.9, b*0.9);
        // Tip
        px(ctx, 10, 3, 90, 70, 20);
    }
}

// ---- Material icons ----
function renderMaterial(ctx, color, shape) {
    ctx.clearRect(0, 0, SIZE, SIZE);
    const [r, g, b] = color;

    if (shape === 'ingot') {
        rect(ctx, 3, 6, 10, 5, r, g, b);
        rect(ctx, 4, 5, 8, 1, r*1.15, g*1.15, b*1.15);
        rect(ctx, 5, 4, 6, 1, r*1.2, g*1.2, b*1.2);
        rect(ctx, 4, 7, 4, 2, r*1.1, g*1.1, b*1.1);
    } else if (shape === 'gem') {
        rect(ctx, 5, 3, 6, 3, r*1.2, g*1.2, b*1.2);
        rect(ctx, 4, 6, 8, 4, r, g, b);
        rect(ctx, 5, 10, 6, 2, r*0.85, g*0.85, b*0.85);
        rect(ctx, 6, 4, 3, 2, r*1.4, g*1.4, b*1.4);
    } else if (shape === 'stick') {
        rect(ctx, 7, 2, 2, 12, r, g, b);
        rect(ctx, 8, 3, 1, 10, r*1.15, g*1.15, b*1.15);
    } else if (shape === 'lump') {
        rect(ctx, 4, 5, 8, 6, r, g, b);
        rect(ctx, 5, 4, 6, 1, r*1.1, g*1.1, b*1.1);
        rect(ctx, 5, 11, 6, 1, r*0.85, g*0.85, b*0.85);
        rect(ctx, 5, 6, 3, 2, r*1.2, g*1.2, b*1.2);
    } else if (shape === 'flat') {
        rect(ctx, 3, 5, 10, 6, r, g, b);
        rect(ctx, 4, 6, 4, 2, r*1.15, g*1.15, b*1.15);
    }
}

// ---- Tier colors ----
const WOOD_C = [139, 105, 20];
const STONE_C = [128, 128, 128];
const IRON_C = [192, 192, 192];
const GOLD_C = [255, 215, 0];
const DIAMOND_C = [92, 230, 230];

// ---- Master render function ----
function renderItemIcon(id) {
    const canvas = document.createElement('canvas');
    canvas.width = SIZE;
    canvas.height = SIZE;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    const def = getItemDef(id);
    if (!def) return canvas;

    // Blocks — 3D cube icon
    if (id < 100 && def.colors) {
        renderBlockIcon(ctx, def.colors.top, def.colors.side, def.colors.bottom);
        return canvas;
    }

    // Weapons & Tools
    switch (id) {
        case ItemType.WOODEN_SWORD: renderSword(ctx, WOOD_C, [80, 60, 30]); return canvas;
        case ItemType.STONE_SWORD:  renderSword(ctx, STONE_C, [80, 60, 30]); return canvas;
        case ItemType.IRON_SWORD:   renderSword(ctx, IRON_C, [80, 60, 30]); return canvas;
        case ItemType.GOLD_SWORD:   renderSword(ctx, GOLD_C, [80, 60, 30]); return canvas;
        case ItemType.DIAMOND_SWORD:renderSword(ctx, DIAMOND_C, [80, 60, 30]); return canvas;

        case ItemType.WOODEN_AXE:   renderAxe(ctx, WOOD_C, WOOD_C); return canvas;
        case ItemType.STONE_AXE:    renderAxe(ctx, STONE_C, WOOD_C); return canvas;
        case ItemType.IRON_AXE:     renderAxe(ctx, IRON_C, WOOD_C); return canvas;
        case ItemType.GOLD_AXE:     renderAxe(ctx, GOLD_C, WOOD_C); return canvas;
        case ItemType.DIAMOND_AXE:  renderAxe(ctx, DIAMOND_C, WOOD_C); return canvas;

        case ItemType.WOODEN_PICKAXE:  renderPickaxe(ctx, WOOD_C, WOOD_C); return canvas;
        case ItemType.STONE_PICKAXE:   renderPickaxe(ctx, STONE_C, WOOD_C); return canvas;
        case ItemType.IRON_PICKAXE:    renderPickaxe(ctx, IRON_C, WOOD_C); return canvas;
        case ItemType.GOLD_PICKAXE:    renderPickaxe(ctx, GOLD_C, WOOD_C); return canvas;
        case ItemType.DIAMOND_PICKAXE: renderPickaxe(ctx, DIAMOND_C, WOOD_C); return canvas;

        case ItemType.WOODEN_SHOVEL:   renderShovel(ctx, WOOD_C, WOOD_C); return canvas;
        case ItemType.STONE_SHOVEL:    renderShovel(ctx, STONE_C, WOOD_C); return canvas;
        case ItemType.IRON_SHOVEL:     renderShovel(ctx, IRON_C, WOOD_C); return canvas;
        case ItemType.GOLD_SHOVEL:     renderShovel(ctx, GOLD_C, WOOD_C); return canvas;
        case ItemType.DIAMOND_SHOVEL:  renderShovel(ctx, DIAMOND_C, WOOD_C); return canvas;

        case ItemType.BOW:     renderBow(ctx); return canvas;
        case ItemType.ARROW:   renderArrow(ctx); return canvas;
        case ItemType.TRIDENT: renderTrident(ctx); return canvas;
        case ItemType.SPEAR:        renderSpear(ctx, WOOD_C); return canvas;
        case ItemType.IRON_SPEAR:   renderSpear(ctx, IRON_C); return canvas;
        case ItemType.DIAMOND_SPEAR:renderSpear(ctx, DIAMOND_C); return canvas;
    }

    // Food
    switch (id) {
        case ItemType.APPLE:         renderFood(ctx, [220, 30, 30], 'round', 'stem'); return canvas;
        case ItemType.BREAD:         renderFood(ctx, [200, 160, 80], 'bread'); return canvas;
        case ItemType.COOKIE:        renderFood(ctx, [190, 150, 80], 'round'); return canvas;
        case ItemType.BANANA:        renderFood(ctx, [255, 225, 50], 'banana'); return canvas;
        case ItemType.MANGO:         renderFood(ctx, [255, 140, 0], 'round', 'stem'); return canvas;
        case ItemType.CAKE:          renderFood(ctx, [245, 235, 220], 'cake'); return canvas;
        case ItemType.POTATO:        renderFood(ctx, [196, 163, 90], 'round'); return canvas;
        case ItemType.CARROT:        renderFood(ctx, [237, 112, 20], 'carrot'); return canvas;
        case ItemType.BEETROOT:      renderFood(ctx, [139, 0, 69], 'round', 'stem'); return canvas;
        case ItemType.RAW_CHICKEN:   renderFood(ctx, [255, 170, 170], 'meat', 'bone'); return canvas;
        case ItemType.COOKED_CHICKEN:renderFood(ctx, [204, 136, 68], 'meat', 'bone'); return canvas;
        case ItemType.RAW_MUTTON:    renderFood(ctx, [221, 119, 119], 'meat', 'bone'); return canvas;
        case ItemType.COOKED_MUTTON: renderFood(ctx, [170, 85, 51], 'meat', 'bone'); return canvas;
        case ItemType.RAW_STEAK:     renderFood(ctx, [204, 68, 68], 'meat'); return canvas;
        case ItemType.COOKED_STEAK:  renderFood(ctx, [139, 69, 19], 'meat'); return canvas;
        case ItemType.RAW_PORKCHOP:  renderFood(ctx, [238, 170, 170], 'meat', 'bone'); return canvas;
        case ItemType.COOKED_PORKCHOP:renderFood(ctx, [204, 119, 68], 'meat', 'bone'); return canvas;
        case ItemType.ROTTEN_FLESH:  renderFood(ctx, [139, 90, 43], 'meat'); return canvas;
    }

    // Materials
    switch (id) {
        case ItemType.STICK:       renderMaterial(ctx, WOOD_C, 'stick'); return canvas;
        case ItemType.COAL:        renderMaterial(ctx, [42, 42, 42], 'lump'); return canvas;
        case ItemType.IRON_INGOT:  renderMaterial(ctx, IRON_C, 'ingot'); return canvas;
        case ItemType.GOLD_INGOT:  renderMaterial(ctx, GOLD_C, 'ingot'); return canvas;
        case ItemType.DIAMOND:     renderMaterial(ctx, DIAMOND_C, 'gem'); return canvas;
        case ItemType.TORCH:       renderMaterial(ctx, [255, 170, 34], 'stick'); return canvas;
        case ItemType.BONE:        renderMaterial(ctx, [232, 224, 208], 'stick'); return canvas;
        case ItemType.STRING:      renderMaterial(ctx, [204, 204, 204], 'stick'); return canvas;
        case ItemType.LEATHER:     renderMaterial(ctx, [139, 94, 60], 'flat'); return canvas;
    }

    // Fallback: colored square with symbol
    if (def.color) {
        ctx.fillStyle = '#222';
        ctx.fillRect(0, 0, SIZE, SIZE);
        ctx.fillStyle = def.color;
        ctx.font = 'bold 20px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(def.symbol || '?', SIZE/2, SIZE/2);
    }

    return canvas;
}

// Public: get a cached canvas icon for an item/block ID
export function getItemIcon(id) {
    if (id === null || id === undefined) return null;
    if (_cache.has(id)) return _cache.get(id);
    const canvas = renderItemIcon(id);
    _cache.set(id, canvas);
    return canvas;
}

// Create an <img> element from the cached canvas
export function createItemImage(id, size = 32) {
    const canvas = getItemIcon(id);
    if (!canvas) return null;
    const img = document.createElement('img');
    img.src = canvas.toDataURL();
    img.width = size;
    img.height = size;
    img.style.imageRendering = 'pixelated';
    img.draggable = false;
    return img;
}
