"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { ShopIcon } from "./ShopIcons";

// Keep only public record identifiers here. Prices, media and links always
// come from the currently published catalogue on the saved page.
const key = "keo.favourites.v1";
const changed = "keo:favourites";
let memory = "[]";
let persistent = true;
let previous = "";
const empty = new Set<string>();
let cached = empty;

function subscribe(update: () => void) {
  window.addEventListener(changed, update);
  window.addEventListener("storage", update);
  return () => {
    window.removeEventListener(changed, update);
    window.removeEventListener("storage", update);
  };
}
function read() {
  try {
    if (persistent) memory = localStorage.getItem(key) || "[]";
  } catch {
    persistent = false;
  }
  if (previous === memory) return cached;
  previous = memory;
  try {
    const value: unknown = JSON.parse(memory);
    cached = Array.isArray(value) ? new Set(value.filter((item) => typeof item === "string")) : empty;
  } catch {
    cached = empty;
  }
  return cached;
}
function toggle(id: string) {
  const next = new Set(read());
  if (next.has(id)) next.delete(id);
  else next.add(id);
  write(next);
}
export function removeFavourites(items: string[]) {
  const next = new Set(read());
  items.forEach((item) => next.delete(item));
  write(next);
}
function write(next: Set<string>) {
  memory = JSON.stringify([...next]);
  try {
    if (persistent) localStorage.setItem(key, memory);
  } catch {
    persistent = false;
  }
  window.dispatchEvent(new Event(changed));
}
export function useFavourites() {
  return useSyncExternalStore(subscribe, read, () => empty);
}
export function FavouritesLink() {
  const total = useFavourites().size;
  return (
    <Link
      href="/saved"
      prefetch={false}
      className="keo-saved-link"
      aria-label={total ? `${total} saved favourites` : "Saved favourites"}
    >
      <ShopIcon name="heart" size={22} />
      {total > 0 && <span aria-hidden="true">{total}</span>}
    </Link>
  );
}
export function Heart({ item, title }: { item: string; title: string }) {
  const saved = useFavourites().has(item);
  return (
    <button
      type="button"
      className="keo-heart"
      aria-pressed={saved}
      aria-label={saved ? `Remove ${title} from favourites` : `Save ${title} to favourites`}
      onClick={() => toggle(item)}
    >
      <ShopIcon name="heart" filled={saved} />
    </button>
  );
}
