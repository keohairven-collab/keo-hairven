"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { SiteContentMedia } from "@/lib/site-content";
import { ManagedEditorialMedia } from "./ManagedEditorialMedia";
import { ShopIcon } from "./ShopIcons";

export type Film = { label: string; href: string; media: SiteContentMedia };

export function Campaign({
  films,
  heading,
  description,
}: {
  films: Film[];
  heading: string;
  description: string;
}) {
  const [slide, setSlide] = useState(0);
  const firstX = useRef<number | null>(null);
  const change = (by: number) => setSlide((i) => (i + by + films.length) % films.length);
  const active = films[slide] || films[0];
  const lines = heading.split("\n").filter(Boolean);
  return (
    <section
      className="keo-cinema"
      aria-labelledby="hero-heading"
      onTouchStart={(e) => {
        firstX.current = e.touches.length === 1 ? e.touches[0].clientX : null;
      }}
      onTouchEnd={(e) => {
        if (firstX.current === null) return;
        const delta = e.changedTouches[0].clientX - firstX.current;
        if (Math.abs(delta) > 65) change(delta < 0 ? 1 : -1);
        firstX.current = null;
      }}
    >
      <div className="film-window" key={active.media.src}>
        <ManagedEditorialMedia media={active.media} className="film-shot" priority />
      </div>
      <div className="film-haze" aria-hidden="true" />
      <svg
        className="film-thread"
        aria-hidden="true"
        viewBox="0 0 920 440"
        fill="none"
        stroke="currentColor"
        strokeWidth=".55"
      >
        {Array.from({ length: 21 }, (_, n) => (
          <path key={n} d={`M-10 ${80 + n * 7}C285 ${582 - n * 14} 530 ${165 + n * 13} 940 ${418 + n * 7}`} />
        ))}
      </svg>
      <div className="film-copy">
        <div className="keo-kicker">
          Wigs <i /> Extensions <i /> Bundles
        </div>
        <h1 id="hero-heading">
          {lines.map((line, i) => (
            <span key={i}>
              <span>{i === lines.length - 1 ? <em>{line}</em> : line}</span>{" "}
            </span>
          ))}
        </h1>
        <p>{description}</p>
        <div className="film-actions">
          <Link href="/products" prefetch={false} className="button button-light">
            Shop all hair <ShopIcon name="arrow" />
          </Link>
          <Link href="/boutique" prefetch={false} className="film-tour">
            <ShopIcon name="room" /> Enter 3D boutique
          </Link>
        </div>
      </div>
      <div className="film-rail">
        {films.length > 1 && (
          <div className="shot-steps" role="group" aria-label="Campaign and gallery photographs">
            <button type="button" aria-label="Previous look" onClick={() => change(-1)}>
              <ShopIcon name="arrow" />
            </button>
            <span aria-hidden="true">{String(slide + 1).padStart(2, "0")}</span>
            <div className="shot-line" aria-hidden="true">
              <i style={{ width: `${(100 * (slide + 1)) / films.length}%` }} />
            </div>
            <span aria-hidden="true">{String(films.length).padStart(2, "0")}</span>
            <button type="button" aria-label="Next look" onClick={() => change(1)}>
              <ShopIcon name="arrow" />
            </button>
          </div>
        )}
        <Link className="shot-link" href={active.href} prefetch={false} aria-live="polite">
          {active.label} <ShopIcon name="diagonal" size={15} />
        </Link>
      </div>
    </section>
  );
}
