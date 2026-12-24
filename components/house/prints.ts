import * as T from "three";
import type { Bay, Exhibit } from "@/lib/house";
import { printUrl, wrap } from "./plan";

// Silhouette stencils drawn to the proportions of these specific front views.
// A change of asset automatically retires the stencil. The source files and
// detail views are untouched. No inference or reconstruction of unseen angles.
const masks = [
  {
    file: "aculdkzgbqfaid2znziu.jpg",
    width: 480,
    height: 697,
    top: 78,
    bottom: 660,
    outline:
      "M3 449 Q5 429 45 400 L77 346 105 306 151 208 C176 161 191 83 268 85 C357 78 370 127 393 219 L411 316 430 382 446 408 468 506 456 551 440 584 398 606 366 618 353 648 340 634 333 624 C286 629 282 613 234 622 Q167 636 93 600 L38 586 14 551Z",
  },
  {
    file: "zlirsvrbq95kzmkdthuo.jpg",
    width: 480,
    height: 650,
    top: 26,
    bottom: 650,
    outline:
      "M9 465 L38 347 59 302 91 238 112 153 C138 48 197 36 229 36 Q315 32 352 135 L370 174 373 201 389 238 407 293 427 353 461 374 447 400 465 462 454 479 447 528 459 570 447 589 427 590 411 578 407 557 389 576 349 588 341 598 318 600 309 590 Q240 583 211 604 L130 606 116 643 81 648 72 627 65 577 43 584 25 559Z",
  },
  {
    file: "ltfyidejgzhm4hsxb5hv.png",
    width: 480,
    height: 808,
    top: 5,
    bottom: 808,
    outline:
      "M66 421 Q57 320 123 308 C153 187 128 106 184 43 Q214 8 268 10 C380 13 354 187 411 324 Q476 356 451 462 L435 466 Q440 753 375 789 L291 802 277 530 176 530 189 792 Q73 786 81 456 L70 450Z",
  },
];
export function island(bays: Bay[]) {
  const used = new Set<string>();
  return masks.map((mask, i) => {
    let bay = bays.findIndex((b) => b.items.some((p) => p.src.endsWith("/" + mask.file)));
    if (bay < 0) bay = wrap(i, bays.length);
    const index = bays[bay].items.findIndex((p) => p.src.endsWith("/" + mask.file));
    const item = index < 0 ? bays[bay].items.findIndex((p) => !used.has(p.id)) : index;
    if (item < 0) return null;
    used.add(bays[bay].items[item].id);
    return { bay, item, mask: index < 0 ? undefined : mask };
  });
}

