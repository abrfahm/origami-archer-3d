import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildOrigamiArcher, MATERIALS } from './archer_geometry.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// sRGB -> linear conversion for glTF 2.0 PBR materials & vertex colors
function srgbToLinear(c) {
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

// ============================================================================
// 1. EXPORT BINARY glTF 2.0 (.glb)
// ============================================================================
function exportGLB(model, outPath) {
  const matKeys = Object.keys(MATERIALS);
  const matIndex = Object.fromEntries(matKeys.map((k, i) => [k, i]));

  // glTF materials (matte papercraft PBR; use white baseColorFactor * COLOR_0 vertex colors
  // so per-facet origami shading variation is preserved faithfully, while material roughness/metallicity stay accurate)
  const gltfMaterials = matKeys.map((k) => {
    const m = MATERIALS[k];
    return {
      name: m.name,
      pbrMetallicRoughness: {
        baseColorFactor: [1.0, 1.0, 1.0, 1.0],
        metallicFactor: m.metal,
        roughnessFactor: m.rough,
      },
      doubleSided: false,
    };
  });

  const bufferChunks = [];
  const bufferViews = [];
  const accessors = [];
  const meshes = [];
  const nodes = [];
  let byteOffset = 0;

  function appendBuffer(typedArray, target) {
    const raw = Buffer.from(typedArray.buffer, typedArray.byteOffset, typedArray.byteLength);
    const pad = (4 - (raw.length % 4)) % 4;
    const chunk = pad ? Buffer.concat([raw, Buffer.alloc(pad)]) : raw;
    const viewIdx = bufferViews.length;
    bufferViews.push({
      buffer: 0,
      byteOffset,
      byteLength: raw.length,
      ...(target ? { target } : {}),
    });
    bufferChunks.push(chunk);
    byteOffset += chunk.length;
    return viewIdx;
  }

  for (const [partName, tris] of model.parts.entries()) {
    if (!tris.length) continue;

    // Group triangles in this part by material key
    const byMat = new Map();
    for (const t of tris) {
      if (!byMat.has(t.mat)) byMat.set(t.mat, []);
      byMat.get(t.mat).push(t);
    }

    const primitives = [];
    for (const [matKey, matTris] of byMat.entries()) {
      const vCount = matTris.length * 3;
      const posArr = new Float32Array(vCount * 3);
      const nrmArr = new Float32Array(vCount * 3);
      const colArr = new Float32Array(vCount * 3);

      let minP = [Infinity, Infinity, Infinity];
      let maxP = [-Infinity, -Infinity, -Infinity];

      let o = 0;
      for (const t of matTris) {
        const lc = [srgbToLinear(t.col[0]), srgbToLinear(t.col[1]), srgbToLinear(t.col[2])];
        for (const p of [t.a, t.b, t.c]) {
          posArr[o] = p[0]; posArr[o + 1] = p[1]; posArr[o + 2] = p[2];
          nrmArr[o] = t.n[0]; nrmArr[o + 1] = t.n[1]; nrmArr[o + 2] = t.n[2];
          colArr[o] = lc[0]; colArr[o + 1] = lc[1]; colArr[o + 2] = lc[2];
          for (let k = 0; k < 3; k++) {
            if (p[k] < minP[k]) minP[k] = p[k];
            if (p[k] > maxP[k]) maxP[k] = p[k];
          }
          o += 3;
        }
      }

      const posBV = appendBuffer(posArr, 34962);
      const nrmBV = appendBuffer(nrmArr, 34962);
      const colBV = appendBuffer(colArr, 34962);

      const posAcc = accessors.length;
      accessors.push({ bufferView: posBV, componentType: 5126, count: vCount, type: 'VEC3', min: minP, max: maxP });
      const nrmAcc = accessors.length;
      accessors.push({ bufferView: nrmBV, componentType: 5126, count: vCount, type: 'VEC3' });
      const colAcc = accessors.length;
      accessors.push({ bufferView: colBV, componentType: 5126, count: vCount, type: 'VEC3' });

      primitives.push({
        attributes: { POSITION: posAcc, NORMAL: nrmAcc, COLOR_0: colAcc },
        material: matIndex[matKey],
        mode: 4, // TRIANGLES
      });
    }

    const meshIdx = meshes.length;
    meshes.push({ name: partName, primitives });
    nodes.push({ name: partName, mesh: meshIdx });
  }

  // Root node containing all body part nodes
  const childIndices = nodes.map((_, i) => i);
  const rootIdx = nodes.length;
  nodes.push({ name: 'OrigamiArcher', children: childIndices });

  const binBuf = Buffer.concat(bufferChunks);
  const gltf = {
    asset: { version: '2.0', generator: 'OrigamiArcher3D Procedural Builder' },
    scene: 0,
    scenes: [{ name: 'OrigamiArcherScene', nodes: [rootIdx] }],
    nodes,
    meshes,
    materials: gltfMaterials,
    accessors,
    bufferViews,
    buffers: [{ byteLength: binBuf.length }],
  };

  let jsonStr = JSON.stringify(gltf);
  const jsonBufRaw = Buffer.from(jsonStr, 'utf8');
  const jsonPad = (4 - (jsonBufRaw.length % 4)) % 4;
  const jsonBuf = jsonPad ? Buffer.concat([jsonBufRaw, Buffer.alloc(jsonPad, 0x20)]) : jsonBufRaw;

  const totalLen = 12 + 8 + jsonBuf.length + 8 + binBuf.length;
  const header = Buffer.alloc(12);
  header.write('glTF', 0, 4, 'ascii');
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(totalLen, 8);

  const jsonChunkHdr = Buffer.alloc(8);
  jsonChunkHdr.writeUInt32LE(jsonBuf.length, 0);
  jsonChunkHdr.writeUInt32LE(0x4e4f534a, 4); // JSON

  const binChunkHdr = Buffer.alloc(8);
  binChunkHdr.writeUInt32LE(binBuf.length, 0);
  binChunkHdr.writeUInt32LE(0x004e4942, 4); // BIN

  fs.writeFileSync(outPath, Buffer.concat([header, jsonChunkHdr, jsonBuf, binChunkHdr, binBuf]));
}

// ============================================================================
// 2. EXPORT WAVEFRONT .OBJ + .MTL
// ============================================================================
function exportOBJ(model, objPath, mtlPath) {
  const mtlName = path.basename(mtlPath);
  const mtlLines = ['# Origami Archer 3D — Papercraft Materials'];
  for (const [, m] of Object.entries(MATERIALS)) {
    mtlLines.push(
      `newmtl ${m.name}`,
      `Ka ${(m.rgb[0] * 0.25).toFixed(4)} ${(m.rgb[1] * 0.25).toFixed(4)} ${(m.rgb[2] * 0.25).toFixed(4)}`,
      `Kd ${m.rgb[0].toFixed(4)} ${m.rgb[1].toFixed(4)} ${m.rgb[2].toFixed(4)}`,
      `Ks ${(m.metal > 0 ? 0.35 : 0.06).toFixed(4)} ${(m.metal > 0 ? 0.35 : 0.06).toFixed(4)} ${(m.metal > 0 ? 0.35 : 0.06).toFixed(4)}`,
      `Ns ${(m.metal > 0 ? 64 : 12).toFixed(1)}`,
      `d 1.0`,
      `illum 2`,
      ''
    );
  }
  fs.writeFileSync(mtlPath, mtlLines.join('\n'));

  const objLines = [
    '# Origami Archer 3D Model',
    `mtllib ${mtlName}`,
    '',
  ];
  let vOffset = 1;
  let vnOffset = 1;

  for (const [partName, tris] of model.parts.entries()) {
    objLines.push(`o ${partName}`);
    let curMat = null;
    for (const t of tris) {
      const mName = MATERIALS[t.mat].name;
      if (mName !== curMat) {
        objLines.push(`usemtl ${mName}`);
        curMat = mName;
      }
      objLines.push(
        `v ${t.a[0].toFixed(5)} ${t.a[1].toFixed(5)} ${t.a[2].toFixed(5)}`,
        `v ${t.b[0].toFixed(5)} ${t.b[1].toFixed(5)} ${t.b[2].toFixed(5)}`,
        `v ${t.c[0].toFixed(5)} ${t.c[1].toFixed(5)} ${t.c[2].toFixed(5)}`,
        `vn ${t.n[0].toFixed(5)} ${t.n[1].toFixed(5)} ${t.n[2].toFixed(5)}`,
        `f ${vOffset}//${vnOffset} ${vOffset + 1}//${vnOffset} ${vOffset + 2}//${vnOffset}`
      );
      vOffset += 3;
      vnOffset += 1;
    }
    objLines.push('');
  }
  fs.writeFileSync(objPath, objLines.join('\n'));
}

// ============================================================================
// 3. EXPORT BINARY .STL (for 3D printing / CAD inspection)
// ============================================================================
function exportSTL(model, stlPath) {
  const allTris = [];
  for (const tris of model.parts.values()) allTris.push(...tris);
  const buf = Buffer.alloc(84 + allTris.length * 50);
  buf.write('Origami Archer 3D Model (Meters, Y-up)', 0, 80, 'ascii');
  buf.writeUInt32LE(allTris.length, 80);
  let off = 84;
  for (const t of allTris) {
    buf.writeFloatLE(t.n[0], off);     buf.writeFloatLE(t.n[1], off + 4);  buf.writeFloatLE(t.n[2], off + 8);
    buf.writeFloatLE(t.a[0], off + 12); buf.writeFloatLE(t.a[1], off + 16); buf.writeFloatLE(t.a[2], off + 20);
    buf.writeFloatLE(t.b[0], off + 24); buf.writeFloatLE(t.b[1], off + 28); buf.writeFloatLE(t.b[2], off + 32);
    buf.writeFloatLE(t.c[0], off + 36); buf.writeFloatLE(t.c[1], off + 40); buf.writeFloatLE(t.c[2], off + 44);
    buf.writeUInt16LE(0, off + 48);
    off += 50;
  }
  fs.writeFileSync(stlPath, buf);
}

// Run all exports
const model = buildOrigamiArcher();
const glbPath = path.join(__dirname, 'origami_archer.glb');
const objPath = path.join(__dirname, 'origami_archer.obj');
const mtlPath = path.join(__dirname, 'origami_archer.mtl');
const stlPath = path.join(__dirname, 'origami_archer.stl');

exportGLB(model, glbPath);
exportOBJ(model, objPath, mtlPath);
exportSTL(model, stlPath);

console.log('Built Origami Archer 3D Model successfully!');
console.log('Stats:', model.stats);
console.log('Bounds min:', model.bounds.min.map((n) => +n.toFixed(3)));
console.log('Bounds max:', model.bounds.max.map((n) => +n.toFixed(3)));
console.log('Files written:');
for (const p of [glbPath, objPath, mtlPath, stlPath]) {
  console.log(`  ${path.basename(p)}: ${(fs.statSync(p).size / 1024).toFixed(1)} KB`);
}
