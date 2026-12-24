import type { Bay } from "../../lib/house";
export type Selection = { bay: number; item: number };
export type Pose = { x: number; z: number; yaw: number; pitch: number };
export const wrap = (index: number, size: number) => ((index % size) + size) % size;
export const clamp = (value: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, value));
export const entry: Pose = { x: 0, z: 9.35, yaw: 0, pitch: 0.006 };

export function resolve(bays: Bay[], piece?: string, category?: string): Selection | null {
  if (piece)
    for (let bay = 0; bay < bays.length; bay++) {
      const item = bays[bay].items.findIndex((p) => p.id === piece);
      if (item >= 0) return { bay, item };
    }
  const bay = bays.findIndex((b) => b.id === category);
  return bay < 0 ? null : { bay, item: 0 };
}
export function display(bay: number, museum: boolean) {
  if (museum && bay < 3) {
    const s = bay === 0 ? 0 : bay === 1 ? -1 : 1;
    return { x: s * 2.74, z: s ? 3.94 : 3.12, yaw: -s * 0.48 };
  }
  const index = museum ? bay - 3 : bay;
  const side = index % 2 === 0 ? -1 : 1;
  return {
    x: side * (museum ? 3.74 : 4.08),
    z: (museum ? -0.45 : 2.15) - 3.95 * Math.floor(index / 2),
    yaw: (-side * Math.PI) / 2,
  };
}

export function backWall(count: number, museum: boolean) {
  return Math.min(
    -7,
    (museum ? -0.45 : 2.15) - 3.95 * (Math.ceil((count - (museum ? 3 : 0)) / 2) - 1) - 2.28,
  );
}

export function windowItems(n: number, active: number) {
  return n === 1 ? [0] : n === 2 ? [active, 1 - active] : [wrap(active - 1, n), active, wrap(active + 1, n)];
}

// Collision regions cover the island and the gallery's bench and floating frames.
export function walk(x: number, z: number, museum: boolean, back: number) {
  x = clamp(x, -3.28, 3.28);
  z = clamp(z, back + 0.98, 9.75);
  const avoid = (cx: number, cz: number, rx: number, rz: number) => {
    const dx = (x - cx) / rx,
      dz = (z - cz) / rz,
      d = Math.hypot(dx, dz);
    if (d < 1) {
      x = cx + (rx * dx) / (d || 1);
      z = cz + rz * (d ? dz / d : 1);
    }
  };
  if (museum) {
    avoid(0, 3.12, 1.26, 0.48);
    avoid(-2.74, 3.94, 1.22, 0.71);
    avoid(2.74, 3.94, 1.22, 0.71);
    avoid(0, -1.14, 1.65, 0.85);
  } else avoid(0, 4.23, 2.09, 1.35);
  return { x: clamp(x, -3.28, 3.28), z };
}

// A simple guided path is also usable one-handed. Free look and floor taps
// leave the path, while the entrance control always rejoins it.
export function aisle(museum: boolean, back: number): Pose[] {
  const stops: Pose[] = museum
    ? [
        entry,
        { x: 0.72, z: 7.14, yaw: 0.19, pitch: 0.065 },
        { x: 1.52, z: 5.37, yaw: -0.58, pitch: 0.02 },
        { x: 1.52, z: 2.06, yaw: -0.19, pitch: 0 },
        { x: 1.88, z: 0.37, yaw: -1.08, pitch: 0.04 },
        { x: 1.96, z: -2.15, yaw: 0.68, pitch: 0 },
      ]
    : [
        entry,
        { x: 1.15, z: 7.72, yaw: 0.28, pitch: -0.02 },
        { x: 2.36, z: 6.01, yaw: 0.22, pitch: 0 },
        { x: 2.49, z: 3.94, yaw: -0.39, pitch: 0.04 },
        { x: 1.49, z: 2.14, yaw: 0.86, pitch: 0.03 },
        { x: -0.45, z: 0.39, yaw: -0.54, pitch: 0.02 },
        { x: -1.14, z: -1.69, yaw: 1.02, pitch: 0.04 },
      ];
  for (let z = -3.6; z > back + 1.1; z -= 1.98) {
    stops.push({ x: 0, z, yaw: stops.length % 2 ? 0.87 : -0.64, pitch: 0.07 });
  }
  stops.push({ x: 0, z: back + 1.04, yaw: Math.PI, pitch: 0 });
  return stops;
}

// Share one CORS-safe texture URL between the server-rendered images, the
// detail tray and the canvas. Use the same origin as the rest of the shop.
export function printUrl(src: string) {
  return src.startsWith("https://res.cloudinary.com/")
    ? "/_next/image?url=" + encodeURIComponent(src) + "&w=640&q=75"
    : src;
}
