import * as T from "three";
import type { Bay } from "@/lib/house";
import { furnish } from "./architecture";
import { terrazzo } from "./finish";
import { aisle, clamp, display, entry, walk, type Pose, type Selection } from "./plan";

type Options = {
  canvas: HTMLCanvasElement;
  bays: Bay[];
  museum: boolean;
  home: boolean;
  onPick: (item: Selection) => void;
  onFail: () => void;
  ready: () => void;
};

export function tour({ canvas, bays, museum, onPick, onFail, ready, home }: Options) {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const context = canvas.getContext("webgl2", {
    antialias: true,
    alpha: false,
    powerPreference: "low-power",
  });
  if (!context) throw new Error("WebGL 2 unavailable");
  const renderer = new T.WebGLRenderer({ canvas, context, antialias: true, alpha: false });
  renderer.debug.onShaderError = () => onFail();
  const scene = new T.Scene();
  scene.background = new T.Color(museum ? "#233131" : "#472714");
  const eye = new T.PerspectiveCamera(54, 1, 0.055, 100);
  const bounce = eye.clone(),
    reflection = new T.WebGLRenderTarget(320, 180);
  const size = new T.Vector2();
  const light = { value: 0 };
  let lit = false,
    alive = true,
    visible = true,
    frame = 0,
    first = true;
  const invalidate = () => {
    if (alive && visible && !frame) frame = requestAnimationFrame(draw);
  };
  const room = furnish(scene, bays, museum, light, invalidate);
  const floor = new T.Mesh(new T.PlaneGeometry(16, 128), terrazzo(reflection, size, museum, light));
  floor.rotation.x = -Math.PI / 2;
  floor.position.z = -44;
  scene.add(floor);
  const rays = new T.Raycaster();
  const stops = aisle(museum, room.back);
  let stop: number | null = 0;
  const ground = new T.Plane(new T.Vector3(0, 1, 0), 0);
  let position: Pose = { ...entry, z: motion.matches ? entry.z : 10.01 },
    returnTo = { ...entry };
  let selected: Selection | null = null,
    manual = false;
  let start = position,
    goal = position,
    via: { x: number; z: number } | undefined;
  let begin = -1,
    length = 0;
  let activePointer: number | undefined,
    dragged = false,
    originX = 0,
    originY = 0,
    initial = position;
  const short = (v: number) => Math.atan2(Math.sin(v), Math.cos(v));
  function move(to: Pose, duration = 850, guided = false) {
    start = { ...position };
    goal = { ...to, yaw: start.yaw + short(to.yaw - start.yaw) };
    via = undefined;
    if (guided && Math.max(start.z, to.z) > 5 && Math.min(start.z, to.z) < 4.1) {
      const side = Math.sign((to.z < start.z ? to : start).x) || 1;
      via = { x: (museum ? 1.43 : 2.4) * side, z: 4.05 };
    }
    begin = performance.now();
    length = motion.matches ? 0 : duration;
    if (length === 0) position = goal;
    invalidate();
  }
  function focus() {
    if (!selected) return;
    const p = display(selected.bay, museum);
    const narrow = eye.aspect < 0.83;
    const distance = museum ? (narrow ? 3.54 : 4.66) : narrow ? 3.28 : 3.68;
    const offset = !museum && bays[selected.bay].items.length === 2 ? -0.77 : 0;
    const z = p.z + Math.cos(p.yaw) * distance - Math.sin(p.yaw) * offset;
    const x = p.x + Math.sin(p.yaw) * distance + Math.cos(p.yaw) * offset;
    move({ x, z, yaw: p.yaw, pitch: narrow ? -0.139 : 0.016 }, first ? 0 : 1100, true);
  }
  function show(choice: Selection | null) {
    const prev = selected;
    if (choice && !prev) returnTo = first ? entry : position;
    selected = choice;
    room.show(choice);
    if (choice) {
      if (prev?.bay !== choice.bay) focus();
    } else if (prev) move(returnTo, 900, true);
    else if (first) move(entry, 1500);
    invalidate();
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const scale = Math.min(devicePixelRatio, 1.7, Math.sqrt(1570000 / (w * h)));
    renderer.setSize(Math.round(w * scale), Math.round(h * scale), false);
    renderer.getDrawingBufferSize(size);
    reflection.setSize(Math.round(size.x * 0.38), Math.round(size.y * 0.38));
    eye.aspect = w / h;
    eye.fov = clamp(52 + Math.max(0, 1.27 - w / h) * 34, 52, 86);
    eye.updateProjectionMatrix();
    bounce.copy(eye);
    if (selected) focus();
    invalidate();
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  resize();
  const observer = new IntersectionObserver(([r]) => {
    visible = r.isIntersecting;
    invalidate();
  });
  observer.observe(canvas);
  let last = 0,
    slow = false,
    reducedSize = false;
  const partialAt = performance.now() + 2800;
  const partialTimer = window.setTimeout(invalidate, 2850);
  function draw(now: number) {
    frame = 0;
    if (!alive || !visible) return;
    if (first) {
      if (!room.hasArt(selected, now >= partialAt)) return;
      begin = now;
    }
    const delta = Math.min(0.08, (now - last) / 1000);
    if (last && now - last > 60 && now - last < 1800) slow = true;
    last = now;
    const phase = length ? clamp((now - begin) / length, 0, 1) : 1;
    const f = motion.matches ? 1 : phase * phase * phase * (phase * (6 * phase - 15) + 10);
    const mix = (a: number, b: number) => a + (b - a) * f;
    // Round the change of direction as the camera passes the island.
    const t = (a: number, b: number, c: number) => {
      if (f < 0.38) return a + (b - a) * f * 2;
      if (f > 0.62) return b + (c - b) * (f - 0.5) * 2;
      const u = (f - 0.38) / 0.24;
      return (1 - u) * (1 - u) * (0.24 * a + 0.76 * b) + 2 * u * (1 - u) * b + u * u * (0.24 * c + 0.76 * b);
    };
    if (length) {
      position = {
        x: via ? t(start.x, via.x, goal.x) : mix(start.x, goal.x),
        z: via ? t(start.z, via.z, goal.z) : mix(start.z, goal.z),
        yaw: mix(start.yaw, goal.yaw),
        pitch: mix(start.pitch, goal.pitch),
      };
      if (f >= 1) length = 0;
    }
    const next = Number(lit);
    light.value = motion.matches ? next : T.MathUtils.damp(light.value, next, 7, delta);
    if (Math.abs(light.value - next) < 0.01) light.value = next;
    const small = slow && !!length;
    if (reducedSize !== small) {
      reducedSize = small;
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (w && h) {
        const ratio = Math.min(devicePixelRatio, 1.7, Math.sqrt((small ? 360000 : 1570000) / (w * h)));
        renderer.setSize(Math.round(w * ratio), Math.round(h * ratio), false);
        renderer.getDrawingBufferSize(size);
      }
    }
    const { x, z, yaw, pitch } = position;
    const eyeY = 1.79 + (motion.matches || !length ? 0 : 0.024 * Math.sin(f * Math.PI * 2));
    eye.position.set(x, eyeY, z);
    eye.rotation.set(pitch, yaw, 0, "YXZ");
    bounce.position.set(x, -eyeY, z);
    bounce.rotation.set(-pitch, yaw, 0, "YXZ");
    floor.visible = false;
    renderer.setRenderTarget(reflection);
    renderer.render(scene, bounce);
    floor.visible = true;
    renderer.setRenderTarget(null);
    renderer.render(scene, eye);
    if (first) {
      first = false;
      ready();
    }
    if (length || light.value !== next) invalidate();
  }
  function forward(distance: number, side = 0) {
    if (selected) return;
    manual = true;
    const { x, z, yaw } = position;
    stop = null;
    const dx = side * Math.cos(yaw) - distance * Math.sin(yaw),
      dz = -distance * Math.cos(yaw) - side * Math.sin(yaw);
    let next = { x, z };
    for (let j = 0; j < 10; j++) next = walk(next.x + dx / 10, next.z + dz / 10, museum, room.back);
    move({ ...position, ...next }, 380);
  }
  function step(by: number) {
    if (selected) return;
    if (stop === null) {
      forward(by);
      return;
    }
    manual = true;
    stop = clamp(stop + Math.sign(by), 0, stops.length - 1);
    move(stops[stop], 800);
  }
  function turn(angle: number) {
    if (!selected) {
      manual = true;
      stop = null;
      move({ ...position, yaw: position.yaw + angle }, 460);
    }
  }
  function cast(e: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    rays.setFromCamera(
      new T.Vector2(
        (2 * (e.clientX - rect.left)) / rect.width - 1,
        1 - (2 * (e.clientY - rect.top)) / rect.height,
      ),
      eye,
    );
    return rays.intersectObjects(room.hits, false)[0]?.object.userData.pick as Selection | undefined;
  }
  function down(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    activePointer = e.pointerId;
    dragged = false;
    originX = e.clientX;
    originY = e.clientY;
    initial = position;
  }
  function pointer(e: PointerEvent) {
    if (activePointer !== e.pointerId) {
      if (e.pointerType === "mouse")
        canvas.style.cursor = cast(e) ? "pointer" : selected ? "default" : "grab";
      return;
    }
    const dx = e.clientX - originX,
      dy = e.clientY - originY;
    if (Math.hypot(dx, dy) > 6) dragged = true;
    if (!dragged || selected) return;
    manual = true;
    stop = null;
    length = 0;
    canvas.style.cursor = "grabbing";
    position = {
      ...initial,
      yaw: initial.yaw + (dx * 2.45) / canvas.clientWidth,
      pitch: clamp(initial.pitch + (dy * 1.25) / canvas.clientHeight, -0.74, 0.64),
    };
    invalidate();
  }
  function up(e: PointerEvent) {
    if (activePointer !== e.pointerId) return;
    activePointer = undefined;
    canvas.style.cursor = "grab";
    if (dragged) return;
    const hit = cast(e);
    if (hit) {
      onPick(hit);
      return;
    }
    if (selected) return;
    const point = rays.ray.intersectPlane(ground, new T.Vector3());
    if (point) {
      const dx = point.x - position.x,
        dz = point.z - position.z,
        y = position.yaw;
      const amount = Math.min(1, 2.4 / Math.hypot(dx, dz));
      forward(
        (-dx * Math.sin(y) - dz * Math.cos(y)) * amount,
        (dx * Math.cos(y) - dz * Math.sin(y)) * amount,
      );
    }
  }
  // Native vertical scroll carries the eye into the aisle on the home page.
  // Once someone steers, their own viewpoint takes precedence.
  function scroll() {
    if (manual || selected || !home || motion.matches) return;
    const foyer = canvas.closest(".house-entrance");
    if (!foyer) return;
    const rect = foyer.getBoundingClientRect();
    const run = rect.height - canvas.clientHeight;
    if (run < 1 || rect.top > 0 || rect.bottom < 0) return;
    const pct = clamp(-rect.top / run, 0, 1);
    const amount = pct * pct * (3 - 2 * pct);
    stop = Math.round(amount * 2);
    length = 0;
    position = {
      x: 2.36 * amount,
      z: entry.z - 3.34 * amount,
      yaw: 0.22 * amount + 0.13 * Math.sin(amount * Math.PI),
      pitch: entry.pitch * (1 - amount),
    };
    invalidate();
  }
  const abort = new AbortController();
  const options = { signal: abort.signal };
  canvas.addEventListener("pointerdown", down, options);
  canvas.addEventListener("pointermove", pointer, options);
  canvas.addEventListener("pointerup", up, options);
  canvas.addEventListener(
    "pointercancel",
    () => {
      activePointer = undefined;
    },
    options,
  );
  canvas.addEventListener("webglcontextlost", onFail, options);
  window.addEventListener("scroll", scroll, { passive: true, ...options });
  return {
    show,
    forward,
    step,
    turn,
    reset() {
      manual = false;
      stop = 0;
      returnTo = entry;
      move(entry, 980, true);
    },
    lighting(on: boolean) {
      lit = on;
      invalidate();
    },
    dispose() {
      alive = false;
      window.clearTimeout(partialTimer);
      abort.abort();
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      observer.disconnect();
      room.dispose();
      scene.traverse((node) => {
        if (node instanceof T.InstancedMesh) node.dispose();
        if (node instanceof T.Mesh || node instanceof T.Sprite) {
          node.geometry.dispose();
          node.material.map?.dispose();
          node.material.dispose();
        }
      });
      reflection.dispose();
      renderer.dispose();
    },
  };
}
