import * as THREE from 'three';
import { BlockType } from './BlockTypes.js';

const TEX_SIZE = 16; // pixels per texture
const ATLAS_COLS = 16;

// Seeded random for reproducible textures
function seededRandom(seed) {
    let s = seed;
    return function() {
        s = (s * 16807 + 0) % 2147483647;
        return (s - 1) / 2147483646;
    };
}

function colorVariant(r, g, b, variance, rng) {
    const v = (rng() - 0.5) * variance;
    return [
        Math.max(0, Math.min(255, r + v * 255)),
        Math.max(0, Math.min(255, g + v * 255)),
        Math.max(0, Math.min(255, b + v * 255)),
    ];
}

function setPixel(data, x, y, w, r, g, b, a = 255) {
    const i = (y * w + x) * 4;
    data[i] = r | 0;
    data[i+1] = g | 0;
    data[i+2] = b | 0;
    data[i+3] = a | 0;
}

function fillRect(data, x0, y0, w0, h0, atlasW, r, g, b, a = 255) {
    for (let y = y0; y < y0 + h0; y++) {
        for (let x = x0; x < x0 + w0; x++) {
            setPixel(data, x, y, atlasW, r, g, b, a);
        }
    }
}

// Generate a noisy flat texture
function genNoisy(data, ox, oy, aw, baseR, baseG, baseB, variance, seed) {
    const rng = seededRandom(seed);
    for (let y = 0; y < TEX_SIZE; y++) {
        for (let x = 0; x < TEX_SIZE; x++) {
            const [r, g, b] = colorVariant(baseR, baseG, baseB, variance, rng);
            setPixel(data, ox + x, oy + y, aw, r, g, b);
        }
    }
}

// Grass top: green with blade patterns and clover spots
function genGrassTop(data, ox, oy, aw) {
    const rng = seededRandom(101);
    for (let y = 0; y < TEX_SIZE; y++) {
        for (let x = 0; x < TEX_SIZE; x++) {
            const v = rng();
            // Base green with directional blade pattern
            const blade = Math.sin(x * 1.2 + y * 0.8) * 0.5 + 0.5;
            let r = 70 + blade * 20, g = 145 + blade * 25, b = 5;
            if (v < 0.12) { r = 55; g = 120; b = 0; } // shadow
            else if (v < 0.25) { r = 85; g = 165; b = 15; }
            else if (v < 0.32) { r = 95; g = 178; b = 25; } // highlight
            // Flower specks
            if (v > 0.97) { r = 200; g = 200; b = 60; } // tiny yellow flower
            else if (v > 0.95) { r = 50; g = 110; b = 10; } // dark clover
            const [fr, fg, fb] = colorVariant(r, g, b, 0.025, rng);
            setPixel(data, ox + x, oy + y, aw, fr, fg, fb);
        }
    }
}

// Grass side: top strip green, rest dirt brown
function genGrassSide(data, ox, oy, aw) {
    const rng = seededRandom(102);
    for (let y = 0; y < TEX_SIZE; y++) {
        for (let x = 0; x < TEX_SIZE; x++) {
            let r, g, b;
            if (y < 3) {
                r = 76; g = 153; b = 0;
                if (y === 2 && rng() > 0.5) { r = 100; g = 70; b = 35; }
            } else {
                r = 120; g = 85; b = 45;
                if (rng() < 0.1) { r = 105; g = 72; b = 38; }
            }
            const [fr, fg, fb] = colorVariant(r, g, b, 0.025, rng);
            setPixel(data, ox + x, oy + y, aw, fr, fg, fb);
        }
    }
}

// Dirt texture with pebbles and roots
function genDirt(data, ox, oy, aw) {
    const rng = seededRandom(103);
    for (let y = 0; y < TEX_SIZE; y++) {
        for (let x = 0; x < TEX_SIZE; x++) {
            let r = 120, g = 85, b = 45;
            const v = rng();
            if (v < 0.08) { r = 95; g = 62; b = 30; } // dark patches
            else if (v < 0.16) { r = 100; g = 68; b = 35; }
            else if (v < 0.24) { r = 135; g = 95; b = 52; }
            else if (v < 0.28) { r = 140; g = 100; b = 58; } // light speckle
            // Small pebbles
            if (v > 0.94) { r = 155; g = 145; b = 130; }
            // Root-like dark lines
            if (v > 0.90 && v <= 0.94) { r = 80; g = 55; b = 25; }
            const [fr, fg, fb] = colorVariant(r, g, b, 0.03, rng);
            setPixel(data, ox + x, oy + y, aw, fr, fg, fb);
        }
    }
}

