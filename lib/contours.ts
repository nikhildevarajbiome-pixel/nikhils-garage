/**
 * Topographic contour lines for the home hero background.
 * A smooth, seeded noise field is traced with marching squares at a few heights; the result is
 * one SVG path string per height. Deterministic, so the pattern is the same on every visit.
 */

export const CONTOUR_W = 1600;
export const CONTOUR_H = 1000;

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Smooth value noise on a lattice, a few octaves. */
function makeField(seed: number) {
  const rand = mulberry32(seed);
  const N = 64;
  const lattice = Float32Array.from({ length: N * N }, () => rand());
  const at = (x: number, y: number) => lattice[(((y % N) + N) % N) * N + (((x % N) + N) % N)];
  const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
  const noise = (x: number, y: number) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const u = smooth(x - xi);
    const v = smooth(y - yi);
    const a = at(xi, yi) + (at(xi + 1, yi) - at(xi, yi)) * u;
    const b = at(xi, yi + 1) + (at(xi + 1, yi + 1) - at(xi, yi + 1)) * u;
    return a + (b - a) * v;
  };
  return (x: number, y: number) =>
    noise(x, y) * 0.62 + noise(x * 2.1 + 17, y * 2.1 + 9) * 0.27 + noise(x * 4.3 + 41, y * 4.3 + 3) * 0.11;
}

/**
 * Line segments of all contour levels, as a flat array [x1, y1, x2, y2, ...] in a
 * CONTOUR_W x CONTOUR_H space. Numbers only (no path strings to build and re-parse), so it is
 * cheap to generate and to draw straight onto a canvas.
 */
export function buildContourSegments(levels = 16, seed = 7): Float32Array {
  const field = makeField(seed);
  const cols = 160;
  const rows = 100;
  const cw = CONTOUR_W / cols;
  const ch = CONTOUR_H / rows;
  const scale = 3.2 / cols;
  const stride = cols + 1;
  const v = new Float32Array(stride * (rows + 1));
  let min = Infinity;
  let max = -Infinity;
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      const x = field(i * scale, j * scale);
      v[j * stride + i] = x;
      if (x < min) min = x;
      if (x > max) max = x;
    }

  let out = new Float32Array(1 << 16);
  let n = 0;
  const push = (x1: number, y1: number, x2: number, y2: number) => {
    if (n + 4 > out.length) {
      const grown = new Float32Array(out.length * 2);
      grown.set(out);
      out = grown;
    }
    out[n++] = x1;
    out[n++] = y1;
    out[n++] = x2;
    out[n++] = y2;
  };

  for (let l = 1; l <= levels; l++) {
    const t = min + ((max - min) * l) / (levels + 1);
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const a = v[j * stride + i];
        const b = v[j * stride + i + 1];
        const c = v[(j + 1) * stride + i + 1];
        const d = v[(j + 1) * stride + i];
        const code = (a > t ? 8 : 0) | (b > t ? 4 : 0) | (c > t ? 2 : 0) | (d > t ? 1 : 0);
        if (code === 0 || code === 15) continue;
        const x = i * cw;
        const y = j * ch;
        // crossing points on each edge (top, right, bottom, left)
        const tx = x + ((t - a) / (b - a)) * cw;
        const ry = y + ((t - b) / (c - b)) * ch;
        const bx = x + ((t - d) / (c - d)) * cw;
        const ly = y + ((t - a) / (d - a)) * ch;
        switch (code) {
          case 1: case 14: push(x, ly, bx, y + ch); break;
          case 2: case 13: push(bx, y + ch, x + cw, ry); break;
          case 3: case 12: push(x, ly, x + cw, ry); break;
          case 4: case 11: push(tx, y, x + cw, ry); break;
          case 6: case 9: push(tx, y, bx, y + ch); break;
          case 7: case 8: push(x, ly, tx, y); break;
          case 5: push(x, ly, tx, y); push(bx, y + ch, x + cw, ry); break;
          case 10: push(tx, y, x + cw, ry); push(x, ly, bx, y + ch); break;
        }
      }
    }
  }
  return out.subarray(0, n);
}
