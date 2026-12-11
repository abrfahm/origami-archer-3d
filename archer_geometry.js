// ============================================================================
// Origami Archer 3D Model — Single Source of Truth Procedural Geometry Engine
// V5 Sculpt: Exact reference-matched architectural anime-origami face/hair
//            and bold 4-sided diamond-prism folded legs & origami boots
// ============================================================================

export const MATERIALS = {
  hair:       { name: 'Paper_Hair',       rgb: [0.24, 0.22, 0.23], rough: 0.84, metal: 0.0 },
  hair_dark:  { name: 'Paper_Hair_Dark',  rgb: [0.16, 0.14, 0.14], rough: 0.87, metal: 0.0 },
  hair_deep:  { name: 'Paper_Hair_Deep',  rgb: [0.11, 0.08, 0.07], rough: 0.88, metal: 0.0 },
  skin:       { name: 'Paper_Skin',       rgb: [0.92, 0.62, 0.37], rough: 0.82, metal: 0.0 },
  skin_warm:  { name: 'Paper_Skin_Warm',  rgb: [0.83, 0.50, 0.26], rough: 0.84, metal: 0.0 },
  mouth:      { name: 'Paper_Mouth',      rgb: [0.46, 0.21, 0.09], rough: 0.85, metal: 0.0 },
  arm_tan:    { name: 'Paper_Arm_Tan',    rgb: [0.88, 0.67, 0.46], rough: 0.85, metal: 0.0 },
  leg_tan:    { name: 'Paper_Leg_Tan',    rgb: [0.85, 0.59, 0.35], rough: 0.85, metal: 0.0 },
  leg_cuff:   { name: 'Paper_Leg_Cuff',   rgb: [0.88, 0.64, 0.41], rough: 0.84, metal: 0.0 },
  tunic_dark: { name: 'Paper_Tunic_Dark', rgb: [0.29, 0.20, 0.15], rough: 0.88, metal: 0.0 },
  tunic_mid:  { name: 'Paper_Tunic_Mid',  rgb: [0.37, 0.27, 0.21], rough: 0.87, metal: 0.0 },
  sash_taupe: { name: 'Paper_Sash_Taupe', rgb: [0.51, 0.39, 0.31], rough: 0.86, metal: 0.0 },
  cowl_dark:  { name: 'Paper_Cowl_Dark',  rgb: [0.31, 0.22, 0.16], rough: 0.88, metal: 0.0 },
  cape:       { name: 'Paper_Cape',       rgb: [0.39, 0.23, 0.13], rough: 0.88, metal: 0.0 },
  belt:       { name: 'Paper_Belt',       rgb: [0.65, 0.30, 0.14], rough: 0.82, metal: 0.0 },
  boot:       { name: 'Paper_Boot',       rgb: [0.56, 0.25, 0.09], rough: 0.82, metal: 0.0 },
  boot_dark:  { name: 'Paper_Boot_Dark',  rgb: [0.44, 0.18, 0.06], rough: 0.84, metal: 0.0 },
  bow:        { name: 'Paper_Bow_Wood',   rgb: [0.59, 0.30, 0.12], rough: 0.78, metal: 0.0 },
  bow_grip:   { name: 'Paper_Bow_Grip',   rgb: [0.23, 0.15, 0.11], rough: 0.86, metal: 0.0 },
  string:     { name: 'Paper_Bowstring',  rgb: [0.16, 0.13, 0.12], rough: 0.90, metal: 0.0 },
  shaft:      { name: 'Paper_ArrowShaft', rgb: [0.55, 0.33, 0.16], rough: 0.80, metal: 0.0 },
  fletching:  { name: 'Paper_Fletching',  rgb: [0.87, 0.63, 0.18], rough: 0.84, metal: 0.0 },
  arrowhead:  { name: 'Paper_Arrowhead',  rgb: [0.34, 0.36, 0.40], rough: 0.48, metal: 0.35 },
  eye_white:  { name: 'Paper_Eye_White',  rgb: [0.98, 0.96, 0.92], rough: 0.75, metal: 0.0 },
  eye_dark:   { name: 'Paper_Eye_Dark',   rgb: [0.09, 0.06, 0.05], rough: 0.55, metal: 0.0 },
  brow:       { name: 'Paper_Eyebrow',    rgb: [0.19, 0.09, 0.04], rough: 0.75, metal: 0.0 },
};

// ---------------- Vector & Transform Math ----------------
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const scl = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const norm = (a) => {
  const l = len(a);
  return l > 1e-8 ? [a[0] / l, a[1] / l, a[2] / l] : [0, 1, 0];
};
const lerp3 = (a, b, t) => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
const bilerp = (p00, p10, p11, p01, u, v) =>
  lerp3(lerp3(p00, p10, u), lerp3(p01, p11, u), v);

function rotX(p, rad) {
  const c = Math.cos(rad), s = Math.sin(rad);
  return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c];
}
function rotY(p, rad) {
  const c = Math.cos(rad), s = Math.sin(rad);
  return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c];
}
function rotZ(p, rad) {
  const c = Math.cos(rad), s = Math.sin(rad);
  return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]];
}
const deg = (d) => (d * Math.PI) / 180;

function makeFrame(axisDir, upHint = [0, 1, 0]) {
  const t = norm(axisDir);
  let h = upHint;
  if (Math.abs(dot(t, norm(h))) > 0.96) h = [0, 0, 1];
  const u = norm(cross(h, t));
  const v = norm(cross(t, u));
  return { t, u, v };
}

function hashTri(a, b, c) {
  const x = (a[0] + b[0] + c[0]) * 127.1 + (a[1] + b[1] + c[1]) * 311.7 + (a[2] + b[2] + c[2]) * 74.7;
  const s = Math.sin(x) * 43758.5453;
  return s - Math.floor(s);
}

// ---------------- Mesh Accumulator ----------------
class MeshBuilder {
  constructor() {
    this.parts = new Map();
  }

  _part(name) {
    if (!this.parts.has(name)) this.parts.set(name, []);
    return this.parts.get(name);
  }

  addTri(partName, a, b, c, matKey, jitter = 0.022) {
    const ab = sub(b, a), ac = sub(c, a);
    const cr = cross(ab, ac);
    if (len(cr) < 1e-10) return;
    const n = norm(cr);
    const base = MATERIALS[matKey].rgb;
    const j = jitter > 0 ? 1.0 + (hashTri(a, b, c) * 2 - 1) * jitter : 1.0;
    const col = [
      Math.min(1, Math.max(0, base[0] * j)),
      Math.min(1, Math.max(0, base[1] * j)),
      Math.min(1, Math.max(0, base[2] * j)),
    ];
    this._part(partName).push({ a, b, c, n, mat: matKey, col });
  }

  addTriOriented(partName, a, b, c, outwardRef, matKey, jitter = 0.022) {
    const ab = sub(b, a), ac = sub(c, a);
    const cr = cross(ab, ac);
    if (len(cr) < 1e-10) return;
    const center = scl(add(add(a, b), c), 1 / 3);
    const outDir = sub(center, outwardRef);
    if (dot(cr, outDir) < 0) {
      this.addTri(partName, a, c, b, matKey, jitter);
    } else {
      this.addTri(partName, a, b, c, matKey, jitter);
    }
  }

  addQuad(partName, a, b, c, d, matKey, diag = 0, jitter = 0.022) {
    if (diag === 0) {
      this.addTri(partName, a, b, c, matKey, jitter);
      this.addTri(partName, a, c, d, matKey, jitter);
    } else {
      this.addTri(partName, a, b, d, matKey, jitter);
      this.addTri(partName, b, c, d, matKey, jitter);
    }
  }

  addQuadOriented(partName, a, b, c, d, outwardRef, matKey, diag = 0, jitter = 0.022) {
    if (diag === 0) {
      this.addTriOriented(partName, a, b, c, outwardRef, matKey, jitter);
      this.addTriOriented(partName, a, c, d, outwardRef, matKey, jitter);
    } else {
      this.addTriOriented(partName, a, b, d, outwardRef, matKey, jitter);
      this.addTriOriented(partName, b, c, d, outwardRef, matKey, jitter);
    }
  }

  // Flat-plate decal extruded along a known normal (for eyes, brows, mouth — zero Z-fighting!)
  addFlatPlate(partName, pts2dOnPlane, planeNormal, thickness, matKey) {
    const n = norm(planeNormal);
    const front = pts2dOnPlane.map((p) => add(p, scl(n, thickness)));
    const back  = pts2dOnPlane;
    const N = pts2dOnPlane.length;
    const refIn = sub(pts2dOnPlane[0], scl(n, 0.05));
    for (let i = 1; i < N - 1; i++) {
      this.addTriOriented(partName, front[0], front[i], front[i + 1], refIn, matKey, 0.004);
    }
    for (let i = 0; i < N; i++) {
      const ni = (i + 1) % N;
      this.addQuadOriented(partName, back[i], back[ni], front[ni], front[i], refIn, matKey, 0, 0.004);
    }
  }

