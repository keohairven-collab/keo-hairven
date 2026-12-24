"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { useMotionPreference } from "./MotionProvider";
import { Heart } from "./Favourites";
import { ShopIcon } from "./ShopIcons";
import { filmPoster, isClip } from "@/lib/store-media";

export type ShelfItem = {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  photo: { src: string; alt: string; focal?: string };
  product?: boolean;
};
const modulo = (n: number, length: number) => ((n % length) + length) % length;
const positions = [-4, -3, -2, -1, 0, 1, 2, 3, 4];
const degrees = 20;

function ShelfPortrait({ photo, eager = false }: Pick<ShelfItem, "photo"> & { eager?: boolean }) {
  const [error, setError] = useState(false);
  const src = isClip(photo.src) ? filmPoster(photo.src) : photo.src;
  return (
    <span className="shop-portrait">
      {src && !error ? (
        <Image
          alt={photo.alt}
          src={src}
          fill
          loading={eager ? "eager" : "lazy"}
          draggable={false}
          sizes="(max-width: 640px) 43vw, 275px"
          onError={() => setError(true)}
          style={{ objectFit: "cover", objectPosition: photo.focal === "50% 50%" ? "50% 14%" : photo.focal }}
        />
      ) : (
        <span className="shelf-missing">View details</span>
      )}
    </span>
  );
}

/** A rotating wall in perspective. Only the visible bays and their immediate
 * neighbours are mounted. The position is continuous across the last item. */