// Stone texture: gray with cracks, depth shading, and mineral flecks
function genStone(data, ox, oy, aw) {
    const rng = seededRandom(104);
    // Base layer with large-scale variation (pseudo Perlin)
    for (let y = 0; y < TEX_SIZE; y++) {
        for (let x = 0; x < TEX_SIZE; x++) {
            // Large-scale variation using sin waves
            const wave = Math.sin(x * 0.5 + 1) * Math.cos(y * 0.4 + 2) * 12;
            let base = 128 + wave;
            const v = rng();
            if (v < 0.08) base -= 28;
            else if (v < 0.2) base -= 13;
            else if (v < 0.35) base += 7;
            else if (v < 0.4) base += 17;
            // Mineral flecks
            if (v > 0.95) { base += 25; }
            const [r, g, b] = colorVariant(base, base - 2, base - 1, 0.025, rng);
            setPixel(data, ox + x, oy + y, aw, r, g, b);
        }
    }
    // Multiple crack lines for depth
    const cracks = [
        [[3,4],[4,5],[4,6],[5,7],[5,8],[6,9]],
        [[10,2],[10,3],[11,3],[11,4],[12,5]],
        [[1,10],[2,11],[3,11],[4,12],[5,12]],
        [[13,9],[13,10],[14,11]],
    ];
    for (const crack of cracks) {
        for (const [cx, cy] of crack) {
            if (cx < TEX_SIZE && cy < TEX_SIZE) {
                setPixel(data, ox + cx, oy + cy, aw, 85, 85, 85);
                // Shadow below crack
                if (cy + 1 < TEX_SIZE) {
                    setPixel(data, ox + cx, oy + cy + 1, aw, 95, 95, 95);
                }
            }
        }
    }
}

// Wood log side: brown bark with vertical lines
function genWoodSide(data, ox, oy, aw) {
    const rng = seededRandom(105);
    for (let y = 0; y < TEX_SIZE; y++) {
        for (let x = 0; x < TEX_SIZE; x++) {
            let r = 100, g = 66, b = 33;
            // Vertical bark lines
            if ((x % 4 === 0 || x % 4 === 1) && rng() > 0.3) {
                r = 80; g = 52; b = 26;
            }
            if (rng() < 0.05) { r = 70; g = 45; b = 20; }
            const [fr, fg, fb] = colorVariant(r, g, b, 0.02, rng);
            setPixel(data, ox + x, oy + y, aw, fr, fg, fb);
        }
    }
}

// Wood log top: rings
function genWoodTop(data, ox, oy, aw) {
    const rng = seededRandom(106);
    const cx = 7.5, cy = 7.5;
    for (let y = 0; y < TEX_SIZE; y++) {
        for (let x = 0; x < TEX_SIZE; x++) {
            const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
            const ring = Math.floor(dist * 1.5) % 3;
            let r, g, b;
            if (ring === 0) { r = 140; g = 110; b = 55; }
            else if (ring === 1) { r = 120; g = 90; b = 42; }
            else { r = 130; g = 100; b = 48; }
            // Bark border
            if (x === 0 || x === 15 || y === 0 || y === 15) { r = 85; g = 55; b = 28; }
            const [fr, fg, fb] = colorVariant(r, g, b, 0.02, rng);
            setPixel(data, ox + x, oy + y, aw, fr, fg, fb);
        }
    }
}

// Leaves: green with holes/transparency feel
function genLeaves(data, ox, oy, aw) {
    const rng = seededRandom(107);
    for (let y = 0; y < TEX_SIZE; y++) {
        for (let x = 0; x < TEX_SIZE; x++) {
            const v = rng();
            let r, g, b, a = 255;
            if (v < 0.15) { r = 30; g = 90; b = 20; }
            else if (v < 0.4) { r = 45; g = 120; b = 30; }
            else if (v < 0.7) { r = 55; g = 140; b = 35; }
            else { r = 40; g = 110; b = 25; }
            setPixel(data, ox + x, oy + y, aw, r, g, b, a);
        }
    }
}

// Sand: yellow/tan noisy
function genSand(data, ox, oy, aw) {
    const rng = seededRandom(108);
    for (let y = 0; y < TEX_SIZE; y++) {
        for (let x = 0; x < TEX_SIZE; x++) {
            let r = 220, g = 210, b = 150;
            const v = rng();
            if (v < 0.15) { r = 205; g = 195; b = 135; }
            else if (v < 0.3) { r = 230; g = 220; b = 162; }
            const [fr, fg, fb] = colorVariant(r, g, b, 0.02, rng);
            setPixel(data, ox + x, oy + y, aw, fr, fg, fb);
        }
    }
}

// Water: blue translucent with wave caustics
function genWater(data, ox, oy, aw) {
    const rng = seededRandom(109);
    for (let y = 0; y < TEX_SIZE; y++) {
        for (let x = 0; x < TEX_SIZE; x++) {
            // Wave-like caustic pattern
            const wave = Math.sin(x * 0.8) * Math.cos(y * 0.6) * 15;
            let r = 25 + wave * 0.3, g = 75 + wave * 0.5, b = 195 + wave;
            const v = rng();
            if (v < 0.2) { r = 40; g = 95; b = 220; }
            else if (v < 0.35) { r = 25; g = 70; b = 180; }
            setPixel(data, ox + x, oy + y, aw, r, g, b, 180);
        }
    }
}