  loftRings(partName, rings, matKeys, capStart = true, capEnd = true, altDiag = false, jitter = 0.024) {
    const numRings = rings.length;
    const N = rings[0].length;
    const getMat = (i, j) => (typeof matKeys === 'function' ? matKeys(i, j) : matKeys);

    const ringCenter = (ring) => {
      let s = [0, 0, 0];
      for (const p of ring) s = add(s, p);
      return scl(s, 1 / ring.length);
    };
    const centers = rings.map(ringCenter);

    for (let i = 0; i < numRings - 1; i++) {
      const r0 = rings[i], r1 = rings[i + 1];
      const midC = lerp3(centers[i], centers[i + 1], 0.5);
      for (let j = 0; j < N; j++) {
        const jn = (j + 1) % N;
        const a = r0[j], b = r0[jn], c = r1[jn], d = r1[j];
        const m = getMat(i, j);
        const flip = altDiag ? ((i + j) % 2 === 1) : false;
        if (!flip) {
          this.addTriOriented(partName, a, b, c, midC, m, jitter);
          this.addTriOriented(partName, a, c, d, midC, m, jitter);
        } else {
          this.addTriOriented(partName, a, b, d, midC, m, jitter);
          this.addTriOriented(partName, b, c, d, midC, m, jitter);
        }
      }
    }

    if (capStart) {
      const r0 = rings[0], c0 = centers[0];
      const inward = centers.length > 1 ? centers[1] : add(c0, [0, 1, 0]);
      for (let j = 0; j < N; j++) {
        const jn = (j + 1) % N;
        this.addTriOriented(partName, c0, r0[j], r0[jn], inward, getMat(0, j), jitter);
      }
    }
    if (capEnd) {
      const rl = rings[numRings - 1], cl = centers[numRings - 1];
      const inward = centers.length > 1 ? centers[numRings - 2] : add(cl, [0, -1, 0]);
      for (let j = 0; j < N; j++) {
        const jn = (j + 1) % N;
        this.addTriOriented(partName, cl, rl[j], rl[jn], inward, getMat(numRings - 1, j), jitter);
      }
    }
  }

  thickSheet(partName, grid, thickness, matFront, matBack = null, diagFn = null, jitter = 0.025) {
    const R = grid.length, C = grid[0].length;
    const mb = matBack || matFront;
    const front = Array.from({ length: R }, () => new Array(C));
    const back = Array.from({ length: R }, () => new Array(C));

    for (let r = 0; r < R; r++) {
      for (let c = 0; c < C; c++) {
        const p = grid[r][c];
        const pr = grid[Math.min(R - 1, r + 1)][c];
        const mr = grid[Math.max(0, r - 1)][c];
        const pc = grid[r][Math.min(C - 1, c + 1)];
        const mc = grid[r][Math.max(0, c - 1)];
        const dr = sub(pr, mr);
        const dc = sub(pc, mc);
        let n = cross(dc, dr);
        if (len(n) < 1e-7) n = [0, 0, 1];
        n = norm(n);
        front[r][c] = add(p, scl(n, thickness * 0.5));
        back[r][c]  = add(p, scl(n, -thickness * 0.5));
      }
    }

    for (let r = 0; r < R - 1; r++) {
      for (let c = 0; c < C - 1; c++) {
        const d = diagFn ? diagFn(r, c) : ((r + c) % 2);
        const f00 = front[r][c], f01 = front[r][c + 1], f11 = front[r + 1][c + 1], f10 = front[r + 1][c];
        const b00 = back[r][c],  b01 = back[r][c + 1],  b11 = back[r + 1][c + 1],  b10 = back[r + 1][c];
        this.addQuad(partName, f00, f01, f11, f10, matFront, d, jitter);
        this.addQuad(partName, b00, b10, b11, b01, mb, 1 - d, jitter);
      }
    }

    for (let c = 0; c < C - 1; c++) {
      this.addQuad(partName, front[0][c], back[0][c], back[0][c + 1], front[0][c + 1], matFront, 0, jitter);
      this.addQuad(partName, front[R - 1][c + 1], back[R - 1][c + 1], back[R - 1][c], front[R - 1][c], matFront, 0, jitter);
    }
    for (let r = 0; r < R - 1; r++) {
      this.addQuad(partName, front[r + 1][0], back[r + 1][0], back[r][0], front[r][0], matFront, 0, jitter);
      this.addQuad(partName, front[r][C - 1], back[r][C - 1], back[r + 1][C - 1], front[r + 1][C - 1], matFront, 0, jitter);
    }
  }

  addFoldedFlap(partName, topL, topM, topR, midL, midM, midR, tip, thickness, matFront, matSide = null) {
    const tipL = lerp3(tip, midL, 0.06);
    const tipR = lerp3(tip, midR, 0.06);
    const grid = [
      [topL, topM, topR],
      [midL, midM, midR],
      [tipL, tip,  tipR],
    ];
    this.thickSheet(partName, grid, thickness, matFront, matSide || matFront, (r, c) => (c === 0 ? 0 : 1), 0.028);
  }

  addSpike(partName, baseRing, tip, matKey, jitter = 0.022) {
    let center = [0, 0, 0];
    for (const p of baseRing) center = add(center, p);
    center = scl(center, 1 / baseRing.length);
    const interior = lerp3(center, tip, 0.35);
    const N = baseRing.length;
    for (let i = 0; i < N; i++) {
      const ni = (i + 1) % N;
      this.addTriOriented(partName, baseRing[i], baseRing[ni], tip, interior, matKey, jitter);
      if (i > 0 && i < N - 1) {
        this.addTriOriented(partName, baseRing[0], baseRing[i], baseRing[ni], interior, matKey, jitter);
      }
    }
  }

  addLimbPath(partName, nodes, sides, matFn, capStart = true, capEnd = true, profileTwist = 0, altDiag = false) {
    const rings = [];
    for (let i = 0; i < nodes.length; i++) {
      const p = nodes[i].p;
      const rx = nodes[i].rx;
      const ry = nodes[i].ry ?? rx;
      const up = nodes[i].up || [0, 0, 1];
      let dir;
      if (i === 0) dir = sub(nodes[1].p, p);
      else if (i === nodes.length - 1) dir = sub(p, nodes[i - 1].p);
      else dir = add(norm(sub(nodes[i + 1].p, p)), norm(sub(p, nodes[i - 1].p)));
      const { u, v } = makeFrame(dir, up);
      const ring = [];
      const twist = (nodes[i].twist ?? profileTwist);
      for (let k = 0; k < sides; k++) {
        const ang = (k / sides) * Math.PI * 2 + twist;
        const sharp = nodes[i].sharp ? (1 + nodes[i].sharp * ((k % 2 === 0) ? 1 : -0.55)) : 1;
        const x = Math.cos(ang) * rx * sharp;
        const y = Math.sin(ang) * ry * sharp;
        ring.push(add(add(p, scl(u, x)), scl(v, y)));
      }
      rings.push(ring);
    }
    this.loftRings(partName, rings, matFn, capStart, capEnd, altDiag, 0.022);
    return rings;
  }

  computeCreaseEdges(thresholdDeg = 34) {
    const cosThresh = Math.cos(deg(thresholdDeg));
    const edgeMap = new Map();
    const keyPt = (p) => `${Math.round(p[0] * 1800)},${Math.round(p[1] * 1800)},${Math.round(p[2] * 1800)}`;
    const result = [];

    for (const [partName, tris] of this.parts.entries()) {
      if (partName === 'Eyes') continue;
      for (const t of tris) {
        const pts = [t.a, t.b, t.c];
        for (let i = 0; i < 3; i++) {
          const p0 = pts[i], p1 = pts[(i + 1) % 3];
          const k0 = keyPt(p0), k1 = keyPt(p1);
          const ek = k0 < k1 ? `${k0}|${k1}` : `${k1}|${k0}`;
          if (!edgeMap.has(ek)) {
            edgeMap.set(ek, { p0, p1, normals: [t.n] });
          } else {
            edgeMap.get(ek).normals.push(t.n);
          }
        }
      }
    }

    for (const e of edgeMap.values()) {
      if (e.normals.length === 1) {
        result.push([e.p0, e.p1]);
      } else {
        let sharp = false;
        for (let i = 0; i < e.normals.length; i++) {
          for (let j = i + 1; j < e.normals.length; j++) {
            if (dot(e.normals[i], e.normals[j]) < cosThresh) {
              sharp = true;
              break;
            }
          }
          if (sharp) break;
        }
        if (sharp) result.push([e.p0, e.p1]);
      }
    }
    return result;
  }
}

