"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { ChatProductCardData } from "@/lib/chat-presentation";
export type { ChatProductCardData } from "@/lib/chat-presentation";

export function ChatProductCard({ card, onNavigate, index = 1 }: {
  card: ChatProductCardData;
  onNavigate: () => void;
  index?: number;
}) {
  const [failed, setFailed] = useState(false);
  return <Link href={card.href} className="muse-product-card" onClick={onNavigate} aria-label={`${card.title}, ${card.priceLabel}, view product details`}>
    {card.image && !failed ? <div className="muse-product-image"><Image src={card.image.src} alt={card.image.alt} fill sizes="80px" onError={() => setFailed(true)} style={{ objectFit: "cover" }} /></div>
      : <span className="muse-product-fallback" aria-hidden="true">{String(index).padStart(2, "0")}</span>}
    <div><small className="muse-product-index">PRODUCT {String(index).padStart(2, "0")}</small><strong>{card.title}</strong><span>{card.priceLabel}</span><small>Explore product ↗</small></div>
  </Link>;
}