// Bedrock: very dark, chunky
function genBedrock(data, ox, oy, aw) {
    const rng = seededRandom(110);
    for (let y = 0; y < TEX_SIZE; y++) {
        for (let x = 0; x < TEX_SIZE; x++) {
            const v = rng();
            let base = 40;
            if (v < 0.15) base = 25;
            else if (v < 0.3) base = 55;
            else if (v < 0.4) base = 35;
            const [r, g, b] = colorVariant(base, base, base, 0.03, rng);
            setPixel(data, ox + x, oy + y, aw, r, g, b);
        }
    }
}

// Planks: horizontal wood lines
function genPlanks(data, ox, oy, aw) {
    const rng = seededRandom(111);
    for (let y = 0; y < TEX_SIZE; y++) {
        for (let x = 0; x < TEX_SIZE; x++) {
            let r = 165, g = 125, b = 70;
            // Plank separators
            if (y % 4 === 0) { r = 130; g = 95; b = 50; }
            else if (rng() < 0.06) { r = 145; g = 108; b = 58; }
            // Vertical seam offset per plank row
            const plankRow = Math.floor(y / 4);
            const seamOffset = (plankRow % 2) * 8;
            if (x === seamOffset || x === (seamOffset + 8) % 16) {
                r = 130; g = 95; b = 50;
            }
            const [fr, fg, fb] = colorVariant(r, g, b, 0.015, rng);
            setPixel(data, ox + x, oy + y, aw, fr, fg, fb);
        }
    }
}

// Cobblestone: irregular gray stones
function genCobblestone(data, ox, oy, aw) {
    const rng = seededRandom(112);
    // Create a Voronoi-like pattern
    const points = [];
    for (let i = 0; i < 8; i++) {
        points.push({ x: rng() * 16, y: rng() * 16, shade: 95 + rng() * 60 });
    }
    for (let y = 0; y < TEX_SIZE; y++) {
        for (let x = 0; x < TEX_SIZE; x++) {
            let minDist = 999, minDist2 = 999, shade = 128;
            for (const p of points) {
                const d = Math.abs(x - p.x) + Math.abs(y - p.y);
                if (d < minDist) { minDist2 = minDist; minDist = d; shade = p.shade; }
                else if (d < minDist2) { minDist2 = d; }
            }
            // Edge detection
            if (minDist2 - minDist < 1.2) shade *= 0.7;
            const [r, g, b] = colorVariant(shade, shade, shade, 0.02, rng);
            setPixel(data, ox + x, oy + y, aw, r, g, b);
        }
    }
}

// Brick: red bricks with mortar
function genBrick(data, ox, oy, aw) {
    const rng = seededRandom(113);
    for (let y = 0; y < TEX_SIZE; y++) {
        for (let x = 0; x < TEX_SIZE; x++) {
            const row = Math.floor(y / 4);
            const offset = (row % 2) * 6;
            const bx = (x + offset) % 12;
            const by = y % 4;
            // Mortar
            if (by === 0 || bx === 0) {
                const [r, g, b] = colorVariant(180, 175, 165, 0.02, rng);
                setPixel(data, ox + x, oy + y, aw, r, g, b);
            } else {
                let r = 155, g = 70, b = 55;
                if (rng() < 0.15) { r = 140; g = 60; b = 45; }
                else if (rng() < 0.1) { r = 168; g = 80; b = 62; }
                const [fr, fg, fb] = colorVariant(r, g, b, 0.02, rng);
                setPixel(data, ox + x, oy + y, aw, fr, fg, fb);
            }
        }
    }
}

// Glass: light blue tint with frame
function genGlass(data, ox, oy, aw) {
    for (let y = 0; y < TEX_SIZE; y++) {
        for (let x = 0; x < TEX_SIZE; x++) {
            if (x === 0 || x === 15 || y === 0 || y === 15) {
                setPixel(data, ox + x, oy + y, aw, 180, 200, 210, 255);
            } else if (x === 1 || x === 14 || y === 1 || y === 14) {
                setPixel(data, ox + x, oy + y, aw, 200, 220, 235, 200);
            } else {
                // Slight blue tint highlight
                const highlight = ((x + y) % 8 < 2) ? 20 : 0;
                setPixel(data, ox + x, oy + y, aw, 190 + highlight, 215 + highlight, 235 + highlight, 80);
            }
        }
    }
}

// Ore: stone base with colored specks
function genOre(data, ox, oy, aw, oreR, oreG, oreB, seed) {
    const rng = seededRandom(seed);
    // Stone base
    genStone(data, ox, oy, aw);
    // Scatter ore specks
    const specks = [[3,3],[4,3],[3,4],[7,7],[8,7],[8,8],[12,5],[12,6],[11,5],
                    [5,11],[6,11],[5,12],[10,12],[11,12],[10,13]];
    for (const [sx, sy] of specks) {
        if (rng() < 0.7) {
            const v = (rng() - 0.5) * 30;
            setPixel(data, ox + sx, oy + sy, aw, oreR + v, oreG + v, oreB + v);
        }
    }
}

