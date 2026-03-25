export const CHUNK_SIZE = 16;
export const CHUNK_HEIGHT = 128;

export function worldToChunk(wx, wz) {
    return {
        cx: Math.floor(wx / CHUNK_SIZE),
        cz: Math.floor(wz / CHUNK_SIZE),
        lx: ((wx % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE,
        lz: ((wz % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE,
    };
}

export function chunkToWorld(cx, cz) {
    return {
        wx: cx * CHUNK_SIZE,
        wz: cz * CHUNK_SIZE,
    };
}

// Face directions: +X, -X, +Y, -Y, +Z, -Z
export const FACES = [
    { dir: [1, 0, 0], normal: [1, 0, 0] },   // right
    { dir: [-1, 0, 0], normal: [-1, 0, 0] },  // left
    { dir: [0, 1, 0], normal: [0, 1, 0] },    // top
    { dir: [0, -1, 0], normal: [0, -1, 0] },  // bottom
    { dir: [0, 0, 1], normal: [0, 0, 1] },    // front
    { dir: [0, 0, -1], normal: [0, 0, -1] },  // back
];

// Vertices for each face (two triangles = 6 indices per face)
// Each face has 4 vertices, indexed as 2 triangles
export const FACE_VERTICES = [
    // +X face
    { corners: [[1,0,0],[1,1,0],[1,1,1],[1,0,1]] },
    // -X face
    { corners: [[0,0,1],[0,1,1],[0,1,0],[0,0,0]] },
    // +Y face
    { corners: [[0,1,0],[0,1,1],[1,1,1],[1,1,0]] },
    // -Y face
    { corners: [[0,0,1],[0,0,0],[1,0,0],[1,0,1]] },
    // +Z face
    { corners: [[0,0,1],[1,0,1],[1,1,1],[0,1,1]] },
    // -Z face
    { corners: [[1,0,0],[0,0,0],[0,1,0],[1,1,0]] },
];
