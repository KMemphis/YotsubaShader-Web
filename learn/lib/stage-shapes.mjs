// Small meshes for the stages of the Blender tutorial: each one is { v: [x, y, z…], f: [[i…]…] }, and join() puts several together with a color number each.
const R = (x) => +x.toFixed(4);
export const BOX = [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
export const box = (x, y, z, w, d, h) => ({ v: [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]].flatMap(([a, b, c]) => [R(x + a * w / 2), R(y + b * d / 2), R(z + c * h / 2)]), f: BOX });
/** a tube through several points [x, y, z, radius], of n sides, closed at the ends */
export function sweep(pts, n = 12) {
  const v = [], f = [], P = pts.map((p) => p.slice(0, 3)); let up = null;
  P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], d = b.map((x, k) => x - a[k]), l = Math.hypot(...d) || 1, w = d.map((x) => x / l); let h = up ?? (Math.abs(w[2]) < .9 ? [0, 0, 1] : [1, 0, 0]); const s = h[0] * w[0] + h[1] * w[1] + h[2] * w[2], q = h.map((x, k) => x - w[k] * s), m = Math.hypot(...q) || 1, u = q.map((x) => x / m); up = u; const t = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    for (let j = 0; j < n; j++) { const g = j / n * Math.PI * 2; v.push(...p.map((x, k) => R(x + pts[i][3] * (Math.cos(g) * u[k] + Math.sin(g) * t[k])))); }
    if (i) for (let j = 0; j < n; j++) { const e = (j + 1) % n, o = (i - 1) * n; f.push([o + j, o + e, o + e + n, o + j + n]); } });
  f.push(Array.from({ length: n }, (_, i) => n - 1 - i), Array.from({ length: n }, (_, i) => (P.length - 1) * n + i)); return { v, f };
}
export const tube = (a, b, r, n = 12) => sweep([[...a, r], [...b, r]], n);
export const cone = (a, b, r, n = 12) => sweep([[...a, r], [...b, r * .04]], n);
export const join = (...l) => { let o = 0; const r = { v: [], f: [], c: [] }; for (const [m, c] of l) { r.v.push(...m.v); r.f.push(...m.f.map((f) => f.map((k) => k + o))); r.c.push(...m.f.map(() => c)); o += m.v.length / 3; } return r; };
/** Catmull-Clark: a mesh divided n times. With soft = false the points stay on the flat faces, so both results have the same faces and one can turn into the other. */
export function divide(m, n = 2, soft = true) {
  let v = Array.from({ length: m.v.length / 3 }, (_, i) => m.v.slice(i * 3, i * 3 + 3)), f = m.f;
  const mid = (l) => [0, 1, 2].map((k) => l.reduce((s, p) => s + p[k], 0) / l.length);
  for (let t = 0; t < n; t++) {
    const fp = f.map((q) => mid(q.map((i) => v[i]))), e = new Map(), near = v.map(() => ({ f: [], e: [] }));
    f.forEach((q, i) => q.forEach((a, j) => { const b = q[(j + 1) % q.length], k = a < b ? a + '_' + b : b + '_' + a; if (!e.has(k)) e.set(k, { a, b, f: [] }); e.get(k).f.push(i); near[a].f.push(i); }));
    const F = v.length, E = F + f.length; let c = 0; for (const x of e.values()) { x.id = E + c++; x.m = mid([v[x.a], v[x.b]]); near[x.a].e.push(x.m); near[x.b].e.push(x.m); }
    const nv = v.map((p, i) => { const k = near[i].f.length; if (!soft || !k) return p; const a = mid(near[i].f.map((j) => fp[j])), b = mid(near[i].e); return p.map((x, d) => (a[d] + 2 * b[d] + (k - 3) * x) / k); });
    nv.push(...fp); for (const x of e.values()) nv.push(soft && x.f.length === 2 ? mid([v[x.a], v[x.b], fp[x.f[0]], fp[x.f[1]]]) : x.m);
    const id = (a, b) => e.get(a < b ? a + '_' + b : b + '_' + a).id;
    f = f.flatMap((q, i) => q.map((a, j) => [a, id(a, q[(j + 1) % q.length]), F + i, id(q[(j + q.length - 1) % q.length], a)])); v = nv;
  }
  return { v: v.flat().map(R), f };
}
/** a box cut once at the height z (from -1 to 1), of half size s */
export const cutBox = (z, s = .5) => ({ v: [-1, z, 1].flatMap((h) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([a, b]) => [a * s, b * s, h * s])), f: [[0, 3, 2, 1], [8, 9, 10, 11], ...[0, 4].flatMap((o) => [0, 1, 2, 3].map((i) => [o + i, o + (i + 1) % 4, o + (i + 1) % 4 + 4, o + i + 4]))] });