// Snow
function genSnow(data, ox, oy, aw) {
    const rng = seededRandom(120);
    for (let y = 0; y < TEX_SIZE; y++) {
        for (let x = 0; x < TEX_SIZE; x++) {
            let r = 240, g = 240, b = 248;
            if (rng() < 0.2) { r = 230; g = 230; b = 240; }
            if (rng() < 0.1) { r = 248; g = 248; b = 255; }
            setPixel(data, ox + x, oy + y, aw, r, g, b);
        }
    }
}

// Ice
function genIce(data, ox, oy, aw) {
    const rng = seededRandom(121);
    for (let y = 0; y < TEX_SIZE; y++) {
        for (let x = 0; x < TEX_SIZE; x++) {
            let r = 150, g = 200, b = 235;
            if ((x + y * 3) % 7 < 2) { r = 165; g = 215; b = 245; }
            if (rng() < 0.08) { r = 180; g = 225; b = 250; }
            setPixel(data, ox + x, oy + y, aw, r, g, b, 210);
        }
    }
}

// Wool: soft uniform color with fiber texture
function genWool(data, ox, oy, aw, baseR, baseG, baseB, seed) {
    const rng = seededRandom(seed);
    for (let y = 0; y < TEX_SIZE; y++) {
        for (let x = 0; x < TEX_SIZE; x++) {
            let r = baseR, g = baseG, b = baseB;
            // Fiber pattern
            if ((x + y) % 3 === 0) { r *= 0.95; g *= 0.95; b *= 0.95; }
            if (rng() < 0.1) { r *= 1.05; g *= 1.05; b *= 1.05; }
            const [fr, fg, fb] = colorVariant(r, g, b, 0.015, rng);
            setPixel(data, ox + x, oy + y, aw, fr, fg, fb);
        }
    }
}

// TNT: red sides with white band
function genTNT(data, ox, oy, aw) {
    const rng = seededRandom(130);
    for (let y = 0; y < TEX_SIZE; y++) {
        for (let x = 0; x < TEX_SIZE; x++) {
            let r, g, b;
            if (y >= 5 && y <= 10) {
                // White label band
                r = 220; g = 220; b = 210;
                if (x >= 4 && x <= 11 && y >= 6 && y <= 9) {
                    // "TNT" dark text area
                    r = 40; g = 40; b = 40;
                }
            } else {
                // Red body
                r = 200; g = 50; b = 40;
                if (x % 4 === 0) { r = 170; g = 40; b = 30; }
            }
            const [fr, fg, fb] = colorVariant(r, g, b, 0.01, rng);
            setPixel(data, ox + x, oy + y, aw, fr, fg, fb);
        }
    }
}

// Bookshelf: top/bottom are planks, side has book rows
function genBookshelfSide(data, ox, oy, aw) {
    const rng = seededRandom(131);
    for (let y = 0; y < TEX_SIZE; y++) {
        for (let x = 0; x < TEX_SIZE; x++) {
            let r, g, b;
            if (y < 2 || y > 13) {
                // Plank frame top/bottom
                r = 155; g = 118; b = 65;
            } else if (y === 2 || y === 8 || y === 13) {
                // Shelf dividers
                r = 130; g = 95; b = 50;
            } else {
                // Books - vary color per "book"
                const bookIndex = Math.floor(x / 2) + (y < 8 ? 0 : 8);
                const bookSeed = seededRandom(bookIndex * 17 + 3);
                const hue = bookSeed();
                if (hue < 0.2) { r = 140; g = 40; b = 40; }
                else if (hue < 0.4) { r = 40; g = 80; b = 140; }
                else if (hue < 0.6) { r = 40; g = 120; b = 50; }
                else if (hue < 0.8) { r = 120; g = 90; b = 40; }
                else { r = 100; g = 50; b = 120; }
                if (x % 2 === 1 && rng() < 0.3) { r *= 0.8; g *= 0.8; b *= 0.8; }
            }
            setPixel(data, ox + x, oy + y, aw, r, g, b);
        }
    }
}

// Bed top: red blanket with pillow
function genBedTop(data, ox, oy, aw) {
    const rng = seededRandom(180);
    for (let y = 0; y < TEX_SIZE; y++) {
        for (let x = 0; x < TEX_SIZE; x++) {
            let r, g, b;
            // Pillow area (top 4 rows)
            if (y < 4) {
                r = 230; g = 230; b = 230;
                if (y === 0 || y === 3 || x === 0 || x === 15) { r = 200; g = 200; b = 200; }
                if (rng() < 0.1) { r -= 10; g -= 10; b -= 10; }
            } else {
                // Red blanket
                r = 180; g = 35; b = 35;
                if ((x + y) % 4 === 0) { r = 165; g = 28; b = 28; }
                if (rng() < 0.08) { r = 195; g = 45; b = 45; }
                // Border
                if (x === 0 || x === 15 || y === 15) { r = 140; g = 20; b = 20; }
            }
            setPixel(data, ox + x, oy + y, aw, r, g, b);
        }
    }
}