// ============================================================================
// MODULE 1: ARCHITECTURAL ANIME-ORIGAMI HEAD, FACE, EYES, MOUTH & HAIR (V5)
// Sculpted directly from ref_face_zoom.png — expansive flat origami planes!
// ============================================================================
function buildHead(mb) {
  const headPos = [0.068, 1.335, 0.032];
  // 44° 3/4 yaw matches ref_face_zoom.png: BOTH eyes, crisp nose, sleek mouth & cheek fold visible!
  const yaw = deg(44);
  const pitch = deg(3);
  const roll = deg(-2);

  const toW = (p) => add(rotY(rotZ(rotX(p, pitch), roll), yaw), headPos);
  const headCenter = toW([0, 0.01, -0.005]);

  // ---- EXPLICIT ARCHITECTURAL FACE TOPOLOGY (Razor-clean origami planes!) ----
  const C_chin     = toW([0, -0.116,  0.105]);
  const C_subnose  = toW([0, -0.044,  0.116]);
  const C_brow     = toW([0,  0.040,  0.116]);
  const C_foreTop  = toW([0,  0.094,  0.096]);
  const C_crownTop = toW([0,  0.128, -0.010]);
  const C_backTop  = toW([0,  0.088, -0.104]);
  const C_backMid  = toW([0,  0.015, -0.110]);
  const C_nape     = toW([0, -0.062, -0.064]);
  const C_jawUnder = toW([0, -0.082,  0.018]);

  for (const s of [-1, 1]) {
    const F_browOut   = toW([s * 0.072,  0.040,  0.087]);
    const F_cheekMid  = toW([s * 0.065, -0.036,  0.090]);
    const F_foreSide  = toW([s * 0.078,  0.090,  0.068]);

    const S_jawCorner = toW([s * 0.076, -0.040,  0.014]);
    const S_temple    = toW([s * 0.092,  0.022,  0.016]);
    const S_sideTop   = toW([s * 0.094,  0.084,  0.004]);

    const B_lower     = toW([s * 0.074, -0.048, -0.060]);
    const B_mid       = toW([s * 0.088,  0.018, -0.086]);
    const B_top       = toW([s * 0.080,  0.084, -0.078]);

    // 1. Expansive flat front-upper face plane
    mb.addQuadOriented('Head', C_brow, F_browOut, F_cheekMid, C_subnose, headCenter, 'skin', 0, 0.007);
    // 2. Expansive flat lower-front face plane
    mb.addTriOriented('Head', C_subnose, F_cheekMid, C_chin, headCenter, 'skin', 0.007);
    // 3. Forehead plane
    mb.addQuadOriented('Head', C_foreTop, F_foreSide, F_browOut, C_brow, headCenter, 'skin', 0, 0.008);
    // 4. Large flat warm-shaded side-cheek & jaw plane
    mb.addQuadOriented('Head', F_browOut, S_temple, S_jawCorner, F_cheekMid, headCenter, 'skin_warm', 1, 0.007);
    mb.addTriOriented('Head', F_cheekMid, S_jawCorner, C_chin, headCenter, 'skin_warm', 0.007);
    // 5. Sleek dark diagonal temple/sideburn hairline (directly matching ref_face_zoom!)
    mb.addQuadOriented('Head', F_foreSide, S_sideTop, S_temple, F_browOut, headCenter, 'hair_deep', 1, 0.010);
    // 6. Underside jaw plane
    mb.addTriOriented('Head', C_chin, S_jawCorner, C_jawUnder, headCenter, 'skin_warm', 0.010);
    mb.addQuadOriented('Head', S_jawCorner, B_lower, C_nape, C_jawUnder, headCenter, 'skin_warm', 0, 0.010);
    // 7. Back cranium shell
    mb.addQuadOriented('Head', S_sideTop, B_top, B_mid, S_temple, headCenter, 'hair_deep', 0, 0.012);
    mb.addQuadOriented('Head', S_temple, B_mid, B_lower, S_jawCorner, headCenter, 'hair_deep', 0, 0.012);
    mb.addQuadOriented('Head', B_top, C_backTop, C_backMid, B_mid, headCenter, 'hair_deep', 0, 0.012);
    mb.addQuadOriented('Head', B_mid, C_backMid, C_nape, B_lower, headCenter, 'hair_deep', 0, 0.012);
    mb.addTriOriented('Head', C_foreTop, C_crownTop, F_foreSide, headCenter, 'hair', 0.012);
    mb.addTriOriented('Head', F_foreSide, C_crownTop, S_sideTop, headCenter, 'hair', 0.012);
    mb.addTriOriented('Head', S_sideTop, C_crownTop, B_top, headCenter, 'hair', 0.012);
    mb.addTriOriented('Head', B_top, C_crownTop, C_backTop, headCenter, 'hair', 0.012);

    // ---- EXACT FLUSH ANIME-ORIGAMI EYE & FIERCE EYEBROW ----
    const faceQuadPt = (u, v) => bilerp(C_brow, F_browOut, F_cheekMid, C_subnose, u, v);
    let fNrm = cross(sub(F_browOut, C_brow), sub(C_subnose, C_brow));
    if (dot(fNrm, sub(faceQuadPt(0.5, 0.5), headCenter)) < 0) fNrm = scl(fNrm, -1);
    fNrm = norm(fNrm);
    const onFace = (u, v, lift) => add(faceQuadPt(u, v), scl(fNrm, lift));

    // Fierce tapered warrior eyebrow
    mb.addFlatPlate('Eyes', [
      onFace(0.08, 0.26, 0.0020),
      onFace(0.12, 0.17, 0.0020),
      onFace(0.68, 0.04, 0.0020),
      onFace(0.90, 0.10, 0.0020),
      onFace(0.66, 0.15, 0.0020),
    ], fNrm, 0.0026, 'brow');

    // Crisp White Anime Sclera
    mb.addFlatPlate('Eyes', [
      onFace(0.18, 0.34, 0.0014),
      onFace(0.77, 0.28, 0.0014),
      onFace(0.71, 0.45, 0.0014),
      onFace(0.24, 0.47, 0.0014),
    ], fNrm, 0.0020, 'eye_white');

    // Crisp Dark Upper Eyelash Line
    mb.addFlatPlate('Eyes', [
      onFace(0.15, 0.35, 0.0026),
      onFace(0.79, 0.26, 0.0026),
      onFace(0.77, 0.31, 0.0026),
      onFace(0.18, 0.38, 0.0026),
    ], fNrm, 0.0020, 'eye_dark');

    // Bold Focused Dark Iris/Pupil (gazing fiercely toward the arrow!)
    const pu = s === -1 ? 0.45 : 0.56;
    mb.addFlatPlate('Eyes', [
      onFace(pu - 0.13, 0.31, 0.0032),
      onFace(pu + 0.13, 0.30, 0.0032),
      onFace(pu + 0.11, 0.46, 0.0032),
      onFace(pu - 0.11, 0.47, 0.0032),
    ], fNrm, 0.0020, 'eye_dark');

    // Sleek Smooth-Faceted Origami Ear (angled cleanly back like ref_face_zoom.png!)
    const earGrid = [
      [toW([s * 0.086,  0.010,  0.004]), toW([s * 0.104,  0.006, -0.014]), toW([s * 0.095, -0.002, -0.032])],
      [toW([s * 0.084, -0.016,  0.006]), toW([s * 0.105, -0.020, -0.014]), toW([s * 0.092, -0.026, -0.030])],
      [toW([s * 0.078, -0.044,  0.006]), toW([s * 0.088, -0.044, -0.008]), toW([s * 0.082, -0.038, -0.022])],
    ];
    mb.thickSheet('Head', earGrid, 0.008, 'skin', 'skin_warm', null, 0.010);
  }

  // ---- SLEEK NARROW ORIGAMI NOSE PRISM ----
  const N_top    = toW([ 0.000,  0.028, 0.116]);
  const N_tip    = toW([ 0.000, -0.034, 0.139]);
  const N_baseL  = toW([ 0.012, -0.039, 0.113]);
  const N_baseR  = toW([-0.012, -0.039, 0.113]);
  const N_baseC  = toW([ 0.000, -0.046, 0.114]);
  const N_ref    = toW([ 0.000, -0.020, 0.100]);
  mb.addTriOriented('Head', N_top, N_baseL, N_tip, N_ref, 'skin', 0.008);
  mb.addTriOriented('Head', N_top, N_tip, N_baseR, N_ref, 'skin', 0.008);
  mb.addTriOriented('Head', N_tip, N_baseL, N_baseC, N_ref, 'skin_warm', 0.010);
  mb.addTriOriented('Head', N_tip, N_baseC, N_baseR, N_ref, 'skin_warm', 0.010);

  // ---- RAZOR-REFINED STRAIGHT ANIME MOUTH LINE (half-thickness, sleek & stoic!) ----
  for (const s of [-1, 1]) {
    const F_cheekMid = toW([s * 0.065, -0.036, 0.090]);
    let lNrm = cross(sub(F_cheekMid, C_subnose), sub(C_chin, C_subnose));
    if (dot(lNrm, sub(lerp3(C_subnose, C_chin, 0.5), headCenter)) < 0) lNrm = scl(lNrm, -1);
    lNrm = norm(lNrm);
    const mPt = (tDown, tSide, lift = 0.0010) => {
      const p0 = lerp3(C_subnose, C_chin, tDown);
      const p1 = lerp3(F_cheekMid, C_chin, tDown);
      return add(lerp3(p0, p1, tSide), scl(lNrm, lift));
    };
    mb.addFlatPlate('Eyes', [
      mPt(0.47, 0.00), mPt(0.46, 0.48), mPt(0.50, 0.46), mPt(0.505, 0.00),
    ], lNrm, 0.0014, 'mouth');
  }

  // ---- UNIFIED SEAMLESS ORIGAMI HAIR SCULPT (Exact ref_face_zoom.png silhouette!) ----
  // Lower stepped hair band uses unified charcoal hair material (with subtle shadow fold underneath!)
  const lowerHairRings = [
    [
      toW([ 0.000,  0.062,  0.104]), toW([ 0.072,  0.058,  0.088]),
      toW([ 0.104,  0.030,  0.014]), toW([ 0.102, -0.016, -0.068]),
      toW([ 0.000, -0.042, -0.114]), toW([-0.102, -0.016, -0.068]),
      toW([-0.104,  0.030,  0.014]), toW([-0.072,  0.058,  0.088]),
    ],
    [
      toW([ 0.000,  0.082,  0.112]), toW([ 0.080,  0.078,  0.092]),
      toW([ 0.110,  0.062,  0.012]), toW([ 0.108,  0.054, -0.082]),
      toW([ 0.000,  0.052, -0.124]), toW([-0.108,  0.054, -0.082]),
      toW([-0.110,  0.062,  0.012]), toW([-0.080,  0.078,  0.092]),
    ],
  ];
  mb.loftRings('Hair', lowerHairRings, () => 'hair', true, true, false, 0.022);

  // Upper Integrated Origami Crown Roof (subtle crisp origami eave lip flowing continuously out of lower band!)
  const roofRim = [
    toW([ 0.004,  0.076,  0.120]),
    toW([ 0.082,  0.072,  0.098]),
    toW([ 0.116,  0.064,  0.014]),
    toW([ 0.114,  0.060, -0.084]),
    toW([ 0.000,  0.060, -0.136]),
    toW([-0.120,  0.062, -0.092]),
    toW([-0.116,  0.064,  0.014]),
    toW([-0.082,  0.072,  0.094]),
  ];
  // Sleek folded roof crown peaking cleanly at the back-right (top-left in hero view!)
  const roofTop = [
    toW([ 0.002,  0.144,  0.048]),
    toW([ 0.046,  0.142,  0.036]),
    toW([ 0.066,  0.144, -0.014]),
    toW([ 0.050,  0.148, -0.062]),
    toW([ 0.000,  0.150, -0.076]),
    toW([-0.058,  0.156, -0.052]),
    toW([-0.062,  0.152, -0.004]),
    toW([-0.040,  0.146,  0.040]),
  ];
  const roofUnder = roofRim.map((p) => lerp3(p, toW([0, 0.066, -0.01]), 0.16));
  mb.loftRings('Hair', [roofUnder, roofRim, roofTop], () => 'hair', true, true, false, 0.024);

  // ---- ICONIC ORIGAMI BANGS (Flowing seamlessly down from the crown ridge!) ----
  const addBang = (b0, b1, b2, b3, tip, mat = 'hair') =>
    mb.addSpike('Hair', [toW(b0), toW(b1), toW(b2), toW(b3)], toW(tip), mat, 0.022);

  // 1. THE SIGNATURE CENTRAL V-BANG (bold, wide base flowing from top fold right down between eyebrows!)
  addBang([-0.030, 0.140, 0.088], [0.034, 0.138, 0.092], [0.028, 0.078, 0.118], [-0.024, 0.078, 0.116], [0.006, 0.026, 0.132], 'hair');
  // 2. Front-left sweeping bang curving cleanly over far eyebrow
  addBang([ 0.030, 0.132, 0.092], [0.078, 0.112, 0.068], [0.070, 0.074, 0.092], [ 0.026, 0.078, 0.116], [0.072, 0.022, 0.128], 'hair_dark');
  // 3. Outer front-left wing spike (iconic silhouette spike past far forehead!)
  addBang([ 0.058, 0.136, 0.064], [0.096, 0.108, 0.028], [0.088, 0.072, 0.054], [ 0.052, 0.084, 0.088], [0.112, 0.058, 0.116], 'hair');
  // 4. Swept near-side brow plate smoothly bridging crown to near temple
  addBang([-0.084, 0.118, 0.062], [-0.026, 0.130, 0.094], [-0.022, 0.076, 0.114], [-0.082, 0.072, 0.088], [-0.052, 0.056, 0.114], 'hair');
  // 5. Sleek dark diagonal sideburn strips framing the front of both ears
  addBang([-0.098, 0.054, 0.030], [-0.078, 0.054, 0.062], [-0.074, 0.016, 0.048], [-0.092, 0.018, 0.016], [-0.084, -0.022, 0.038], 'hair_deep');
  addBang([ 0.078, 0.054, 0.062], [ 0.098, 0.054, 0.030], [ 0.092, 0.018, 0.016], [ 0.074, 0.016, 0.048], [ 0.084, -0.022, 0.038], 'hair_deep');
  // 6. Clean back-nape origami hair tufts
  addBang([-0.084, 0.054, -0.074], [-0.028, 0.056, -0.112], [-0.026, 0.008, -0.104], [-0.076, 0.010, -0.068], [-0.078, -0.048, -0.104], 'hair_dark');
  addBang([-0.034, 0.052, -0.116], [ 0.034, 0.052, -0.116], [ 0.030, 0.004, -0.106], [-0.030, 0.004, -0.106], [ 0.000, -0.056, -0.124], 'hair_dark');
  addBang([ 0.028, 0.056, -0.112], [ 0.084, 0.054, -0.074], [ 0.076, 0.010, -0.068], [ 0.026, 0.008, -0.104], [ 0.078, -0.048, -0.104], 'hair_dark');

  // ---- V-FOLDED ORIGAMI NECK (Rises smoothly into jaw with zero hard step!) ----
  const neckRing = (p, rx, rz) => [
    add(rotY([ 0.000, 0,  rz * 1.18], yaw), p),
    add(rotY([ rx,    0,  rz * 0.15], yaw), p),
    add(rotY([ rx*0.6,0, -rz * 0.90], yaw), p),
    add(rotY([-rx*0.6,0, -rz * 0.90], yaw), p),
    add(rotY([-rx,    0,  rz * 0.15], yaw), p),
  ];
  mb.loftRings('Head', [
    neckRing([0.024, 1.115, 0.012], 0.074, 0.064),
    neckRing([0.048, 1.192, 0.022], 0.060, 0.054),
    neckRing([0.066, 1.278, 0.030], 0.056, 0.052),
  ], () => 'skin', true, true, false, 0.010);
}