export function printCanvas(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const mat = new T.MeshBasicMaterial({ map, side: T.DoubleSide, alphaTest: 0.4 });
  return { ctx, map, mat };
}
export function label(text: string, aspect: number, ink: string, serif = false) {
  const w = aspect < 3 ? 512 : 1024,
    h = Math.ceil(w / aspect);
  const { ctx, mat } = printCanvas(w, h);
  ctx.fillStyle = ink;
  ctx.font =
    (serif ? "normal " : "500 ") +
    Math.round(h * 0.77) +
    "px " +
    (serif ? "Georgia,serif" : "Arial,sans-serif");
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  ctx.fillText(text, w / 2, h * 0.52, w * 0.97);
  return mat;
}
export function photoPanel(aspect: number, notify: () => void, mask?: (typeof masks)[number], high = false) {
  const width = high ? 512 : 320;
  const height = Math.round(width / aspect);
  const { ctx, map, mat } = printCanvas(width, height);
  let painted: string | undefined;
  let current: string | undefined,
    stopped = false;
  function paint(item: Exhibit) {
    if (current === item.id) return;
    const key = (current = item.id);
    painted = undefined;
    ctx.clearRect(0, 0, width, height);
    if (!mask) {
      ctx.fillStyle = "#42281b";
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = "#e0bd8c";
      ctx.font = "56px Georgia";
      ctx.textAlign = "center";
      ctx.fillText("KEO", width / 2, height / 2);
    }
    map.needsUpdate = true;
    if (!item.src) return;
    let detailed = false;
    const apply = (img: HTMLImageElement, detail: boolean) => {
      if (stopped || current !== key || detailed) return;
      painted = key;
      detailed = detail;
      ctx.clearRect(0, 0, width, height);
      ctx.save();
      if (mask) {
        ctx.scale(width / mask.width, height / (mask.bottom - mask.top));
        ctx.translate(0, -mask.top);
        ctx.clip(new Path2D(mask.outline));
        ctx.drawImage(img, 0, 0, mask.width, mask.height);
      } else {
        const factor = Math.max(width / img.width, height / img.height);
        const [fx, fy] = (item.focal || "50% 50%").split(" ").map((s) => parseFloat(s) / 100);
        ctx.drawImage(
          img,
          (width - img.width * factor) * (Number.isFinite(fx) ? fx : 0.5),
          (height - img.height * factor) * (Number.isFinite(fy) ? fy : 0.5),
          img.width * factor,
          img.height * factor,
        );
      }
      ctx.restore();
      map.needsUpdate = true;
      notify();
    };
    if (item.preview) {
      const small = new Image();
      small.onload = () => apply(small, false);
      small.src = item.preview;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.fetchPriority = high ? "high" : "auto";
    img.onload = () => apply(img, true);
    img.onerror = () => {
      if (stopped || current !== key) return;
      img.onerror = null;
      if (item.src.startsWith("https://res.cloudinary.com/"))
        img.src = item.src.replace("/image/upload/", "/image/upload/c_limit,w_480,q_auto,f_webp/");
    };
    img.src = printUrl(item.src);
  }
  return {
    mat,
    paint,
    drawn: () => painted,
    stop() {
      stopped = true;
    },
  };
}

// Form a shallow, convex photographic relief with a separate bronze backing.
// Sample the stencil on scan lines so each portrait has its own contour. The
// print keeps its original UV layout and can only be seen from the front.
export function relief(mask: (typeof masks)[number]) {
  const ctx = document.createElement("canvas").getContext("2d")!;
  const shape = new Path2D(mask.outline);
  const rows = 104,
    columns = 28;
  const front = new T.PlaneGeometry(1, 1, columns, rows);
  const rear = front.clone();
  for (let r = 0; r <= rows; r++) {
    const v = r / rows,
      y = mask.top + v * (mask.bottom - mask.top);
    let left = 0,
      right = mask.width;
    while (left < right && !ctx.isPointInPath(shape, left, y)) left += 3;
    while (right > left && !ctx.isPointInPath(shape, right, y)) right -= 3;
    if (left >= right) {
      left = mask.width * 0.5;
      right = left;
    }
    for (let j = 0; j <= columns; j++) {
      const u = j / columns,
        xf = (left + u * (right - left)) / mask.width;
      const depth = (Math.sqrt(1 - (u * 2 - 1) ** 2) * (right - left)) / mask.width;
      const i = r * (columns + 1) + j;
      front.attributes.position.setXYZ(i, xf - 0.5, 0.5 - v, 0.148 * depth);
      rear.attributes.position.setXYZ(i, xf - 0.5, 0.5 - v, -0.24 * depth);
      front.attributes.uv.setXY(i, xf, 1 - v);
    }
  }
  // Reverse winding so only the bronze side faces a customer in the rear aisle.
  const order = rear.index!;
  for (let i = 0; i < order.count; i += 3) {
    const a = order.getX(i);
    order.setX(i, order.getX(i + 1));
    order.setX(i + 1, a);
  }
  front.computeVertexNormals();
  rear.computeVertexNormals();
  front.computeBoundingSphere();
  rear.computeBoundingSphere();
  return { front, rear };
}
