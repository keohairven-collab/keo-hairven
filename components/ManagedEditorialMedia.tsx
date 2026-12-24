"use client";

import { filmPoster } from "@/lib/store-media";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { SiteContentMedia } from "@/lib/site-content";
import { publicMediaLabel } from "@/lib/public-media-label";
import { useMotionPreference } from "./MotionProvider";

export function ManagedEditorialMedia({
  media,
  className = "",
  priority = false,
}: {
  media: SiteContentMedia;
  className?: string;
  priority?: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const wrapRef = useRef<HTMLElement>(null);
  const { reduced } = useMotionPreference();
  const [visible, setVisible] = useState(priority);

  useEffect(() => {
    const node = wrapRef.current;
    if (!node || media.kind !== "video") return;
    if (!("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting && entry.intersectionRatio >= 0.15),
      { threshold: [0, 0.15, 0.5] },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [media.kind]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || media.kind !== "video") return;
    const sync = () => {
      if (!reduced && visible && document.visibilityState === "visible")
        void video.play().catch(() => undefined);
      else video.pause();
    };
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => document.removeEventListener("visibilitychange", sync);
  }, [media.kind, media.src, reduced, visible]);

  const poster =
    media.kind === "image"
      ? media.src
      : filmPoster(media.src, media.poster) || "/assets/campaign/waves-campaign.webp";

  return (
    <figure ref={wrapRef} className={`media-frame ${className}`}>
      <Image
        src={poster}
        alt={/^WhatsApp Video/i.test(media.alt) ? "KEO Hairven hair inspiration" : media.alt}
        fill
        sizes="(max-width: 760px) 100vw, 64vw"
        priority={priority}
        loading={priority ? "eager" : "lazy"}
        className="media-poster"
        style={{ objectPosition: media.focal || "50% 50%" }}
      />
      {media.kind === "video" && !reduced ? (
        <video
          ref={videoRef}
          className="media-video"
          src={media.src}
          muted
          disablePictureInPicture
          onPlaying={(e) => {
            e.currentTarget.dataset.playing = "yes";
          }}
          loop
          playsInline
          preload={priority ? "auto" : "metadata"}
          aria-hidden="true"
          tabIndex={-1}
          style={{ objectPosition: media.focal || "50% 50%" }}
        />
      ) : null}
      {media.caption ? <figcaption>{publicMediaLabel(media.caption)}</figcaption> : null}
    </figure>
  );
}