// ============================================================================
// MODULE 2: TORSO, CROSS-SASH, DRAPED SHOULDER COWL & TERRACOTTA BELT
// ============================================================================
function buildTorso(mb) {
  const torsoYaw = deg(22);
  const torsoRing = (cx, cy, cz, rx, rz, frontPinch = 1.10, backPinch = 1.02) => {
    const pts = [
      [ 0.0,       0,  rz * frontPinch],
      [ rx * 0.68, 0,  rz * 0.78],
      [ rx,        0,  rz * 0.05],
      [ rx * 0.68, 0, -rz * 0.76],
      [ 0.0,       0, -rz * backPinch],
      [-rx * 0.68, 0, -rz * 0.76],
      [-rx,        0,  rz * 0.05],
      [-rx * 0.68, 0,  rz * 0.78],
    ];
    return pts.map((p) => add(rotY(p, torsoYaw), [cx, cy, cz]));
  };

  const torsoRings = [
    torsoRing(-0.005, 0.635,  0.000, 0.158, 0.112, 1.04, 1.02),
    torsoRing(-0.005, 0.745,  0.006, 0.144, 0.106, 1.06, 1.00),
    torsoRing( 0.005, 0.885,  0.012, 0.170, 0.122, 1.13, 1.04),
    torsoRing( 0.015, 1.025,  0.016, 0.200, 0.132, 1.15, 1.06),
    torsoRing( 0.018, 1.135,  0.012, 0.214, 0.120, 1.06, 1.05),
    torsoRing( 0.022, 1.182,  0.010, 0.118, 0.082, 1.00, 1.00),
  ];
  mb.loftRings('Torso', torsoRings, () => 'tunic_dark', true, true, true, 0.030);

  const tMap = (p, o) => add(rotY(p, torsoYaw), o);
  mb.thickSheet('Sash', [
    [tMap([ 0.082, 1.156, 0.108], [0.018,0,0.012]), tMap([ 0.126, 1.148, 0.114], [0.018,0,0.012]), tMap([ 0.168, 1.128, 0.100], [0.018,0,0.012])],
    [tMap([ 0.028, 1.042, 0.154], [0.015,0,0.016]), tMap([ 0.070, 1.028, 0.162], [0.015,0,0.016]), tMap([ 0.112, 1.008, 0.146], [0.015,0,0.016])],
    [tMap([-0.034, 0.932, 0.144], [0.008,0,0.014]), tMap([ 0.006, 0.918, 0.156], [0.008,0,0.014]), tMap([ 0.048, 0.898, 0.144], [0.008,0,0.014])],
    [tMap([-0.102, 0.832, 0.118], [0.000,0,0.010]), tMap([-0.066, 0.818, 0.134], [0.000,0,0.010]), tMap([-0.028, 0.804, 0.130], [0.000,0,0.010])],
    [tMap([-0.136, 0.758, 0.092], [-0.005,0,0.006]), tMap([-0.100, 0.752, 0.114], [-0.005,0,0.006]), tMap([-0.062, 0.748, 0.116], [-0.005,0,0.006])],
  ], 0.015, 'sash_taupe', 'sash_taupe', null, 0.026);

  mb.thickSheet('Sash', [
    [tMap([ 0.082, 1.156,-0.098], [0.018,0,0.012]), tMap([ 0.126, 1.148,-0.106], [0.018,0,0.012]), tMap([ 0.168, 1.128,-0.096], [0.018,0,0.012])],
    [tMap([ 0.020, 1.022,-0.134], [0.015,0,0.016]), tMap([ 0.060, 1.012,-0.144], [0.015,0,0.016]), tMap([ 0.100, 0.992,-0.132], [0.015,0,0.016])],
    [tMap([-0.052, 0.892,-0.124], [0.005,0,0.012]), tMap([-0.014, 0.882,-0.134], [0.005,0,0.012]), tMap([ 0.026, 0.865,-0.124], [0.005,0,0.012])],
    [tMap([-0.124, 0.758,-0.092], [-0.005,0,0.006]), tMap([-0.090, 0.752,-0.108], [-0.005,0,0.006]), tMap([-0.054, 0.748,-0.108], [-0.005,0,0.006])],
  ], 0.014, 'sash_taupe', 'sash_taupe', null, 0.026);

  const cowlMap = (pts) => pts.map((p) => add(rotY([p[0], p[1] - 1.15, p[2]], torsoYaw), [0.020, 1.15, 0.012]));
  const cowlGrid = [
    cowlMap([[0.005,1.055,0.158],[0.125,1.088,0.136],[0.238,1.095,0.042],[0.215,1.105,-0.088],[0.105,1.112,-0.145],[0,1.115,-0.155],[-0.105,1.112,-0.142],[-0.220,1.115,-0.075],[-0.242,1.118,0.045],[-0.125,1.102,0.132]]),
    cowlMap([[0.005,1.125,0.132],[0.108,1.158,0.116],[0.195,1.152,0.032],[0.175,1.175,-0.068],[0.088,1.202,-0.112],[0,1.215,-0.122],[-0.088,1.210,-0.112],[-0.180,1.198,-0.058],[-0.198,1.178,0.035],[-0.105,1.156,0.114]]),
    cowlMap([[0.008,1.158,0.078],[0.068,1.182,0.066],[0.094,1.196,0.012],[0.085,1.218,-0.052],[0.048,1.236,-0.080],[0,1.242,-0.086],[-0.048,1.240,-0.078],[-0.088,1.228,-0.048],[-0.095,1.204,0.014],[-0.068,1.184,0.066]]),
  ].map((row) => [...row, row[0]]);
  mb.thickSheet('Collar', cowlGrid, 0.015, 'sash_taupe', 'cowl_dark', null, 0.026);

  mb.thickSheet('Collar', [
    cowlMap([[-0.075, 1.235, -0.045], [-0.145, 1.225, -0.004], [-0.205, 1.190, 0.024]]),
    cowlMap([[-0.095, 1.185, -0.088], [-0.190, 1.175, -0.028], [-0.232, 1.142, 0.022]]),
    cowlMap([[-0.115, 1.125, -0.092], [-0.212, 1.115, -0.028], [-0.218, 1.095, 0.030]]),
  ], 0.015, 'cowl_dark', 'tunic_dark', null, 0.026);

  mb.loftRings('Belt', [
    torsoRing(-0.006, 0.715, 0.007, 0.160, 0.120, 1.09, 1.04),
    torsoRing(-0.005, 0.752, 0.008, 0.168, 0.126, 1.12, 1.06),
    torsoRing(-0.004, 0.790, 0.008, 0.160, 0.120, 1.08, 1.04),
  ], () => 'belt', true, true, false, 0.026);

  mb.thickSheet('Belt', [
    [tMap([-0.064, 0.795, 0.138], [-0.005,0,0.008]), tMap([0.008, 0.793, 0.152], [-0.005,0,0.008]), tMap([0.074, 0.787, 0.132], [-0.005,0,0.008])],
    [tMap([-0.062, 0.712, 0.138], [-0.005,0,0.008]), tMap([0.012, 0.714, 0.154], [-0.005,0,0.008]), tMap([0.078, 0.720, 0.134], [-0.005,0,0.008])],
  ], 0.014, 'belt', 'belt', null, 0.022);
}

