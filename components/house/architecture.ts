import * as T from "three";
import type { Bay } from "@/lib/house";
import { finishes } from "./finish";
import { island, label, photoPanel, relief } from "./prints";
import { backWall, display, windowItems, type Selection } from "./plan";

const pi = Math.PI;
type Material = T.Material;
export function furnish(
  scene: T.Scene,
  bays: Bay[],
  museum: boolean,
  light: { value: number },
  invalidate: () => void,
) {
  const back = backWall(bays.length, museum);
  const surface = finishes(museum, light);
  const gold = surface("#d7a96b", 2),
    bronze = surface("#99633a", 2),
    bright = surface("#fff0be", 5);
  const ink = surface("#211311", 1),
    wood = surface("#74422c", 1),
    oak = surface("#a05a36", 1);
  const marble = surface("#ead4b8", 3),
    velvet = surface(museum ? "#214443" : "#7f382b", 7);
  const plaster = surface(museum ? "#304b4c" : "#c2a184", 3);
  const dark = surface(museum ? "#182e30" : "#553932", 3);
  const lightbox = surface("#ffd3a0", 4),
    wash = surface(museum ? "#344f4f" : "#c69469", 6);
  const cube = new T.BoxGeometry(),
    round = new T.CylinderGeometry(1, 1, 1, 48),
    flat = new T.PlaneGeometry();
  const ball = new T.SphereGeometry(1, 18, 12);
  const parts = new Map<string, { shape: T.BufferGeometry; mat: T.Material; matrices: T.Matrix4[] }>();
  const hits: T.Mesh[] = [];
  const prints: ReturnType<typeof photoPanel>[] = [];
  const foreground: typeof prints = [];
  const switchers: ((choice: Selection | null) => void)[] = [];
  let origin = new T.Matrix4();
  function local(x: number, y: number, z: number, a = 0) {
    origin = new T.Matrix4().makeRotationY(a).setPosition(x, y, z);
  }
  function place(
    shape: T.BufferGeometry,
    mat: Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    a = 0,
    interactive?: Selection,
  ) {
    const matrix = new T.Matrix4()
      .makeRotationY(a)
      .scale(new T.Vector3(w, h, d))
      .setPosition(x, y, z)
      .premultiply(origin);
    if (interactive) {
      const hit = new T.Mesh(shape, mat);
      hit.matrixAutoUpdate = false;
      hit.matrixWorld.copy(matrix);
      hit.userData.pick = interactive;
      hits.push(hit);
      return hit;
    }
    const key = shape.uuid + mat.uuid;
    if (!parts.has(key)) parts.set(key, { shape, mat, matrices: [] });
    parts.get(key)!.matrices.push(matrix);
  }
  const box = (m: Material, x: number, y: number, z: number, w: number, h: number, d: number) =>
    place(cube, m, x, y, z, w, h, d);
  const disc = (m: Material, x: number, y: number, z: number, r: number, h: number, b = r) =>
    place(round, m, x, y, z, r, h, b);
  const plane = (m: Material, x: number, y: number, z: number, w: number, h: number) =>
    place(flat, m, x, y, z, w, h, 1);
  const lettering = (
    t: string,
    y: number,
    z: number,
    w: number,
    h: number,
    color = "#ffe3a7",
    serif = false,
    x = 0,
  ) => plane(label(t, w / h, color, serif), x, y, z, w, h);
  function halo(x: number, y: number, z: number, scale: number) {
    const glow = new T.Sprite(
      new T.SpriteMaterial({
        map: flare,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
        opacity: 0.54,
      }),
    );
    glow.position.set(x, y, z).applyMatrix4(origin);
    glow.scale.setScalar(scale);
    scene.add(glow);
  }
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 128;
  const ctx = sprite.getContext("2d")!;
  const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "#fff3bf");
  grad.addColorStop(0.17, "#ffc7749e");
  grad.addColorStop(0.5, "#ffab5226");
  grad.addColorStop(1, "#f58d4200");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const flare = new T.CanvasTexture(sprite);
  function frame(w: number, h: number, y: number, z: number, thick: number, m: Material, x = 0) {
    for (const s of [-1, 1]) {
      box(m, x + (s * (w + thick)) / 2, y, z, thick, h + 2 * thick, thick);
      box(m, x, y + (s * (h + thick)) / 2, z, w, thick, thick);
    }
  }
  function art(b: number, index: number, x: number, y: number, z: number, w: number, h: number) {
    const panel = photoPanel(w / h, invalidate, undefined, museum);
    prints.push(panel);
    if (museum && b < 3) foreground.push(panel);
    box(ink, x, y, z - 0.085, w + 0.105, h + 0.105, 0.155);
    frame(w + 0.025, h + 0.025, y, z, 0.048, gold, x);
    frame(w - 0.014, h - 0.014, y, z + 0.012, 0.016, bronze, x);
    plane(panel.mat, x, y, z + 0.013, w, h);
    const pick = place(cube, ink, x, y, z - 0.016, w + 0.11, h + 0.11, 0.1, 0, { bay: b, item: 0 })!;
    switchers.push((choice) => {
      const items = bays[b].items;
      const i = windowItems(items.length, choice?.bay === b ? choice.item : items.length > 2 ? 1 : 0)[index];
      pick.userData.pick = { bay: b, item: i };
      panel.paint(items[i]);
    });
  }
  // Independent wall, ceiling and rear assemblies allow the room to grow with the registry.
  const end = 10.3,
    H = museum ? 5.35 : 4.72,
    mid = (back + end) / 2,
    len = end - back;
  box(dark, 0, H + 0.08, mid, 9.5, 0.16, len);
  box(museum ? ink : wood, 0, H - 0.045, mid, 5.3, 0.1, len);
  for (const s of [-1, 1]) {
    box(plaster, s * 4.63, H / 2, mid, 0.24, H, len);
    box(ink, s * 4.43, 0.24, mid, 0.28, 0.48, len);
    box(gold, s * 4.39, 0.47, mid, 0.35, 0.024, len);
    for (const [x, y, w, h, mat] of [
      [4.43, H - 0.19, 0.35, 0.38, wood],
      [4.22, H - 0.28, 0.09, 0.048, bright],
      [2.66, H - 0.12, 0.31, 0.28, ink],
      [2.47, H - 0.095, 0.06, 0.05, bright],
      [2.82, H - 0.19, 0.036, 0.022, gold],
    ] as const)
      box(mat, s * x, y, mid, w, h, len);
    for (let z = back + 1.1; z < end; z += 1.97) {
      disc(ink, 3.55 * s, H - 0.09, z, 0.13, 0.2);
      disc(bright, 3.55 * s, H - 0.197, z, 0.086, 0.023);
      halo(3.55 * s, H - 0.22, z, 0.7);
    }
    for (let j = 0; j < 8; j++)
      box(j % 2 === 0 ? bronze : wood, s * (2.98 + 0.14 * j), H - 0.023, mid, 0.062, 0.072, len);
  }
  for (let z = back + 2; z < end; z += 3.95) {
    box(ink, 0, H - 0.11, z, 5.22, 0.15, 0.13);
    box(gold, 0, H - 0.19, z, 5.18, 0.02, 0.024);
  }
  for (const front of [false, true]) {
    local(0, 0, front ? end : back, front ? pi : 0);
    box(dark, 0, H / 2, -0.05, 9.1, H, 0.1);
    for (const s of [-1, 1]) {
      box(velvet, s * 3.65, H / 2, 0.02, 1.78, H, 0.24);
      box(gold, s * 2.74, H / 2, 0.19, 0.05, H, 0.06);
      box(bright, s * 2.64, H / 2, 0.11, 0.034, H, 0.04);
      for (let k = 0; k < 6; k++) box(bronze, s * (2.78 + k * 0.068), H / 2, 0.17, 0.024, H, 0.048);
    }
    box(wash, 0, H / 2, 0.018, 5.3, H, 0.12);
    frame(4.44, 3.16, 2.31, 0.105, 0.032, gold);
    lettering("KEO", 2.73, 0.125, 3.26, 1.31, "#fff3d7", true);
    lettering(museum ? "P O R T R A I T S" : "H A I R V E N", 2.1, 0.126, 2.8, 0.24);
    box(ink, 0, 0.51, 0.43, 4.66, 1.02, 0.7);
    box(marble, 0, 1.03, 0.43, 4.76, 0.11, 0.82);
    box(bright, 0, 0.925, 0.803, 4.58, 0.023, 0.02);
    for (let j = -30; j <= 30; j++) box(wood, j * 0.075, 0.5, 0.793, 0.047, 0.82, 0.038);
  }
  for (const side of [-1, 1]) {
    local(side * 4.5, 0, 7.4, (-side * pi) / 2);
    box(velvet, 0, H / 2, 0, 5.72, H, 0.11);
    for (let i = -2; i <= 2; i++) {
      box(gold, i * 0.91, 2.16, 0.12, 0.022, 4.32, 0.08);
      if (i % 2 === 0) {
        box(bronze, i * 0.91, 2.18, 0.17, 0.14, 1.79, 0.14);
        disc(bright, i * 0.91, 2.18, 0.285, 0.047, 1.59);
        halo(i * 0.91, 2.2, 0.37, 1.66);
      }
    }
  }
  bays.forEach((bay, b) => {
    const { x, z, yaw } = display(b, museum);
    local(x, 0, z, yaw);
    if (museum) {
      const lead = b === 0,
        w = lead ? 1.96 : 1.61,
        h = lead ? 2.54 : 2.12,
        y = lead ? 2.02 : 1.91;
      if (b >= 3) box(wash, 0, 2.63, -0.68, 3.82, 5.26, 0.14);
      // Brass twin hangers, linen mat, frame, picture light and identification plate.
      for (const s of [-1, 1]) {
        disc(gold, s * w * 0.36, (H + y) / 2, -0.13, 0.012, H - y);
        disc(bronze, s * w * 0.36, H - 0.06, -0.13, 0.079, 0.12);
        box(bronze, s * w * 0.31, y + h / 2 + 0.19, 0.062, 0.024, 0.074, 0.46);
      }
      box(marble, 0, y, -0.13, w + 0.26, h + 0.26, 0.086);
      frame(w + 0.26, h + 0.26, y, -0.095, 0.04, bronze);
      box(gold, 0, y + h / 2 + 0.215, 0.285, w * 0.82, 0.068, 0.092);
      box(bright, 0, y + h / 2 + 0.179, 0.285, w * 0.79, 0.014, 0.072);
      art(b, 0, 0, y, 0, w, h);
      box(ink, 0, y - h / 2 - 0.252, -0.115, 1.18, 0.19, 0.054);
      lettering(
        String(b + 1).padStart(2, "0") + "    /    " + bay.name.replace(/[✨🔥]/gu, "").trim(),
        y - h / 2 - 0.252,
        -0.081,
        1.1,
        0.12,
        "#ffe8cd",
        true,
      );
      return;
    }
    // A fitted bay. Each real print sits in a recessed, individually lit section.
    box(wood, 0, 2.15, -0.315, 3.91, 4.3, 0.2);
    box(lightbox, 0, 2.04, -0.19, 3.51, 2.67, 0.063);
    for (const s of [-1, 1]) {
      box(ink, s * 1.865, 2.18, -0.048, 0.225, 4.36, 0.69);
      for (let j = -2; j <= 2; j++)
        box(j === 0 ? gold : oak, s * 1.86 + 0.04 * j, 2.18, 0.306, 0.025, 4.31, 0.041);
      box(bright, s * 1.74, 2.05, 0.054, 0.022, 2.69, 0.045);
    }
    box(ink, 0, 3.69, -0.02, 3.55, 0.66, 0.47);
    box(wood, 0, 4.13, -0.044, 3.66, 0.24, 0.57);
    box(gold, 0, 3.39, 0.21, 3.55, 0.034, 0.074);
    box(bright, 0, 3.32, 0.128, 3.5, 0.034, 0.094);
    lettering(bay.name, 3.745, 0.222, 3.18, 0.458, "#ffdaa0", true);
    lettering("N °   " + String(b + 1).padStart(2, "0"), 4.13, 0.25, 1.24, 0.177);
    const count = Math.min(3, bay.items.length);
    for (let j = 0; j < count; j++) {
      const u = (j - (count - 1) / 2) * (count === 3 ? 1.116 : 1.54);
      const w = count === 3 ? 0.96 : 1.22;
      art(b, j, u, 2.066, 0.133, w, count === 3 ? 1.63 : 1.87);
      disc(ink, u, 1.046, 0.014, w * 0.49, 0.088, 0.236);
      disc(gold, u, 1.096, 0.014, w * 0.495, 0.022, 0.235);
      box(bronze, u, 1.157, 0, 0.105, 0.22, 0.09);
      disc(bronze, u, 3.25, 0.15, 0.11, 0.14);
      disc(bright, u, 3.173, 0.15, 0.086, 0.017);
      halo(u, 3.1, 0.18, 0.72);
    }
    box(wood, 0, 0.52, -0.023, 3.66, 0.96, 0.75);
    box(marble, 0, 0.956, 0.013, 3.71, 0.116, 0.9);
    box(bright, 0, 0.867, 0.379, 3.63, 0.026, 0.08);
    for (let j = -1; j <= 1; j++) {
      box(ink, j * 1.18, 0.474, 0.358, 1.16, 0.685, 0.092);
      frame(1.05, 0.57, 0.47, 0.412, 0.016, bronze, j * 1.18);
      box(gold, j * 1.18, 0.615, 0.443, 0.31, 0.028, 0.061);
    }
    place(cube, ink, 0, 2, -0.28, 3.6, 3.93, 0.2, 0, { bay: b, item: 0 });
  });
  local(0, 0, 0);
  if (!museum) {
    // Elliptic fluted table with three separate brass plinths and hair portraits.
    const Z = 4.23;
    disc(ink, 0, 0.43, Z, 1.74, 0.83, 0.91);
    for (let i = 0; i < 112; i++) {
      const a = (2 * pi * i) / 112;
      disc(i % 7 === 0 ? bronze : wood, Math.sin(a) * 1.73, 0.47, Z + 0.906 * Math.cos(a), 0.041, 0.746);
    }
    for (const [y, r, h, d, mat] of [
      [0.08, 1.82, 0.108, 0.95, bronze],
      [0.155, 1.78, 0.023, 0.938, bright],
      [0.835, 1.8, 0.035, 0.96, bright],
      [0.871, 1.85, 0.042, 0.98, gold],
      [0.955, 1.86, 0.135, 0.99, marble],
      [1.03, 1.857, 0.017, 0.983, gold],
    ] as const)
      disc(mat, 0, y, Z, r, h, d);
    box(ink, 0, 0.485, Z + 0.946, 1.14, 0.412, 0.04);
    frame(1.14, 0.412, 0.485, Z + 0.977, 0.014, gold);
    lettering("KEO", 0.513, Z + 0.981, 1, 0.343, "#ffdea4", true);
    island(bays).forEach((stand, i) => {
      if (!stand) return;
      const k = i - 1,
        size = k === 0 ? 1.4 : 1.37;
      const bottom = k === 0 ? 1.376 : 1.152;
      local(k * 1.085, 0, Z + (k ? -0.022 : 0.28), -k * 0.16);
      disc(ink, 0, (bottom + 1.015) / 2, 0, 0.456, bottom - 1.015, 0.36);
      disc(gold, 0, bottom - 0.04, 0, 0.465, 0.068, 0.372);
      disc(bright, 0, bottom, 0, 0.445, 0.016, 0.347);
      disc(bronze, 0, bottom + 0.29, 0, 0.037, 0.58);
      const stencil = stand.mask;
      const aspect = stencil ? stencil.width / (stencil.bottom - stencil.top) : 0.68;
      const panel = photoPanel(aspect, invalidate, stencil, true);
      prints.push(panel);
      foreground.push(panel);
      panel.paint(bays[stand.bay].items[stand.item]);
      const w = size * aspect;
      if (stencil) {
        const { front, rear } = relief(stencil);
        panel.mat.side = T.FrontSide;
        place(front, panel.mat, 0, bottom + size / 2, 0.026, w, size, 1);
        place(rear, bronze, 0, bottom + size / 2, 0.026, w, size, 1);
      } else {
        plane(panel.mat, 0, bottom + size / 2, 0.045, w, size);
        frame(w, size, bottom + size / 2, 0, 0.037, gold);
      }
      place(cube, ink, 0, bottom + size / 2, 0, w, size, 0.31, 0, { bay: stand.bay, item: stand.item });
    });
    local(0, 0, 0);
    // Woven pendant. Each strand runs through the room in three dimensions.
    disc(ink, 0, H - 0.105, Z, 1.41, 0.14, 0.86);
    for (let j = 0; j < 11; j++) {
      const points = [];
      for (let k = 0; k < 96; k++) {
        const u = (k * pi) / 48;
        points.push(
          new T.Vector3(
            (1.66 + j * 0.043) * Math.cos(u),
            3.68 + 0.27 * Math.sin(u * 2 + 0.18 * j) + j * 0.037,
            Z + (0.92 + j * 0.024) * Math.sin(u),
          ),
        );
      }
      const tube = new T.TubeGeometry(
        new T.CatmullRomCurve3(points, true),
        100,
        j % 3 === 0 ? 0.018 : 0.013,
        5,
        true,
      );
      scene.add(new T.Mesh(tube, j % 3 === 0 ? bright : gold));
    }
    for (let i = 0; i < 18; i++) {
      const a = (i * pi) / 9,
        x = 1.43 * Math.cos(a),
        z = Z + 0.83 * Math.sin(a),
        y = 3.61 + 0.25 * Math.sin(3 * a + 0.8);
      disc(gold, x, (H + y) / 2, z, 0.008, H - y);
      place(ball, bright, x, y, z, 0.055, 0.083, 0.055);
      halo(x, y, z, 0.66);
    }
  } else {
    for (const s of [-1, 1]) {
      box(gold, s * 1.06, 0.23, -1.14, 0.12, 0.44, 0.68);
      for (let j = 0; j < 4; j++) {
        const z = back + 2 + j * 3.95;
        box(ink, s * 1.73, H - 0.25, z, 0.085, 0.08, 3.9);
        disc(gold, s * 1.73, H - 0.41, z, 0.117, 0.29);
        disc(bright, s * 1.73, H - 0.57, z, 0.098, 0.034);
        halo(s * 1.73, H - 0.6, z, 0.86);
      }
    }
    box(ink, 0, 0.43, -1.14, 2.94, 0.13, 0.78);
    box(wood, 0, 0.552, -1.14, 2.97, 0.133, 0.814);
    box(gold, 0, 0.5, -1.14, 2.985, 0.018, 0.823);
  }
  for (const { shape, mat, matrices } of parts.values()) {
    const mesh = new T.InstancedMesh(shape, mat, matrices.length);
    matrices.forEach((matrix, i) => mesh.setMatrixAt(i, matrix));
    scene.add(mesh);
  }
  return {
    hits,
    back,
    hasArt(selection: Selection | null, allowPartial: boolean) {
      if (selection) return prints.some((p) => p.drawn() === bays[selection.bay].items[selection.item].id);
      if (!foreground.length) return prints.some((p) => p.drawn());
      return allowPartial ? foreground.some((p) => p.drawn()) : foreground.every((p) => p.drawn());
    },
    show(choice: Selection | null) {
      switchers.forEach((fn) => fn(choice));
    },
    dispose() {
      prints.forEach((p) => p.stop());
    },
  };
}
