import * as THREE from 'three';
import { CHUNK_SIZE, CHUNK_HEIGHT, FACES, FACE_VERTICES } from '../utils/CoordUtils.js';
import { BlockType, BlockDefs } from './BlockTypes.js';

// AO darkness levels: 0 = fully lit, 3 = darkest corner
const AO_CURVE = [1.0, 0.75, 0.55, 0.4];

function _isSolid(chunk, world, x, y, z, worldX, worldZ) {
    if (y < 0 || y >= CHUNK_HEIGHT) return false;
    let id;
    if (x < 0 || x >= CHUNK_SIZE || z < 0 || z >= CHUNK_SIZE) {
        id = world.getBlock(worldX + x, y, worldZ + z);
    } else {
        id = chunk.getBlock(x, y, z);
    }
    const def = BlockDefs[id];
    return def && def.solid;
}

// Compute AO value for a vertex on a face
// side1, side2 = adjacent blocks, corner = diagonal block
function _vertexAO(side1, side2, corner) {
    if (side1 && side2) return 3;
    return (side1 ? 1 : 0) + (side2 ? 1 : 0) + (corner ? 1 : 0);
}

export class ChunkMesher {
    static buildMesh(chunk, world, atlas) {
        const positions = [];
        const normals = [];
        const uvs = [];
        const colors = []; // for AO tinting
        const indices = [];
        let vertexCount = 0;

        const worldX = chunk.cx * CHUNK_SIZE;
        const worldZ = chunk.cz * CHUNK_SIZE;

        for (let y = 0; y < CHUNK_HEIGHT; y++) {
            for (let z = 0; z < CHUNK_SIZE; z++) {
                for (let x = 0; x < CHUNK_SIZE; x++) {
                    const blockId = chunk.getBlock(x, y, z);
                    if (blockId === BlockType.AIR) continue;

                    const blockDef = BlockDefs[blockId];
                    if (!blockDef || !blockDef.colors) continue;

                    for (let f = 0; f < 6; f++) {
                        const face = FACES[f];
                        const nx = x + face.dir[0];
                        const ny = y + face.dir[1];
                        const nz = z + face.dir[2];

                        let neighborId;
                        if (nx < 0 || nx >= CHUNK_SIZE || nz < 0 || nz >= CHUNK_SIZE) {
                            neighborId = world.getBlock(worldX + nx, ny, worldZ + nz);
                        } else if (ny < 0 || ny >= CHUNK_HEIGHT) {
                            neighborId = BlockType.AIR;
                        } else {
                            neighborId = chunk.getBlock(nx, ny, nz);
                        }

                        const neighborDef = BlockDefs[neighborId];
                        if (neighborDef && neighborDef.solid) continue;

                        const texUV = atlas.getUVs(blockId, f) || { u: 0, v: 0, u2: 0.0625, v2: 0.0625 };

                        const faceUVs = [
                            [texUV.u,  texUV.v],
                            [texUV.u,  texUV.v2],
                            [texUV.u2, texUV.v2],
                            [texUV.u2, texUV.v],
                        ];

                        // Compute AO for each vertex of this face
                        const ao = _computeFaceAO(chunk, world, x, y, z, f, worldX, worldZ);

                        const fv = FACE_VERTICES[f];
                        for (let vi = 0; vi < 4; vi++) {
                            const corner = fv.corners[vi];
                            positions.push(x + corner[0], y + corner[1], z + corner[2]);
                            normals.push(face.normal[0], face.normal[1], face.normal[2]);
                            uvs.push(faceUVs[vi][0], faceUVs[vi][1]);

                            const aoVal = AO_CURVE[ao[vi]];
                            colors.push(aoVal, aoVal, aoVal);
                        }

                        // Fix AO anisotropy: flip quad if diagonal has better AO
                        if (ao[0] + ao[2] > ao[1] + ao[3]) {
                            indices.push(
                                vertexCount + 1, vertexCount + 2, vertexCount + 3,
                                vertexCount + 1, vertexCount + 3, vertexCount
                            );
                        } else {
                            indices.push(
                                vertexCount, vertexCount + 1, vertexCount + 2,
                                vertexCount, vertexCount + 2, vertexCount + 3
                            );
                        }
                        vertexCount += 4;
                    }
                }
            }
        }

        if (vertexCount === 0) return null;

        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
        geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
        geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
        geometry.setIndex(indices);
        geometry.computeBoundingSphere();

        const mesh = new THREE.Mesh(geometry, atlas.material);
        mesh.position.set(chunk.cx * CHUNK_SIZE, 0, chunk.cz * CHUNK_SIZE);
        mesh.castShadow = true;
        mesh.receiveShadow = true;

        return mesh;
    }
}

