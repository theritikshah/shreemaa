/** Pure path helpers for the sun. All coordinates are viewport pixels. */

export type Point = { x: number; y: number };
/** `r` radius, `glow` halo strength. */
export type Body = Point & { r: number; glow?: number };

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

/**
 * A smooth curve through every point (Catmull–Rom, i.e. chained cubic
 * Béziers), parameterised by chord length so speed stays even between
 * unevenly spaced points.
 */
export function curve(points: Point[], t: number): Point {
  const n = points.length - 1;
  if (n < 1) return points[0];
  const lengths: number[] = [];
  let total = 0;
  for (let i = 0; i < n; i++) {
    const l = Math.max(1e-3, Math.hypot(points[i + 1].x - points[i].x, points[i + 1].y - points[i].y));
    lengths.push(l);
    total += l;
  }
  let at = clamp(t) * total;
  let i = 0;
  while (i < n - 1 && at > lengths[i]) at -= lengths[i++];
  const u = clamp(at / lengths[i]);
  const p1 = points[i];
  const p2 = points[i + 1];
  const p0 = points[i - 1] ?? p1;
  const p3 = points[i + 2] ?? p2;
  const axis = (a: number, b: number, c: number, d: number) =>
    0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u);
  return { x: axis(p0.x, p1.x, p2.x, p3.x), y: axis(p0.y, p1.y, p2.y, p3.y) };
}

/** One midpoint pushed sideways, for a gentle arc between two anchors. */
export function arc(a: Point, b: Point, bend: number): Point {
  return { x: (a.x + b.x) / 2 - (b.y - a.y) * bend, y: (a.y + b.y) / 2 + (b.x - a.x) * bend };
}

/** Routes through the card illustrations, as fractions of the artwork (4:5). */
export const ROUTES: Record<string, Point[]> = {
  // Product to product across the phone's screen, then out to the parcel.
  marketplace: [[0.38, 0.27], [0.5, 0.33], [0.41, 0.39], [0.34, 0.45], [0.47, 0.46], [0.39, 0.53], [0.31, 0.58], [0.43, 0.6], [0.36, 0.735]].map(([x, y]) => ({ x, y })),
  // Left pin → southern node → central hub → north and back out east → right pin.
  distribution: [[0.145, 0.807], [0.2, 0.765], [0.26, 0.776], [0.285, 0.7], [0.345, 0.659], [0.335, 0.59], [0.275, 0.544], [0.39, 0.6], [0.445, 0.651], [0.66, 0.72], [0.875, 0.664], [0.92, 0.614], [0.905, 0.557]].map(([x, y]) => ({ x, y })),
  // From the loaded ship, over the top of the globe, down to the far quay.
  "global-trade": [[0.27, 0.66], [0.3, 0.44], [0.44, 0.26], [0.66, 0.185], [0.88, 0.28], [0.945, 0.45], [0.86, 0.6]].map(([x, y]) => ({ x, y })),
  // Sets behind the right-hand hills, then rises into the open sky.
  sustainability: [[0.6, 0.4], [0.655, 0.53], [0.68, 0.55], [0.7, 0.44], [0.74, 0.31]].map(([x, y]) => ({ x, y })),
};

/** Ridge line of the right-hand hills in the sustainability artwork. */
export const HORIZON = 0.468;