// Bed side: wood frame with red side
function genBedSide(data, ox, oy, aw) {
    const rng = seededRandom(181);
    for (let y = 0; y < TEX_SIZE; y++) {
        for (let x = 0; x < TEX_SIZE; x++) {
            let r, g, b;
            if (y < 6) {
                // Red blanket side
                r = 170; g = 30; b = 30;
                if (y === 0) { r = 140; g = 20; b = 20; }
                if (rng() < 0.1) { r = 185; g = 40; b = 40; }
            } else {
                // Wood frame
                r = 140; g = 100; b = 50;
                if (y === 6) { r = 120; g = 85; b = 40; }
                if (rng() < 0.08) { r = 130; g = 90; b = 45; }
                // Legs
                if (y > 12 && (x < 3 || x > 12)) { r = 110; g = 75; b = 35; }
            }
            setPixel(data, ox + x, oy + y, aw, r, g, b);
        }
    }
}

// Obsidian: very dark purple-black
function genObsidian(data, ox, oy, aw) {
    const rng = seededRandom(132);
    for (let y = 0; y < TEX_SIZE; y++) {
        for (let x = 0; x < TEX_SIZE; x++) {
            let r = 20, g = 15, b = 35;
            if (rng() < 0.15) { r = 30; g = 20; b = 50; }
            if (rng() < 0.05) { r = 40; g = 25; b = 60; }
            setPixel(data, ox + x, oy + y, aw, r, g, b);
        }
    }
}

// Chest top: dark wood with latch
function genChestTop(data, ox, oy, aw) {
    const rng = seededRandom(185);
    for (let y = 0; y < TEX_SIZE; y++) {
        for (let x = 0; x < TEX_SIZE; x++) {
            let r = 140, g = 95, b = 45;
            if (x === 0 || x === 15 || y === 0 || y === 15) { r = 110; g = 72; b = 30; }
            if (rng() < 0.08) { r = 125; g = 82; b = 38; }
            setPixel(data, ox + x, oy + y, aw, r, g, b);
        }
    }
    // Metal latch
    for (let x = 6; x <= 9; x++) {
        setPixel(data, ox + x, oy + 7, aw, 180, 180, 160);
        setPixel(data, ox + x, oy + 8, aw, 180, 180, 160);
    }
}

// Chest side: wood with metal latch
function genChestSide(data, ox, oy, aw) {
    const rng = seededRandom(186);
    for (let y = 0; y < TEX_SIZE; y++) {
        for (let x = 0; x < TEX_SIZE; x++) {
            let r = 130, g = 85, b = 38;
            // Plank lines
            if (y === 0 || y === 15) { r = 100; g = 65; b = 25; }
            if (y === 7 || y === 8) { r = 110; g = 72; b = 30; } // middle seam
            if (x === 0 || x === 15) { r = 100; g = 65; b = 25; }
            if (rng() < 0.06) { r = 120; g = 78; b = 34; }
            setPixel(data, ox + x, oy + y, aw, r, g, b);
        }
    }
    // Metal latch on front
    for (let y = 6; y <= 9; y++) {
        setPixel(data, ox + 7, oy + y, aw, 180, 180, 160);
        setPixel(data, ox + 8, oy + y, aw, 180, 180, 160);
    }
    // Latch plate
    for (let x = 6; x <= 9; x++) {
        setPixel(data, ox + x, oy + 7, aw, 200, 200, 180);
    }
}

// ------------------------------------------------------------------
// Atlas builder
// ------------------------------------------------------------------

// Texture index map: blockId -> { top: idx, side: idx, bottom: idx }
// Each idx is a position in the atlas grid
const _texMap = {};
let _nextIdx = 0;

function allocTex() { return _nextIdx++; }

// Assign atlas slots for each block
// top, side, bottom - some blocks share the same texture on all faces
const T = {};