// ============================================================================
// MODULE 3: PLEATED ORIGAMI SKIRT (Cleanly clearing bold V5 thighs!)
// ============================================================================
function buildSkirt(mb) {
  const torsoYaw = deg(22);
  const waistOrigin = [-0.005, 0.730, 0.006];

  const addTasset = ({
    angDeg, widthDeg, length, flareOut, tiltX = 0, tiltY = 0, tiltZ = 0, ridgePop = 0.038,
    layerR = 0.0, mat = 'tunic_dark', asymTipDeg = 0,
  }) => {
    const a0 = deg(angDeg - widthDeg * 0.5);
    const am = deg(angDeg);
    const a1 = deg(angDeg + widthDeg * 0.5);
    const at = deg(angDeg + asymTipDeg);

    const rxTop = 0.158 + layerR, rzTop = 0.118 + layerR;
    const pOnWaist = (ang, rScale = 1, dy = 0) => {
      const lx = Math.sin(ang) * rxTop * rScale;
      const lz = Math.cos(ang) * rzTop * rScale;
      return add(rotY([lx, dy, lz], torsoYaw), waistOrigin);
    };

    const topL = pOnWaist(a0, 1.0,  0.005);
    const topM = pOnWaist(am, 1.04, 0.008);
    const topR = pOnWaist(a1, 1.0,  0.005);

    const midSpread = 1.0 + flareOut * 0.65;
    const midY = -length * 0.46 + tiltY * 0.45;
    const midL = add(pOnWaist(a0 - deg(6), midSpread, midY), [tiltX * 0.52, 0, tiltZ * 0.52]);
    const midM = add(pOnWaist(am, midSpread + ridgePop / 0.15, midY - 0.012), [tiltX * 0.58, 0, tiltZ * 0.58]);
    const midR = add(pOnWaist(a1 + deg(6), midSpread, midY), [tiltX * 0.52, 0, tiltZ * 0.52]);

    const tipSpread = 1.0 + flareOut;
    const tip = add(pOnWaist(at, tipSpread, -length + tiltY), [tiltX, 0, tiltZ]);

    mb.addFoldedFlap('Skirt', topL, topM, topR, midL, midM, midR, tip, 0.013, mat, 'tunic_dark');
  };

  // Adjusted cleanly along the top of the front thigh (draping naturally, NEVER poking past the bow!)
  addTasset({ angDeg:  -8, widthDeg: 58, length: 0.36, flareOut: 0.68, tiltX:  0.02, tiltZ:  0.06, ridgePop: 0.048, layerR: 0.016, mat: 'tunic_mid', asymTipDeg: 3 });
  addTasset({ angDeg:  44, widthDeg: 62, length: 0.22, flareOut: 1.10, tiltX:  0.11, tiltY:  0.045, tiltZ: 0.05, ridgePop: 0.044, layerR: 0.014, mat: 'tunic_mid', asymTipDeg: 14 });
  addTasset({ angDeg: -50, widthDeg: 54, length: 0.34, flareOut: 0.88, tiltX: -0.05, tiltY:  0.02, tiltZ:  0.04, ridgePop: 0.038, layerR: 0.006, mat: 'tunic_dark', asymTipDeg: -5 });
  addTasset({ angDeg: -94, widthDeg: 56, length: 0.31, flareOut: 1.12, tiltX: -0.10, tiltY:  0.03, tiltZ: -0.01, ridgePop: 0.040, layerR: 0.012, mat: 'tunic_mid', asymTipDeg: -8 });
  addTasset({ angDeg:-136, widthDeg: 50, length: 0.31, flareOut: 1.18, tiltX: -0.12, tiltY:  0.02, tiltZ: -0.05, ridgePop: 0.036, layerR: 0.006, mat: 'tunic_dark', asymTipDeg: -6 });
  addTasset({ angDeg:  94, widthDeg: 54, length: 0.24, flareOut: 1.18, tiltX:  0.09, tiltY:  0.065, tiltZ:-0.02, ridgePop: 0.040, layerR: 0.006, mat: 'tunic_dark', asymTipDeg: 8 });
  addTasset({ angDeg: 140, widthDeg: 50, length: 0.33, flareOut: 1.00, tiltX:  0.02, tiltZ: -0.07, ridgePop: 0.036, layerR: 0.012, mat: 'tunic_dark', asymTipDeg: 0 });
  addTasset({ angDeg: 180, widthDeg: 56, length: 0.35, flareOut: 0.94, tiltX: -0.04, tiltZ: -0.09, ridgePop: 0.044, layerR: 0.016, mat: 'tunic_mid', asymTipDeg: -4 });
  addTasset({ angDeg:-162, widthDeg: 48, length: 0.32, flareOut: 1.02, tiltX: -0.09, tiltZ: -0.08, ridgePop: 0.036, layerR: 0.006, mat: 'tunic_dark', asymTipDeg: -4 });
}

// ============================================================================
// MODULE 4: BILLOWING PLEATED ORIGAMI CAPE
// ============================================================================
function buildCape(mb) {
  const R = 5, C = 9;
  const grid = Array.from({ length: R }, () => new Array(C));

  const shoulderArc = (u) => [
    -0.18 + u * 0.30,
    1.148 - Math.abs(u - 0.35) * 0.032,
    -0.098 - Math.sin(u * Math.PI) * 0.035,
  ];
  const hemCurve = (u, colIdx) => {
    const tooth = (colIdx % 2 === 0) ? -0.042 : 0.022;
    return [
      -0.775 + u * 0.65 - Math.sin(u * Math.PI) * 0.06,
      0.875 - u * 0.34 - Math.sin(u * Math.PI) * 0.09 + (colIdx === 0 ? 0.024 : tooth),
      -0.190 - Math.sin(u * Math.PI * 0.85) * 0.145 - u * 0.05,
    ];
  };

  for (let r = 0; r < R; r++) {
    const v = r / (R - 1);
    for (let c = 0; c < C; c++) {
      const u = c / (C - 1);
      const p = lerp3(shoulderArc(u), hemCurve(u, c), Math.pow(v, 0.92));
      p[1] += Math.sin(v * Math.PI) * (0.042 * (1 - u * 0.6));
      p[2] -= Math.sin(v * Math.PI) * 0.032;
      const pleat = (c % 2 === 0 ? 1 : -1) * 0.058 * Math.pow(v, 0.82) * (c === 0 || c === C - 1 ? 0.45 : 1.0);
      p[2] += pleat;
      p[1] += pleat * 0.26;
      p[0] -= pleat * 0.18;
      grid[r][c] = p;
    }
  }
  mb.thickSheet('Cape', grid, 0.015, 'cape', 'cape', (r, c) => (c % 2), 0.036);
}

