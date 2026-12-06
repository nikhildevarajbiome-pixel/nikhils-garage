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

export function buildContours(levels = 16, seed = 7): string[] {
  const field = makeField(seed);
  const cols = 160;
  const rows = 100;
  const cw = CONTOUR_W / cols;
  const ch = CONTOUR_H / rows;
  const scale = 3.2 / cols;
  const v = new Float32Array((cols + 1) * (rows + 1));
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) v[j * (cols + 1) + i] = field(i * scale * 1.0, j * scale * 1.0);

  let min = Infinity;
  let max = -Infinity;
  for (const x of v) {
    min = Math.min(min, x);
    max = Math.max(max, x);
  }

  const out: string[] = [];
  for (let l = 1; l <= levels; l++) {
    const t = min + ((max - min) * l) / (levels + 1);
    const parts: string[] = [];
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const a = v[j * (cols + 1) + i];
        const b = v[j * (cols + 1) + i + 1];
        const c = v[(j + 1) * (cols + 1) + i + 1];
        const d = v[(j + 1) * (cols + 1) + i];
        const code = (a > t ? 8 : 0) | (b > t ? 4 : 0) | (c > t ? 2 : 0) | (d > t ? 1 : 0);
        if (code === 0 || code === 15) continue;
        const x = i * cw;
        const y = j * ch;
        // crossing points on each edge (top, right, bottom, left)
        const T = () => [x + ((t - a) / (b - a)) * cw, y];
        const R = () => [x + cw, y + ((t - b) / (c - b)) * ch];
        const B = () => [x + ((t - d) / (c - d)) * cw, y + ch];
        const L = () => [x, y + ((t - a) / (d - a)) * ch];
        const seg = (p: number[], q: number[]) =>
          parts.push(`M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}`);
        switch (code) {
          case 1: case 14: seg(L(), B()); break;
          case 2: case 13: seg(B(), R()); break;
          case 3: case 12: seg(L(), R()); break;
          case 4: case 11: seg(T(), R()); break;
          case 6: case 9: seg(T(), B()); break;
          case 7: case 8: seg(L(), T()); break;
          case 5: seg(L(), T()); seg(B(), R()); break;
          case 10: seg(T(), R()); seg(L(), B()); break;
        }
      }
    }
    out.push(parts.join(""));
  }
  return out;
}