T[BlockType.GRASS]       = { top: allocTex(), side: allocTex(), bottom: -1 }; // bottom = dirt
T[BlockType.DIRT]        = { top: allocTex(), side: -1, bottom: -1 }; // all same
T[BlockType.STONE]       = { top: allocTex(), side: -1, bottom: -1 };
T[BlockType.WOOD]        = { top: allocTex(), side: allocTex(), bottom: -1 }; // bottom = top
T[BlockType.LEAVES]      = { top: allocTex(), side: -1, bottom: -1 };
T[BlockType.SAND]        = { top: allocTex(), side: -1, bottom: -1 };
T[BlockType.WATER]       = { top: allocTex(), side: -1, bottom: -1 };
T[BlockType.BEDROCK]     = { top: allocTex(), side: -1, bottom: -1 };
T[BlockType.PLANKS]      = { top: allocTex(), side: -1, bottom: -1 };
T[BlockType.COBBLESTONE] = { top: allocTex(), side: -1, bottom: -1 };
T[BlockType.BRICK]       = { top: allocTex(), side: -1, bottom: -1 };
T[BlockType.GLASS]       = { top: allocTex(), side: -1, bottom: -1 };
T[BlockType.IRON_ORE]    = { top: allocTex(), side: -1, bottom: -1 };
T[BlockType.GOLD_ORE]    = { top: allocTex(), side: -1, bottom: -1 };
T[BlockType.DIAMOND_ORE] = { top: allocTex(), side: -1, bottom: -1 };
T[BlockType.COAL_ORE]    = { top: allocTex(), side: -1, bottom: -1 };
T[BlockType.SNOW]        = { top: allocTex(), side: -1, bottom: -1 };
T[BlockType.ICE]         = { top: allocTex(), side: -1, bottom: -1 };
T[BlockType.CLAY]        = { top: allocTex(), side: -1, bottom: -1 };
T[BlockType.GRAVEL]      = { top: allocTex(), side: -1, bottom: -1 };
T[BlockType.MOSSY_STONE] = { top: allocTex(), side: -1, bottom: -1 };
T[BlockType.OBSIDIAN]    = { top: allocTex(), side: -1, bottom: -1 };
T[BlockType.TNT]         = { top: allocTex(), side: allocTex(), bottom: -1 };
T[BlockType.BOOKSHELF]   = { top: -1, side: allocTex(), bottom: -1 }; // top/bottom = planks
T[BlockType.WOOL_WHITE]  = { top: allocTex(), side: -1, bottom: -1 };
T[BlockType.WOOL_RED]    = { top: allocTex(), side: -1, bottom: -1 };
T[BlockType.WOOL_BLUE]   = { top: allocTex(), side: -1, bottom: -1 };
T[BlockType.WOOL_GREEN]  = { top: allocTex(), side: -1, bottom: -1 };
T[BlockType.WOOL_YELLOW] = { top: allocTex(), side: -1, bottom: -1 };
T[BlockType.BED]         = { top: allocTex(), side: allocTex(), bottom: -1 };
T[BlockType.CHEST]       = { top: allocTex(), side: allocTex(), bottom: -1 };
T[BlockType.TORCH_BLOCK] = { top: allocTex(), side: -1, bottom: -1 };
T[BlockType.STAIRS_OAK]  = { top: allocTex(), side: allocTex(), bottom: -1 };
T[BlockType.STAIRS_COBBLE] = { top: allocTex(), side: allocTex(), bottom: -1 };
T[BlockType.STAIRS_DARK_OAK] = { top: allocTex(), side: allocTex(), bottom: -1 };
T[BlockType.DARK_OAK_PLANKS] = { top: allocTex(), side: -1, bottom: -1 };
T[BlockType.DARK_OAK_WOOD]   = { top: allocTex(), side: allocTex(), bottom: -1 };
T[BlockType.CARPET_RED]       = { top: allocTex(), side: -1, bottom: -1 };
T[BlockType.BANNER_ILLAGER]   = { top: allocTex(), side: allocTex(), bottom: -1 };

const TOTAL_TEXTURES = _nextIdx;
const ATLAS_ROWS = Math.ceil(TOTAL_TEXTURES / ATLAS_COLS);
const ATLAS_W = ATLAS_COLS * TEX_SIZE;
const ATLAS_H = ATLAS_ROWS * TEX_SIZE;

function texOffset(idx) {
    return {
        x: (idx % ATLAS_COLS) * TEX_SIZE,
        y: Math.floor(idx / ATLAS_COLS) * TEX_SIZE,
    };
}

export class TextureAtlas {
    constructor() {
        this.texMap = {};
        this.texture = null;
        this.material = null;
        this._generate();
    }