// ============================================================================
// MODULE 5: ARMS & HANDS
// ============================================================================
function buildArms(mb) {
  const rShoulder = [-0.156, 1.078,  0.004];
  const rElbow    = [-0.415, 1.210, -0.016];
  const rWrist    = [-0.112, 1.120,  0.132];
  const rHandMid  = [-0.038, 1.106,  0.152];
  const rDrawPt   = [ 0.016, 1.100,  0.158];

  mb.addLimbPath('RightArm', [
    { p: rShoulder,                        rx: 0.072, ry: 0.074, up: [0, 1, 0], sharp: 0.06 },
    { p: lerp3(rShoulder, rElbow, 0.45),   rx: 0.076, ry: 0.070, up: [0, 1, 0], sharp: 0.09 },
    { p: lerp3(rShoulder, rElbow, 0.86),   rx: 0.072, ry: 0.066, up: [0, 1, 0], sharp: 0.10 },
    { p: rElbow,                           rx: 0.062, ry: 0.060, up: [0, 1, 0], sharp: 0.08 },
  ], 6, () => 'arm_tan', true, true, deg(30));

  const elbowBase = [
    add(rElbow, [ 0.028,  0.066,  0.014]),
    add(rElbow, [ 0.028,  0.016,  0.068]),
    add(rElbow, [ 0.022, -0.054,  0.030]),
    add(rElbow, [ 0.022, -0.052, -0.044]),
    add(rElbow, [ 0.028,  0.012, -0.062]),
  ];
  mb.addSpike('RightArm', elbowBase, add(rElbow, [-0.032, 0.012, -0.010]), 'arm_tan', 0.024);

  mb.addLimbPath('RightArm', [
    { p: add(rElbow, [-0.008,  0.004,  0.008]), rx: 0.072, ry: 0.070, up: [0, 1, 0], sharp: 0.09 },
    { p: lerp3(rElbow, rWrist, 0.36),           rx: 0.074, ry: 0.068, up: [0, 1, 0], sharp: 0.10 },
    { p: lerp3(rElbow, rWrist, 0.72),           rx: 0.060, ry: 0.052, up: [0, 1, 0], sharp: 0.07 },
    { p: rWrist,                                rx: 0.046, ry: 0.040, up: [0, 1, 0], sharp: 0.05 },
  ], 6, () => 'arm_tan', true, true, deg(30));

  mb.addLimbPath('RightArm', [
    { p: add(rWrist, [-0.010, 0.002, -0.004]), rx: 0.046, ry: 0.040, up: [0, 1, 0] },
    { p: lerp3(rWrist, rHandMid, 0.55),        rx: 0.052, ry: 0.042, up: [0, 1, 0], sharp: 0.08 },
    { p: rHandMid,                             rx: 0.052, ry: 0.038, up: [0, 1, 0], sharp: 0.08 },
    { p: add(rDrawPt, [-0.010, 0.0, 0.014]),   rx: 0.040, ry: 0.028, up: [0, 1, 0] },
  ], 6, () => 'skin', true, true, deg(30));

  for (let fi = 0; fi < 3; fi++) {
    const fy = 0.024 - fi * 0.021;
    mb.addLimbPath('RightArm', [
      { p: add(rHandMid, [0.010, fy,  0.022]), rx: 0.012, ry: 0.010, up: [0, 1, 0] },
      { p: add(rDrawPt,  [0.018, fy,  0.022]), rx: 0.011, ry: 0.009, up: [0, 1, 0] },
      { p: add(rDrawPt,  [0.002, fy, -0.008]), rx: 0.010, ry: 0.008, up: [0, 1, 0] },
    ], 5, () => (fi === 1 ? 'skin' : 'skin_warm'), true, true);
  }
  mb.addLimbPath('RightArm', [
    { p: add(rHandMid, [-0.010, -0.028, 0.012]), rx: 0.014, ry: 0.012, up: [0, 1, 0] },
    { p: add(rDrawPt,  [-0.016, -0.034, 0.018]), rx: 0.012, ry: 0.010, up: [0, 1, 0] },
    { p: add(rDrawPt,  [ 0.000, -0.026, 0.004]), rx: 0.010, ry: 0.009, up: [0, 1, 0] },
  ], 5, () => 'skin_warm', true, true);

  const lShoulder = [0.168, 1.112, -0.006];
  const lElbow    = [0.368, 1.002,  0.062];
  const lWrist    = [0.556, 0.992,  0.132];
  const lGrip     = [0.618, 0.990,  0.145];

  mb.addLimbPath('LeftArm', [
    { p: lShoulder,                        rx: 0.070, ry: 0.072, up: [0, 1, 0], sharp: 0.06 },
    { p: lerp3(lShoulder, lElbow, 0.45),   rx: 0.070, ry: 0.066, up: [0, 1, 0], sharp: 0.09 },
    { p: lerp3(lShoulder, lElbow, 0.85),   rx: 0.064, ry: 0.060, up: [0, 1, 0], sharp: 0.08 },
    { p: lElbow,                           rx: 0.060, ry: 0.058, up: [0, 1, 0], sharp: 0.06 },
  ], 6, () => 'arm_tan', true, true, deg(30));

  mb.addLimbPath('LeftArm', [
    { p: lerp3(lShoulder, lElbow, 0.72),   rx: 0.074, ry: 0.072, up: [0, 1, 0], sharp: 0.13 },
    { p: lElbow,                           rx: 0.080, ry: 0.075, up: [0, 1, 0], sharp: 0.14 },
    { p: lerp3(lElbow, lWrist, 0.22),      rx: 0.064, ry: 0.058, up: [0, 1, 0], sharp: 0.09 },
  ], 6, () => 'arm_tan', true, true, deg(0));

  mb.addLimbPath('LeftArm', [
    { p: lElbow,                           rx: 0.062, ry: 0.058, up: [0, 1, 0], sharp: 0.08 },
    { p: lerp3(lElbow, lWrist, 0.48),      rx: 0.056, ry: 0.052, up: [0, 1, 0], sharp: 0.08 },
    { p: lWrist,                           rx: 0.044, ry: 0.040, up: [0, 1, 0], sharp: 0.05 },
  ], 6, () => 'arm_tan', true, true, deg(30));

  mb.addLimbPath('LeftArm', [
    { p: lWrist,                              rx: 0.044, ry: 0.040, up: [0, 1, 0] },
    { p: add(lGrip, [-0.030, -0.002, 0.002]), rx: 0.050, ry: 0.042, up: [0, 1, 0], sharp: 0.06 },
    { p: add(lGrip, [-0.008, -0.002, 0.002]), rx: 0.046, ry: 0.038, up: [0, 1, 0] },
  ], 6, () => 'skin', true, true, deg(30));

  for (let fi = 0; fi < 4; fi++) {
    const fy = 0.029 - fi * 0.020;
    mb.addLimbPath('LeftArm', [
      { p: add(lGrip, [-0.012, fy,  0.027]), rx: 0.011, ry: 0.010, up: [0, 1, 0] },
      { p: add(lGrip, [ 0.026, fy,  0.027]), rx: 0.011, ry: 0.010, up: [0, 1, 0] },
      { p: add(lGrip, [ 0.030, fy, -0.006]), rx: 0.011, ry: 0.009, up: [0, 1, 0] },
      { p: add(lGrip, [ 0.005, fy, -0.024]), rx: 0.010, ry: 0.009, up: [0, 1, 0] },
    ], 5, () => (fi % 2 === 0 ? 'skin' : 'skin_warm'), true, true);
  }
  mb.addLimbPath('LeftArm', [
    { p: add(lGrip, [-0.024, 0.026, -0.015]), rx: 0.014, ry: 0.012, up: [0, 1, 0] },
    { p: add(lGrip, [ 0.006, 0.042, -0.017]), rx: 0.012, ry: 0.011, up: [0, 1, 0] },
    { p: add(lGrip, [ 0.024, 0.035,  0.006]), rx: 0.011, ry: 0.010, up: [0, 1, 0] },
  ], 5, () => 'skin', true, true);
}