export function BoutiqueShelf({
  items,
  interval = 0,
  start = 0,
  remember = false,
}: {
  items: ShelfItem[];
  interval?: number;
  start?: number;
  remember?: boolean;
}) {
  const [step, setStep] = useState(start);
  // Next may restore cached server props on Back. The URL still holds the
  // last piece, including when it was chosen without fetching another page.
  useEffect(() => {
    if (!remember) return;
    function restore() {
      const piece = new URLSearchParams(window.location.search).get("piece");
      const found = items.findIndex((item) => item.id === piece);
      setStep(found === -1 ? 0 : found);
    }
    restore();
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, [items, remember]);
  const [visible, setVisible] = useState(false);
  const viewport = useRef<HTMLDivElement>(null);
  const gesture = useRef<{ x: number; y: number; width: number; id: number } | null>(null);
  const moved = useRef(false);
  const manual = useRef(false);
  const { reduced } = useMotionPreference();
  const count = items.length;
  const index = modulo(step, count);
  const current = items[index];

  useEffect(() => {
    const bar = viewport.current?.closest("main")?.querySelector<HTMLElement>(".shelf-categories");
    const active = bar?.querySelector<HTMLElement>("[aria-current]");
    if (bar && active)
      bar.scrollLeft += active.getBoundingClientRect().left - (bar.clientWidth - active.offsetWidth) / 2;
  }, [items]);
  useEffect(() => {
    const node = viewport.current;
    if (!node || !interval || reduced || count < 2 || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.intersectionRatio >= 0.3), {
      threshold: [0, 0.3],
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [count, interval, reduced]);

  useEffect(() => {
    if (!interval || count < 2 || !visible || reduced) return;
    const timer = window.setInterval(() => {
      if (
        !document.hidden &&
        !manual.current &&
        !gesture.current &&
        !viewport.current?.contains(document.activeElement)
      ) {
        setStep((n) => n + 1);
      }
    }, interval);
    return () => window.clearInterval(timer);
  }, [interval, visible, reduced, count]);

  function move(amount: number) {
    if (count < 2) return;
    if (viewport.current?.querySelector("a:focus-visible")) {
      requestAnimationFrame(() =>
        viewport.current?.querySelector<HTMLAnchorElement>(".shop-bay>a")?.focus({ preventScroll: true }),
      );
    }
    manual.current = true;
    setStep((n) => n + amount);
    if (remember) {
      const url = new URL(window.location.href);
      url.searchParams.set("piece", items[modulo(step + amount, count)].id);
      window.history.replaceState(null, "", url);
    }
  }
  function press(e: PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || e.button !== 0 || count < 2) return;
    moved.current = false;
    const width = e.currentTarget.querySelector<HTMLElement>(".shop-bay")?.offsetWidth || 320;
    gesture.current = { x: e.clientX, y: e.clientY, width, id: e.pointerId };
  }
  function drag(e: PointerEvent<HTMLDivElement>) {
    const start = gesture.current;
    if (!start || start.id !== e.pointerId) return;
    const dx = e.clientX - start.x;
    if (!moved.current) {
      if (Math.abs(e.clientY - start.y) > Math.abs(dx)) {
        gesture.current = null;
        return;
      }
      if (Math.abs(dx) < 8) return;
      moved.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      e.currentTarget.dataset.dragging = "true";
    }
    if (!reduced)
      e.currentTarget.style.setProperty(
        "--drag",
        Math.max(-1, Math.min(1, dx / start.width)) * degrees + "deg",
      );
  }
  function release(e: PointerEvent<HTMLDivElement>) {
    const start = gesture.current;
    if (!start || start.id !== e.pointerId) return;
    gesture.current = null;
    delete e.currentTarget.dataset.dragging;
    e.currentTarget.style.removeProperty("--drag");
    const dx = e.clientX - start.x;
    if (e.type !== "pointercancel" && moved.current && Math.abs(dx) > Math.min(52, start.width * 0.14))
      move(dx < 0 ? 1 : -1);
  }

  if (!current) return null;
  return (
    <div
      className="boutique-room"
      role="region"
      aria-label={current.product ? "Browse products on the shelf" : "Browse collections on the shelf"}
      onKeyDown={(e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        move(e.key === "ArrowRight" ? 1 : -1);
      }}
    >
      <div
        className="hall-view"
        ref={viewport}
        onPointerDown={press}
        onPointerMove={drag}
        onPointerLeave={(e) => {
          if (!moved.current) gesture.current = null;
        }}
        onPointerUp={release}
        onPointerCancel={release}
        onDragStart={(e) => e.preventDefault()}
        onClickCapture={(e) => {
          if (moved.current && e.detail !== 0) {
            e.preventDefault();
            e.stopPropagation();
            moved.current = false;
          }
        }}
      >
        <div
          className="hall-track"
          style={{
            transform: `translateZ(calc(-1 * var(--radius))) rotateY(calc(${-step * degrees}deg + var(--drag, 0deg)))`,
          }}
        >
          {positions.map((offset) => {
            const number = step + offset;
            const item = items[modulo(number, count)];
            const blank = count < 5 && Math.abs(offset) > Math.floor(count / 2);
            return (
              <div
                className="shop-bay"
                key={number}
                data-distance={Math.abs(offset)}
                style={{ transform: `rotateY(${number * degrees}deg) translateZ(var(--radius))` }}
              >
                {blank ? (
                  <div className="bay-logo" aria-hidden="true">
                    <Image src="/assets/brand/keo-hairven-wordmark.png" alt="" width={180} height={120} />
                  </div>
                ) : offset === 0 ? (
                  <Link
                    href={item.href}
                    prefetch={false}
                    aria-label={`Explore ${item.title}`}
                    draggable={false}
                  >
                    <ShelfPortrait photo={item.photo} eager={remember && Math.abs(offset) < 2} />
                  </Link>
                ) : (
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label={`Bring ${item.title} to centre`}
                    onClick={() => move(offset)}
                  >
                    <ShelfPortrait photo={item.photo} eager={remember && Math.abs(offset) < 2} />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
      <div className="hall-deck">
        <div className="hall-controls">
          {count > 1 && (
            <button
              className="hall-arrow hall-prev"
              type="button"
              aria-label="Previous on shelf"
              onClick={() => move(-1)}
            >
              <ShopIcon name="arrow" />
            </button>
          )}
          <span>
            {String(index + 1).padStart(2, "0")} <i>/</i> {String(count).padStart(2, "0")}
          </span>
          {count > 1 && (
            <button className="hall-arrow" type="button" aria-label="Next on shelf" onClick={() => move(1)}>
              <ShopIcon name="arrow" />
            </button>
          )}
        </div>
        <div className="hall-item" aria-live={interval ? "off" : "polite"} aria-atomic="true">
          <h3 key={current.id}>{current.title}</h3>
          <span>{current.subtitle}</span>
        </div>
        <div className="hall-action">
          {current.product && <Heart item={`product:${current.id}`} title={current.title} />}
          <Link className="button button-light" href={current.href} prefetch={false}>
            {current.product ? "View piece" : "Shop collection"} <ShopIcon name="diagonal" size={17} />
          </Link>
        </div>
      </div>
    </div>
  );
}
