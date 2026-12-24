"use client";

import { filmPoster } from "@/lib/store-media";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useMotionPreference } from "@/components/MotionProvider";
import type { CollectionMedia } from "@/lib/collections";

/** Keep the lead still visible until each new frame is ready. */
export function CollectionMediaStage({
  media,
  eager = false,
  className = "",
  interval = 4300,
  sizes = "(max-width: 640px) 50vw, 30vw",
}: {
  media: readonly CollectionMedia[];
  className?: string;
  eager?: boolean;
  interval?: number;
  sizes?: string;
}) {
  const [index, setIndex] = useState(0);
  const [loaded, setLoaded] = useState("");
  const [visible, setVisible] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const { reduced } = useMotionPreference();

  useEffect(() => {
    const node = container.current;
    if (!node) return;
    if (!("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      threshold: 0.08,
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reduced || !visible || media.length < 2) return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setLoaded("");
      setIndex((current) => (current + 1) % media.length);
    }, interval);
    return () => window.clearInterval(timer);
  }, [interval, media.length, reduced, visible]);

  const current = media[index % Math.max(1, media.length)];
  const first = media[0];
  const src = first && (first.kind === "image" ? first.src : filmPoster(first.src, first.poster));
  const position = (focus?: string) => (focus === "50% 50%" ? "50% 24%" : focus);
  return (
    <div ref={container} className={`collection-media-stage ${className}`}>
      {src && (
        <Image
          src={src}
          fill
          loading={eager ? "eager" : "lazy"}
          sizes={sizes}
          alt=""
          style={{ objectFit: "cover", objectPosition: position(first.focal) }}
        />
      )}
      {current &&
        visible &&
        !reduced &&
        (current.kind === "video" ? (
          <video
            key={current.src}
            src={current.src}
            muted
            loop
            playsInline
            autoPlay
            preload="metadata"
            aria-hidden="true"
            onPlaying={() => setLoaded(current.src)}
            className="collection-overlay"
            style={{ opacity: loaded === current.src ? 1 : 0, objectPosition: position(current.focal) }}
          />
        ) : (
          index > 0 && (
            <Image
              key={current.src}
              src={current.src}
              fill
              sizes={sizes}
              alt=""
              className="collection-overlay"
              onLoad={() => setLoaded(current.src)}
              style={{
                opacity: loaded === current.src ? 1 : 0,
                objectFit: "cover",
                objectPosition: position(current.focal),
              }}
            />
          )
        ))}
      {!current && <div className="collection-media-placeholder">Product photos coming soon</div>}
    </div>
  );
}