// Compute AO values [v0, v1, v2, v3] for each face direction
function _computeFaceAO(chunk, world, x, y, z, faceIdx, worldX, worldZ) {
    const s = (dx, dy, dz) => _isSolid(chunk, world, x + dx, y + dy, z + dz, worldX, worldZ);

    // For each face, sample the 8 neighbors in the face plane
    switch (faceIdx) {
        case 0: { // +X
            const a00 = s(1,-1,0), a01 = s(1,0,-1), a10 = s(1,0,1), a11 = s(1,1,0);
            const c00 = s(1,-1,-1), c01 = s(1,1,-1), c10 = s(1,-1,1), c11 = s(1,1,1);
            return [
                _vertexAO(a00, a01, c00), // bottom-back
                _vertexAO(a11, a01, c01), // top-back
                _vertexAO(a11, a10, c11), // top-front
                _vertexAO(a00, a10, c10), // bottom-front
            ];
        }
        case 1: { // -X
            const a00 = s(-1,-1,0), a01 = s(-1,0,1), a10 = s(-1,0,-1), a11 = s(-1,1,0);
            const c00 = s(-1,-1,1), c01 = s(-1,1,1), c10 = s(-1,-1,-1), c11 = s(-1,1,-1);
            return [
                _vertexAO(a00, a01, c00),
                _vertexAO(a11, a01, c01),
                _vertexAO(a11, a10, c11),
                _vertexAO(a00, a10, c10),
            ];
        }
        case 2: { // +Y
            const a00 = s(0,1,-1), a01 = s(-1,1,0), a10 = s(1,1,0), a11 = s(0,1,1);
            const c00 = s(-1,1,-1), c01 = s(-1,1,1), c10 = s(1,1,-1), c11 = s(1,1,1);
            return [
                _vertexAO(a00, a01, c00),
                _vertexAO(a01, a11, c01),
                _vertexAO(a11, a10, c11),
                _vertexAO(a10, a00, c10),
            ];
        }
        case 3: { // -Y
            const a00 = s(0,-1,1), a01 = s(-1,-1,0), a10 = s(1,-1,0), a11 = s(0,-1,-1);
            const c00 = s(-1,-1,1), c01 = s(-1,-1,-1), c10 = s(1,-1,1), c11 = s(1,-1,-1);
            return [
                _vertexAO(a00, a01, c00),
                _vertexAO(a01, a11, c01),
                _vertexAO(a11, a10, c11),
                _vertexAO(a10, a00, c10),
            ];
        }
        case 4: { // +Z
            const a00 = s(-1,0,1), a01 = s(0,-1,1), a10 = s(0,1,1), a11 = s(1,0,1);
            const c00 = s(-1,-1,1), c01 = s(1,-1,1), c10 = s(-1,1,1), c11 = s(1,1,1);
            return [
                _vertexAO(a01, a00, c00),
                _vertexAO(a01, a11, c01),
                _vertexAO(a10, a11, c11),
                _vertexAO(a10, a00, c10),
            ];
        }
        case 5: { // -Z
            const a00 = s(1,0,-1), a01 = s(0,-1,-1), a10 = s(0,1,-1), a11 = s(-1,0,-1);
            const c00 = s(1,-1,-1), c01 = s(-1,-1,-1), c10 = s(1,1,-1), c11 = s(-1,1,-1);
            return [
                _vertexAO(a01, a00, c00),
                _vertexAO(a01, a11, c01),
                _vertexAO(a10, a11, c11),
                _vertexAO(a10, a00, c10),
            ];
        }
        default: return [0, 0, 0, 0];
    }
}