// ============================================================================
// MODULE 6: BOLD 4-SIDED DIAMOND-PRISM ORIGAMI LEGS & ARCHITECTURAL BOOTS (V5)
// Sculpted directly from ref_legs_zoom.png!
// ============================================================================
function buildLegsAndBoots(mb) {
  // ---------------- A. FRONT LEG (LEFT LEG, +X BOLD HORIZONTAL-TO-VERTICAL LUNGE) ----------------
  // Look at ref_legs_zoom.png:
  //   1. Bold 4-sided diamond thigh sloping gently down-right (bright top-front plane, caramel shadowed lower plane!)
  //   2. Iconic crisp 4-sided flared origami knee cuff (pointed corner hanging down-left on inner knee!)
  //   3. Sturdy 4-sided diamond shin with ONE bold central ridge splitting bright-right vs shadow-left planes!
  //   4. Architectural origami wedge boot with crisp flat heel block + triangular folded toe tent!

  // 1. FRONT THIGH (Explicit crisp 4-sided diamond origami beam — huge clean planes!)
  const fThighRings = [
    // Hip socket tucked cleanly inside skirt
    [
      [0.055, 0.725,  0.048], // top ridge
      [0.085, 0.625,  0.145], // front-facing sharp crease!
      [0.075, 0.535,  0.048], // bottom ridge
      [0.085, 0.625, -0.055], // back ridge
    ],
    // Mid-thigh slight origami taper
    [
      [0.255, 0.680,  0.058],
      [0.268, 0.588,  0.150],
      [0.245, 0.492,  0.058],
      [0.268, 0.588, -0.040],
    ],
    // Knee miter end (crisp angled vertical-diagonal crease where thigh meets knee cuff!)
    [
      [0.435, 0.618,  0.068], // upper-front knee corner (right where bow lower tip meets!)
      [0.448, 0.536,  0.148], // front knee ridge
      [0.375, 0.468,  0.068], // inner-back knee fold
      [0.448, 0.536, -0.018], // back-outer knee ridge
    ],
  ];
  mb.loftRings('FrontLeg', fThighRings, () => 'leg_tan', true, true, false, 0.016);

  // 2. ICONIC FLARED 4-SIDED ORIGAMI KNEE CUFF (Exact shape from ref_legs_zoom.png!)
  //    Clean 4-plane inverted flared origami collar wrapping tightly around knee -> flaring to crisp bottom lip!
  const kneeTop = [
    [0.434, 0.618,  0.072], // front-top outer corner
    [0.468, 0.556,  0.146], // front-center upper ridge
    [0.368, 0.542,  0.120], // inner-left upper corner
    [0.372, 0.520, -0.015], // back-inner corner
    [0.468, 0.556, -0.016], // back-outer ridge
  ];
  const kneeBot = [
    [0.498, 0.436,  0.072], // outer-front flared cuff hem
    [0.456, 0.408,  0.168], // front-center bold ridge bottom
    [0.362, 0.368,  0.128], // ICONIC sharp downward-pointing inner-knee corner!
    [0.366, 0.398, -0.032], // back-inner hem
    [0.456, 0.408, -0.032], // back-outer hem
  ];
  // Build as a solid thickened origami cuff (outer ring + inner tucked ring + solid rim!)
  const kneeMidIn = kneeBot.map((p) => lerp3(p, [0.430, 0.410, 0.068], 0.24));
  const kneeTopIn = kneeTop.map((p) => lerp3(p, [0.422, 0.555, 0.068], 0.20));
  mb.loftRings('FrontLeg', [kneeTopIn, kneeTop, kneeBot, kneeMidIn], () => 'leg_cuff', false, false, false, 0.015);

  // 3. FRONT SHIN (Bold, chunky 4-sided diamond prism — bright right plane & warm shadowed left plane!)
  const fShinRings = [
    // Upper shin tucked cleanly inside flared knee cuff
    [
      [0.490, 0.455,  0.074], // front-right sharp vertical ridge (+X)
      [0.428, 0.440,  0.152], // viewer-front ridge (+Z)
      [0.364, 0.425,  0.074], // inner-left ridge (-X)
      [0.428, 0.440, -0.008], // back ridge (-Z)
    ],
    // Mid-shin crisp subtle paper fold crease
    [
      [0.524, 0.268,  0.076],
      [0.468, 0.262,  0.146],
      [0.412, 0.252,  0.076],
      [0.468, 0.262,  0.004],
    ],
    // Ankle base entering boot cleanly (bold width matching ref_legs_zoom.png!)
    [
      [0.546, 0.098,  0.076],
      [0.498, 0.095,  0.134],
      [0.452, 0.092,  0.076],
      [0.498, 0.095,  0.018],
    ],
  ];
  mb.loftRings('FrontLeg', fShinRings, () => 'leg_tan', true, true, false, 0.016);

  // 4. ARCHITECTURAL ORIGAMI FRONT BOOT (Planted flat on Y = 0, exact ref_legs_zoom.png wedge!)
  //    Back heel block (dark sienna) + sharp instep crease + triangular folded terracotta forefoot tent!
  const fBootRings = [
    // Heel back vertical plane (x = 0.436, crisp upright block!)
    [
      [0.436, 0.000, 0.022], [0.436, 0.000, 0.130],
      [0.442, 0.104, 0.128], [0.446, 0.118, 0.076], [0.442, 0.104, 0.024],
    ],
    // Instep sharp vertical fold crease (x = 0.538 — separates dark heel from bright sloping toe!)
    [
      [0.538, 0.000, 0.020], [0.538, 0.000, 0.134],
      [0.544, 0.108, 0.130], [0.550, 0.136, 0.076], [0.544, 0.108, 0.022],
    ],
    // Forefoot crisp triangular slope (x = 0.635)
    [
      [0.638, 0.000, 0.026], [0.638, 0.000, 0.126],
      [0.634, 0.044, 0.116], [0.636, 0.068, 0.076], [0.634, 0.044, 0.036],
    ],
    // Wide crisp folded origami toe edge planted flat on Y = 0 (x = 0.708!)
    [
      [0.708, 0.000, 0.042], [0.708, 0.000, 0.110],
      [0.696, 0.014, 0.102], [0.698, 0.022, 0.076], [0.696, 0.014, 0.050],
    ],
  ];
  mb.loftRings('Boots', fBootRings, (i) => (i === 0 ? 'boot_dark' : 'boot'), true, true, false, 0.020);

  // ---------------- B. BACK LEG (RIGHT LEG, -X BOLD CHUNKY 4-SIDED ORIGAMI LUNGE!) ----------------
  // Every ring is built strictly PERPENDICULAR to its limb axis so the thigh & shin have full chunky mass!
  const makeDiamondRing = (center, perpXY, wXY, dZ) => {
    const px = perpXY[0] * wXY, py = perpXY[1] * wXY;
    return [
      [center[0] - px, center[1] - py, center[2]],      // outer-left / top edge in XY
      [center[0],      center[1],      center[2] + dZ], // viewer-front sharp origami ridge (+Z)!
      [center[0] + px, center[1] + py, center[2]],      // inner-right / bottom edge in XY
      [center[0],      center[1],      center[2] - dZ], // back origami ridge (-Z)
    ];
  };

  // 1. BOLD STRAIGHT BACK THIGH (Perpendicular to thigh axis (-0.54, -0.84) -> perp = (+0.84, -0.54)!)
  //    Visual width = 2 * 0.098 = 19.6 cm at hip -> 16.4 cm at bent knee — exact chunky ref_legs_zoom mass!
  const tPerp = [0.84, -0.54];
  const bThighRings = [
    makeDiamondRing([-0.105, 0.625, -0.038], tPerp, 0.106, 0.098), // hip socket inside skirt
    makeDiamondRing([-0.215, 0.445, -0.048], tPerp, 0.096, 0.092), // mid-thigh bold straight beam!
    makeDiamondRing([-0.320, 0.268, -0.056], tPerp, 0.086, 0.086), // low bent knee block!
  ];
  mb.loftRings('BackLeg', bThighRings, () => 'leg_tan', true, true, false, 0.016);

  // 2. SOLID ORIGAMI KNEE-BEND CAP & CHUNKY ANGLED BACK SHIN (Exact ref_legs_zoom.png fold!)
  //    First folds cleanly UP-LEFT from the low bent knee to the crisp calf corner (-0.435, 0.365),
  //    then slopes boldly DOWN-LEFT straight into the upright rear boot (-0.585, 0.245)!
  const bKneeFoldRings = [
    // Nested squarely into the lower thigh knee end (creates crisp bottom-of-knee crease!)
    makeDiamondRing([-0.320, 0.268, -0.056], [0.55, 0.84], 0.084, 0.084),
    // Mid knee-accordion fold
    makeDiamondRing([-0.382, 0.308, -0.068], [0.55, 0.84], 0.082, 0.080),
    // Iconic crisp angular upper-shin / calf origami peak!
    makeDiamondRing([-0.438, 0.352, -0.078], [0.35, 0.93], 0.082, 0.078),
  ];
  mb.loftRings('BackLeg', bKneeFoldRings, () => 'leg_tan', true, true, false, 0.016);

  // Bold lower shin prism sloping down-left from the calf peak straight into the center of the upright rear boot!
  const sPerp = [0.46, 0.89]; // perpendicular to shin vector (-0.15, -0.11)
  const bLowerShinRings = [
    makeDiamondRing([-0.436, 0.348, -0.078], sPerp, 0.080, 0.078),
    makeDiamondRing([-0.516, 0.288, -0.090], sPerp, 0.072, 0.072),
    makeDiamondRing([-0.596, 0.228, -0.100], [0.15, 0.99], 0.062, 0.064),
  ];
  mb.loftRings('BackLeg', bLowerShinRings, () => 'leg_tan', true, true, false, 0.016);

  // 3. ARCHITECTURAL UPRIGHT ORIGAMI BACK BOOT (Exact ref_legs_zoom.png bottom-left!)
  //    Part A: Crisp vertical dark-sienna heel/ankle pillar descending straight to Y = 0!
  const bHeelPillar = [
    // Top of upright boot shaft (y = 0.275)
    [
      [-0.635, 0.275, -0.156], [-0.558, 0.275, -0.156],
      [-0.558, 0.275, -0.046], [-0.635, 0.275, -0.046],
    ],
    // Mid-ankle vertical taper (y = 0.145)
    [
      [-0.638, 0.145, -0.156], [-0.556, 0.155, -0.156],
      [-0.556, 0.155, -0.046], [-0.638, 0.145, -0.046],
    ],
    // Grounded base on Y = 0!
    [
      [-0.636, 0.000, -0.150], [-0.556, 0.000, -0.150],
      [-0.556, 0.000, -0.052], [-0.636, 0.000, -0.052],
    ],
  ];
  mb.loftRings('Boots', bHeelPillar, () => 'boot_dark', true, true, false, 0.018);

  //    Part B: Crisp folded origami triangular pyramid forefoot/toe wedge flaring forward-right on Y = 0!
  const bToeRings = [
    // Attached flush to front of upright heel pillar (x = -0.562)
    [
      [-0.562, 0.000, -0.152], [-0.562, 0.000, -0.050],
      [-0.562, 0.135, -0.054], [-0.562, 0.172, -0.101], [-0.562, 0.135, -0.148],
    ],
    // Mid-forefoot bright lit diagonal facet (x = -0.512)
    [
      [-0.512, 0.000, -0.148], [-0.512, 0.000, -0.054],
      [-0.514, 0.072, -0.062], [-0.514, 0.102, -0.101], [-0.514, 0.072, -0.140],
    ],
    // Crisp pointed folded toe resting solidly on Y = 0 (x = -0.472!)
    [
      [-0.472, 0.000, -0.126], [-0.472, 0.000, -0.076],
      [-0.478, 0.020, -0.084], [-0.478, 0.028, -0.101], [-0.478, 0.020, -0.118],
    ],
  ];
  mb.loftRings('Boots', bToeRings, () => 'boot', true, true, false, 0.018);
}

