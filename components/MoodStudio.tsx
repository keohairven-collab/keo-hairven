"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CollectionMediaStage } from "@/components/CollectionMediaStage";
import { MuseTrigger } from "@/components/MuseTrigger";
import { useMotionPreference } from "@/components/MotionProvider";
import type { ProductCollection } from "@/lib/collections";

export function MoodStudio({ collections, mode = "auto", seconds = 7 }: { collections: ProductCollection[]; mode?: "auto" | "click"; seconds?: number }) {
  const [selected, setSelected] = useState(0);
  const [inView, setInView] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const lastManualSelection = useRef(0);
  const { reduced } = useMotionPreference();
  useEffect(() => {
    const node = root.current;
    if (!node) return;
    if (!("IntersectionObserver" in window)) { setInView(true); return; }
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: .08 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (reduced || !inView || mode !== "auto" || collections.length < 2) return;
    const timer = window.setInterval(() => {
      if (Date.now() - lastManualSelection.current < seconds * 1000) return;
      setSelected((index) => (index + 1) % collections.length);
    }, seconds * 1000);
    return () => window.clearInterval(timer);
  }, [collections.length, mode, seconds, reduced, inView]);

  if (!collections.length) return null;
  const chosen = collections[selected % collections.length];
  return <div className="mood-studio dynamic-mood-studio" data-reveal ref={root}>
    <div className="mood-visual">
      <CollectionMediaStage key={chosen.id} media={chosen.media} className="mood-image-stack" interval={Math.min(4800, seconds * 750)} sizes="(max-width: 700px) 100vw, 55vw" />
      <span className="mood-visual-label">THE KEO COLLECTIONS</span>
      <span className="mood-word" key={chosen.id} aria-hidden="true">{chosen.title.split(" ")[0]}.</span>
      <span className="mood-visual-note">Images from published products · {chosen.products} {chosen.products === 1 ? "item" : "items"}</span>
    </div>
    <div className="mood-content">
      <div className="eyebrow">WHAT FEELS LIKE YOU?</div>
      <h3>A category.<br />A texture.<br /><em>Your signature.</em></h3>
      <div className="mood-choices" role="group" aria-label="Choose hair collection">
        {collections.map((item, index) => <button type="button" key={item.id} aria-pressed={index === selected} onClick={() => { lastManualSelection.current = Date.now(); setSelected(index); }}><span className="mood-choice-dot" aria-hidden="true" /><span>{item.title}</span><span aria-hidden="true">{index === selected ? "↗" : "+"}</span></button>)}
      </div>
      <div className="mood-description" aria-live={mode === "click" ? "polite" : "off"} aria-atomic="true"><span>PUBLISHED HAIR · {String(selected + 1).padStart(2, "0")}/{String(collections.length).padStart(2, "0")}</span><p key={chosen.id}>{chosen.description}</p></div>
      <Link className="text-link" href={chosen.href}>Shop {chosen.title} <span aria-hidden="true">↗</span></Link>
      <MuseTrigger className="mood-muse-link" prompt={`I'm interested in ${chosen.title}. Can you help me compare available products and lengths?`}>Not sure? Let KEO Muse help <span aria-hidden="true">✦</span></MuseTrigger>
    </div>
  </div>;
}
