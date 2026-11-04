"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useMotionPreference } from "@/components/MotionProvider";
import type { CollectionMedia } from "@/lib/collections";

/** Only one frame is mounted at a time, even for categories with many photos. */
export function CollectionMediaStage({ media, className = "", interval = 4300, sizes = "(max-width: 640px) 50vw, 30vw" }: {
  media: readonly CollectionMedia[];
  className?: string;
  interval?: number;
  sizes?: string;
}) {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const { reduced } = useMotionPreference();

  useEffect(() => {
    const node = container.current;
    if (!node) return;
    if (!("IntersectionObserver" in window)) { setVisible(true); return; }
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: .08 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reduced || !visible || media.length < 2) return;
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % media.length), interval);
    return () => window.clearInterval(timer);
  }, [interval, media.length, reduced, visible]);

  const current = media[index % Math.max(1, media.length)];
  return <div ref={container} className={`collection-media-stage ${className}`}>
    {current ? current.kind === "video" ? (
      <video key={`${current.src}-${index}`} src={current.src} poster={current.poster} muted loop playsInline autoPlay={visible && !reduced} preload="metadata" aria-hidden="true" className="collection-media-frame" style={{ objectPosition: current.focal || "50% 50%" }} />
    ) : (
      <Image key={`${current.src}-${index}`} src={current.src} fill sizes={sizes} alt="" aria-hidden="true" className="collection-media-frame" style={{ objectFit: "cover", objectPosition: current.focal || "50% 50%" }} />
    ) : <div className="collection-media-placeholder">Product photos coming soon</div>}
    {media.length > 1 && <span className="collection-media-counter" aria-hidden="true">{String(index + 1).padStart(2, "0")} / {String(media.length).padStart(2, "0")}</span>}
  </div>;
}