// ============================================================================
// MODULE 7: ANGULAR ORIGAMI RECURVE BOW, BOWSTRING & FEATHERED ARROW
// ============================================================================
function buildBowAndArrow(mb) {
  // Lower bow tip cleanly hovers right near top of bold V5 front knee!
  const bowNodes = [
    { p: [0.486, 1.678, 0.145], rx: 0.012, ry: 0.020, up: [0, 0, 1] },
    { p: [0.512, 1.568, 0.145], rx: 0.015, ry: 0.024, up: [0, 0, 1] },
    { p: [0.678, 1.298, 0.145], rx: 0.018, ry: 0.031, up: [0, 0, 1] },
    { p: [0.640, 1.120, 0.145], rx: 0.019, ry: 0.033, up: [0, 0, 1] },
    { p: [0.627, 1.078, 0.145], rx: 0.020, ry: 0.032, up: [0, 0, 1] },
    { p: [0.618, 0.990, 0.145], rx: 0.019, ry: 0.030, up: [0, 0, 1] },
    { p: [0.612, 0.912, 0.145], rx: 0.020, ry: 0.032, up: [0, 0, 1] },
    { p: [0.602, 0.742, 0.145], rx: 0.018, ry: 0.031, up: [0, 0, 1] },
    { p: [0.470, 0.628, 0.145], rx: 0.015, ry: 0.024, up: [0, 0, 1] },
    { p: [0.422, 0.576, 0.145], rx: 0.012, ry: 0.020, up: [0, 0, 1] },
  ];

  mb.addLimbPath('Bow', bowNodes, 6, (i) => (i >= 4 && i <= 5 ? 'bow_grip' : 'bow'), true, true, deg(30));

  mb.addLimbPath('Bow', [
    { p: [0.630, 1.096, 0.145], rx: 0.023, ry: 0.035, up: [0, 0, 1] },
    { p: [0.624, 1.042, 0.145], rx: 0.024, ry: 0.035, up: [0, 0, 1] },
  ], 6, () => 'bow_grip', true, true, deg(30));

  const topNock = [0.484, 1.654, 0.145];
  const botNock = [0.428, 0.586, 0.145];
  const drawPt  = [0.016, 1.100, 0.158];

  mb.addLimbPath('Bowstring', [
    { p: topNock, rx: 0.0036, ry: 0.0036, up: [0, 0, 1] },
    { p: drawPt,  rx: 0.0036, ry: 0.0036, up: [0, 0, 1] },
  ], 6, () => 'string', true, true);

  mb.addLimbPath('Bowstring', [
    { p: drawPt,  rx: 0.0036, ry: 0.0036, up: [0, 0, 1] },
    { p: botNock, rx: 0.0036, ry: 0.0036, up: [0, 0, 1] },
  ], 6, () => 'string', true, true);

  const arrowStart = add(drawPt, [-0.022, 0.003, 0.001]);
  const arrowTip   = [0.888, 1.006, 0.164];
  const arrowVec   = sub(arrowTip, arrowStart);
  const arrowLen   = len(arrowVec);
  const aFrame     = makeFrame(arrowVec, [0, 1, 0]);
  const ptAlong    = (t, ru = 0, rv = 0) =>
    add(add(add(arrowStart, scl(aFrame.t, t * arrowLen)), scl(aFrame.u, ru)), scl(aFrame.v, rv));

  mb.addLimbPath('Arrow', [
    { p: ptAlong(0.00), rx: 0.0082, ry: 0.0082, up: [0, 1, 0] },
    { p: ptAlong(0.03), rx: 0.0074, ry: 0.0074, up: [0, 1, 0] },
    { p: ptAlong(0.89), rx: 0.0070, ry: 0.0070, up: [0, 1, 0] },
  ], 6, () => 'shaft', true, true);

  for (let vi = 0; vi < 3; vi++) {
    const ang = deg(25 + vi * 120);
    const cu = Math.cos(ang), sv = Math.sin(ang);
    const fPt = (t, r) => ptAlong(t, cu * r, sv * r);
    const vaneGrid = [
      [fPt(0.030, 0.007), fPt(0.088, 0.007), fPt(0.145, 0.007), fPt(0.190, 0.007)],
      [fPt(0.024, 0.022), fPt(0.082, 0.036), fPt(0.138, 0.032), fPt(0.180, 0.014)],
      [fPt(0.038, 0.030), fPt(0.096, 0.042), fPt(0.146, 0.034), fPt(0.188, 0.008)],
    ];
    mb.thickSheet('Arrow', vaneGrid, 0.004, 'fletching', 'fletching', null, 0.030);
  }

  const bhBase = ptAlong(0.885), bhBarb = ptAlong(0.862), bhMid = ptAlong(0.920), bhTip = ptAlong(1.015), bhC = ptAlong(0.918);
  const bL = add(bhBarb, scl(aFrame.u, 0.031)), bR = add(bhBarb, scl(aFrame.u, -0.031));
  const bT = add(bhMid, scl(aFrame.v, 0.013)),  bB = add(bhMid, scl(aFrame.v, -0.013));
  mb.addTriOriented('Arrow', bL, bT, bhTip, bhC, 'arrowhead', 0.020);
  mb.addTriOriented('Arrow', bT, bR, bhTip, bhC, 'arrowhead', 0.020);
  mb.addTriOriented('Arrow', bR, bB, bhTip, bhC, 'arrowhead', 0.020);
  mb.addTriOriented('Arrow', bB, bL, bhTip, bhC, 'arrowhead', 0.020);
  mb.addTriOriented('Arrow', bhBase, bT, bL, bhC, 'arrowhead', 0.020);
  mb.addTriOriented('Arrow', bhBase, bR, bT, bhC, 'arrowhead', 0.020);
  mb.addTriOriented('Arrow', bhBase, bB, bR, bhC, 'arrowhead', 0.020);
  mb.addTriOriented('Arrow', bhBase, bL, bB, bhC, 'arrowhead', 0.020);
}

// ============================================================================
// MAIN BUILD ENTRYPOINT
// ============================================================================
export function buildOrigamiArcher() {
  const mb = new MeshBuilder();
  buildHead(mb);
  buildTorso(mb);
  buildSkirt(mb);
  buildCape(mb);
  buildArms(mb);
  buildLegsAndBoots(mb);
  buildBowAndArrow(mb);

  let min = [Infinity, Infinity, Infinity];
  let max = [-Infinity, -Infinity, -Infinity];
  let triCount = 0;

  for (const tris of mb.parts.values()) {
    triCount += tris.length;
    for (const t of tris) {
      for (const p of [t.a, t.b, t.c]) {
        for (let k = 0; k < 3; k++) {
          if (p[k] < min[k]) min[k] = p[k];
          if (p[k] > max[k]) max[k] = p[k];
        }
      }
    }
  }

  const yShift = -min[1];
  if (Math.abs(yShift) > 1e-6) {
    for (const tris of mb.parts.values()) {
      for (const t of tris) {
        t.a = [t.a[0], t.a[1] + yShift, t.a[2]];
        t.b = [t.b[0], t.b[1] + yShift, t.b[2]];
        t.c = [t.c[0], t.c[1] + yShift, t.c[2]];
      }
    }
    min[1] = 0;
    max[1] += yShift;
  }

  const creases = mb.computeCreaseEdges(34);

  return {
    parts: mb.parts,
    creases,
    bounds: { min, max, center: lerp3(min, max, 0.5), size: sub(max, min) },
    stats: {
      triangles: triCount,
      vertices: triCount * 3,
      parts: mb.parts.size,
      creases: creases.length,
    },
  };
}