    _generate() {
        const canvas = document.createElement('canvas');
        canvas.width = ATLAS_W;
        canvas.height = ATLAS_H;
        const ctx = canvas.getContext('2d');
        const imgData = ctx.createImageData(ATLAS_W, ATLAS_H);
        const d = imgData.data;
        // Fill transparent
        d.fill(0);

        const aw = ATLAS_W;

        // Helper to get pixel offset in atlas
        const at = (idx) => texOffset(idx);

        // Generate each texture
        // GRASS
        const grassTop = at(T[BlockType.GRASS].top);
        genGrassTop(d, grassTop.x, grassTop.y, aw);
        const grassSide = at(T[BlockType.GRASS].side);
        genGrassSide(d, grassSide.x, grassSide.y, aw);

        // DIRT
        const dirt = at(T[BlockType.DIRT].top);
        genDirt(d, dirt.x, dirt.y, aw);
        // Grass bottom = dirt
        T[BlockType.GRASS].bottom = T[BlockType.DIRT].top;

        // STONE
        const stone = at(T[BlockType.STONE].top);
        genStone(d, stone.x, stone.y, aw);

        // WOOD
        const woodTop = at(T[BlockType.WOOD].top);
        genWoodTop(d, woodTop.x, woodTop.y, aw);
        const woodSide = at(T[BlockType.WOOD].side);
        genWoodSide(d, woodSide.x, woodSide.y, aw);
        T[BlockType.WOOD].bottom = T[BlockType.WOOD].top;

        // LEAVES
        const leaves = at(T[BlockType.LEAVES].top);
        genLeaves(d, leaves.x, leaves.y, aw);

        // SAND
        const sand = at(T[BlockType.SAND].top);
        genSand(d, sand.x, sand.y, aw);

        // WATER
        const water = at(T[BlockType.WATER].top);
        genWater(d, water.x, water.y, aw);

        // BEDROCK
        const bedrock = at(T[BlockType.BEDROCK].top);
        genBedrock(d, bedrock.x, bedrock.y, aw);

        // PLANKS
        const planks = at(T[BlockType.PLANKS].top);
        genPlanks(d, planks.x, planks.y, aw);

        // COBBLESTONE
        const cobble = at(T[BlockType.COBBLESTONE].top);
        genCobblestone(d, cobble.x, cobble.y, aw);

        // BRICK
        const brick = at(T[BlockType.BRICK].top);
        genBrick(d, brick.x, brick.y, aw);

        // GLASS
        const glass = at(T[BlockType.GLASS].top);
        genGlass(d, glass.x, glass.y, aw);

        // ORES
        const ironOre = at(T[BlockType.IRON_ORE].top);
        genOre(d, ironOre.x, ironOre.y, aw, 200, 170, 150, 140);
        const goldOre = at(T[BlockType.GOLD_ORE].top);
        genOre(d, goldOre.x, goldOre.y, aw, 240, 210, 60, 141);
        const diamondOre = at(T[BlockType.DIAMOND_ORE].top);
        genOre(d, diamondOre.x, diamondOre.y, aw, 100, 220, 230, 142);
        const coalOre = at(T[BlockType.COAL_ORE].top);
        genOre(d, coalOre.x, coalOre.y, aw, 30, 30, 30, 143);

        // SNOW
        const snow = at(T[BlockType.SNOW].top);
        genSnow(d, snow.x, snow.y, aw);

        // ICE
        const ice = at(T[BlockType.ICE].top);
        genIce(d, ice.x, ice.y, aw);

        // CLAY
        const clay = at(T[BlockType.CLAY].top);
        genNoisy(d, clay.x, clay.y, aw, 160, 148, 140, 0.03, 150);

        // GRAVEL
        const gravel = at(T[BlockType.GRAVEL].top);
        genNoisy(d, gravel.x, gravel.y, aw, 130, 125, 120, 0.06, 151);

        // MOSSY STONE
        const mossy = at(T[BlockType.MOSSY_STONE].top);
        genStone(d, mossy.x, mossy.y, aw);
        // Add green moss patches
        const mossRng = seededRandom(155);
        for (let y = 0; y < TEX_SIZE; y++) {
            for (let x = 0; x < TEX_SIZE; x++) {
                if (mossRng() < 0.25) {
                    setPixel(d, mossy.x + x, mossy.y + y, aw, 60 + mossRng()*30, 100 + mossRng()*40, 50 + mossRng()*20);
                }
            }
        }

        // OBSIDIAN
        const obsidian = at(T[BlockType.OBSIDIAN].top);
        genObsidian(d, obsidian.x, obsidian.y, aw);

        // TNT
        const tntTop = at(T[BlockType.TNT].top);
        genNoisy(d, tntTop.x, tntTop.y, aw, 160, 120, 60, 0.03, 160);
        const tntSide = at(T[BlockType.TNT].side);
        genTNT(d, tntSide.x, tntSide.y, aw);
        T[BlockType.TNT].bottom = T[BlockType.TNT].top;

        // BOOKSHELF (top/bottom = planks, side = books)
        T[BlockType.BOOKSHELF].top = T[BlockType.PLANKS].top;
        T[BlockType.BOOKSHELF].bottom = T[BlockType.PLANKS].top;
        const bookSide = at(T[BlockType.BOOKSHELF].side);
        genBookshelfSide(d, bookSide.x, bookSide.y, aw);

        // WOOLS
        const ww = at(T[BlockType.WOOL_WHITE].top);
        genWool(d, ww.x, ww.y, aw, 230, 230, 230, 170);
        const wr = at(T[BlockType.WOOL_RED].top);
        genWool(d, wr.x, wr.y, aw, 180, 50, 45, 171);
        const wb = at(T[BlockType.WOOL_BLUE].top);
        genWool(d, wb.x, wb.y, aw, 50, 70, 180, 172);
        const wg = at(T[BlockType.WOOL_GREEN].top);
        genWool(d, wg.x, wg.y, aw, 60, 150, 55, 173);
        const wy = at(T[BlockType.WOOL_YELLOW].top);
        genWool(d, wy.x, wy.y, aw, 215, 200, 60, 174);

        // BED
        const bedTop = at(T[BlockType.BED].top);
        genBedTop(d, bedTop.x, bedTop.y, aw);
        const bedSide = at(T[BlockType.BED].side);
        genBedSide(d, bedSide.x, bedSide.y, aw);
        T[BlockType.BED].bottom = T[BlockType.PLANKS].top; // wood bottom

        // CHEST
        const chestTop = at(T[BlockType.CHEST].top);
        genChestTop(d, chestTop.x, chestTop.y, aw);
        const chestSide = at(T[BlockType.CHEST].side);
        genChestSide(d, chestSide.x, chestSide.y, aw);
        T[BlockType.CHEST].bottom = T[BlockType.PLANKS].top; // wood bottom

        // TORCH
        const torchTex = at(T[BlockType.TORCH_BLOCK].top);
        genNoisy(d, torchTex.x, torchTex.y, aw, 180, 140, 40, 0.05, 190);

        // OAK STAIRS (reuse planks texture)
        const oakStTop = at(T[BlockType.STAIRS_OAK].top);
        genPlanks(d, oakStTop.x, oakStTop.y, aw);
        const oakStSide = at(T[BlockType.STAIRS_OAK].side);
        genPlanks(d, oakStSide.x, oakStSide.y, aw);
        T[BlockType.STAIRS_OAK].bottom = T[BlockType.PLANKS].top;

        // COBBLE STAIRS
        const cobStTop = at(T[BlockType.STAIRS_COBBLE].top);
        genCobblestone(d, cobStTop.x, cobStTop.y, aw);
        const cobStSide = at(T[BlockType.STAIRS_COBBLE].side);
        genCobblestone(d, cobStSide.x, cobStSide.y, aw);
        T[BlockType.STAIRS_COBBLE].bottom = T[BlockType.COBBLESTONE].top;

        // DARK OAK STAIRS
        const dkStTop = at(T[BlockType.STAIRS_DARK_OAK].top);
        genNoisy(d, dkStTop.x, dkStTop.y, aw, 75, 45, 20, 0.15, 80);
        const dkStSide = at(T[BlockType.STAIRS_DARK_OAK].side);
        genNoisy(d, dkStSide.x, dkStSide.y, aw, 70, 42, 18, 0.12, 75);
        T[BlockType.STAIRS_DARK_OAK].bottom = T[BlockType.STAIRS_DARK_OAK].top;

        // DARK OAK PLANKS
        const dkPlTop = at(T[BlockType.DARK_OAK_PLANKS].top);
        genNoisy(d, dkPlTop.x, dkPlTop.y, aw, 75, 45, 20, 0.12, 80);

        // DARK OAK WOOD (bark — dark vertical lines)
        const dkWdTop = at(T[BlockType.DARK_OAK_WOOD].top);
        genNoisy(d, dkWdTop.x, dkWdTop.y, aw, 55, 35, 15, 0.2, 60);
        const dkWdSide = at(T[BlockType.DARK_OAK_WOOD].side);
        genNoisy(d, dkWdSide.x, dkWdSide.y, aw, 50, 30, 12, 0.18, 55);

        // RED CARPET
        const carpTop = at(T[BlockType.CARPET_RED].top);
        genWool(d, carpTop.x, carpTop.y, aw, 180, 25, 25);

        // ILLAGER BANNER
        const banTop = at(T[BlockType.BANNER_ILLAGER].top);
        genNoisy(d, banTop.x, banTop.y, aw, 130, 130, 130, 0.05, 140);
        const banSide = at(T[BlockType.BANNER_ILLAGER].side);
        // Dark banner with pattern
        for (let py = 0; py < TEX_SIZE; py++) {
            for (let px = 0; px < TEX_SIZE; px++) {
                const i = ((banSide.y + py) * aw + banSide.x + px) * 4;
                const stripe = (py % 4 < 2) ? 1 : 0;
                d[i] = stripe ? 40 : 100;
                d[i+1] = stripe ? 40 : 100;
                d[i+2] = stripe ? 40 : 100;
                d[i+3] = 255;
            }
        }

        // Resolve -1 references (same as top)
        for (const blockId of Object.keys(T)) {
            const t = T[blockId];
            if (t.side === -1) t.side = t.top;
            if (t.bottom === -1) t.bottom = t.top;
        }

        // Write image data
        ctx.putImageData(imgData, 0, 0);

        // Create Three.js texture
        this.texture = new THREE.CanvasTexture(canvas);
        this.texture.magFilter = THREE.NearestFilter;
        this.texture.minFilter = THREE.NearestFilter;
        this.texture.colorSpace = THREE.SRGBColorSpace;

        // Shared material
        this.material = new THREE.MeshLambertMaterial({
            map: this.texture,
            vertexColors: true,
            alphaTest: 0.1,
            transparent: false,
        });

        // Build texMap for mesher: blockId -> { top: {u,v,u2,v2}, side: ..., bottom: ... }
        const uStep = TEX_SIZE / ATLAS_W;
        const vStep = TEX_SIZE / ATLAS_H;

        for (const blockId of Object.keys(T)) {
            const t = T[blockId];
            this.texMap[blockId] = {
                top: this._uvRect(t.top, uStep, vStep),
                side: this._uvRect(t.side, uStep, vStep),
                bottom: this._uvRect(t.bottom, uStep, vStep),
            };
        }
    }

    _uvRect(idx, uStep, vStep) {
        const col = idx % ATLAS_COLS;
        const row = Math.floor(idx / ATLAS_COLS);
        return {
            u: col * uStep,
            v: 1 - (row + 1) * vStep, // flip Y for OpenGL
            u2: (col + 1) * uStep,
            v2: 1 - row * vStep,
        };
    }

    getUVs(blockId, faceIndex) {
        const entry = this.texMap[blockId];
        if (!entry) return null;
        if (faceIndex === 2) return entry.top;       // +Y
        if (faceIndex === 3) return entry.bottom;     // -Y
        return entry.side;
    }
}
