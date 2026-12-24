"use client";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import type { Bay, Exhibit } from "@/lib/house";
import { Heart } from "../Favourites";
import { ShopIcon } from "../ShopIcons";
import { ModalDialog } from "../ModalDialog";
import { printUrl, resolve, wrap, type Selection } from "./plan";
import type { tour } from "./walkthrough";

type Props = { bays: Bay[]; page: "home" | "boutique" | "gallery"; piece?: string; category?: string };
function print(item: Exhibit) {
  return printUrl(item.src);
}
function Thumbnail({ item }: { item: Exhibit }) {
  return item.src ? (
    <img
      src={print(item)}
      crossOrigin="anonymous"
      style={
        item.preview
          ? {
              backgroundImage: "url(" + item.preview + ")",
              backgroundPosition: "center",
              backgroundSize: "cover",
            }
          : undefined
      }
      alt=""
      onError={(e) => {
        const img = e.currentTarget;
        if (item.preview && img.src !== item.preview) img.src = item.preview;
        else if (!item.preview && img.src !== item.src && item.src.startsWith("https:")) img.src = item.src;
      }}
    />
  ) : (
    <span>KEO</span>
  );
}
function Sun({ lit }: { lit: boolean }) {
  return (
    <svg
      aria-hidden
      width="20"
      height="20"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      fill="none"
    >
      {lit ? (
        <path d="M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z" />
      ) : (
        <>
          <circle cx="12" cy="12" r="4.5" />
          <path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2.4 2.4M17.6 17.6 20 20M4 20l2.4-2.4M17.6 6.4 20 4" />
        </>
      )}
    </svg>
  );
}
export function House(props: Props) {
  if (!props.bays.length)
    return (
      <section className="house-empty">
        <h1>{props.page === "gallery" ? "The gallery" : "The boutique"}</h1>
        <p>Our next display is in preparation.</p>
        <Link href="/products">Visit the shop ↗</Link>
      </section>
    );
  return <Room {...props} />;
}

function Room({ bays, page, piece, category }: Props) {
  const museum = page === "gallery";
  const [choice, select] = useState(() => resolve(bays, piece, category));
  const [state, setState] = useState<"opening" | "ready" | "flat">("opening");
  const [lit, setLit] = useState(false);
  const [map, setMap] = useState(false);
  const [moved, setMoved] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useRef<ReturnType<typeof tour> | null>(null);
  const choiceRef = useRef(choice);
  const swipe = useRef<number | null>(null);
  const litRef = useRef(lit);

  const current = choice ? bays[choice.bay] : null;
  const item = choice ? current?.items[choice.item] : null;
  const count = museum ? bays.length : current?.items.length || 0;
  const active = choice ? (museum ? choice.bay : choice.item) : 0;
  const open = state === "ready";
  const view = page === "home" ? "The boutique" : museum ? "The gallery" : "The boutique";
  const indexLabel = museum ? "Artworks" : "Collections";
  const all = museum ? "#gallery-index" : current?.href || "/products";
  const moveTo = (index: number) => {
    select({ bay: index, item: 0 });
    setMap(false);
  };
  const next = (by: number) => {
    if (!choice) {
      moveTo(by > 0 ? 0 : bays.length - 1);
      return;
    }
    const index = wrap(active + by, count);
    select(museum ? { bay: index, item: 0 } : { bay: choice.bay, item: index });
  };
  useEffect(() => {
    choiceRef.current = choice;
    world.current?.show(choice);
  }, [choice]);
  useEffect(() => {
    litRef.current = lit;
    world.current?.lighting(lit);
  }, [lit]);
  useEffect(() => {
    let active = true;
    let failed = false;
    const onFail = () => {
      failed = true;
      if (active) setState("flat");
    };
    const later = window.setTimeout(() => {
      if (active) setState((s) => (s === "opening" ? "flat" : s));
    }, 14000);
    import("./walkthrough")
      .then(({ tour }) => {
        if (!active || !canvas.current) return;
        world.current = tour({
          canvas: canvas.current,
          bays,
          museum,
          home: page === "home",
          onPick: select,
          onFail,
          ready: () => {
            if (active && !failed) {
              setState("ready");
              window.clearTimeout(later);
            }
          },
        });
        world.current.show(choiceRef.current);
        world.current.lighting(litRef.current);
      })
      .catch(onFail);
    return () => {
      active = false;
      window.clearTimeout(later);
      world.current?.dispose();
      world.current = null;
    };
  }, [bays, museum, page]);
  useEffect(() => {
    if (page === "gallery" && !piece && /[?&](category|q)=/.test(location.search))
      document.getElementById("gallery-index")?.scrollIntoView();
  }, [page, piece]);
  const step = (n: number) => {
    world.current?.step(n);
    setMoved(true);
  };
  const reset = () => {
    world.current?.reset();
    setMoved(false);
  };
  const back = () => {
    setMoved(true);
    select(null);
    canvas.current?.focus({ preventScroll: true });
  };
  function keys(e: KeyboardEvent) {
    if (e.key === "Escape" && choice) {
      back();
      return;
    }
    if (e.target !== canvas.current) return;
    const key = e.key.toLowerCase();
    if (choice) {
      if (key === "arrowleft" || key === "arrowright") {
        e.preventDefault();
        next(key === "arrowleft" ? -1 : 1);
      }
      return;
    }
    switch (key) {
      case "arrowup":
      case "w":
        world.current?.forward(1);
        setMoved(true);
        break;
      case "arrowdown":
      case "s":
        world.current?.forward(-1);
        setMoved(true);
        break;
      case "arrowleft":
      case "arrowright":
        world.current?.turn(key === "arrowleft" ? 0.45 : -0.45);
        setMoved(true);
        break;
      case "a":
      case "d":
        world.current?.forward(0, key === "a" ? -0.92 : 0.92);
        setMoved(true);
        break;
      case "home":
        reset();
        break;
      case "enter":
        setMap(true);
        break;
      default:
        return;
    }
    e.preventDefault();
  }
  return (
    <section
      className={"house " + (museum ? "museum" : "salon") + (choice ? " inspecting" : "")}
      data-render={state}
      onKeyDown={keys}
      aria-label={view}
    >
      <canvas
        ref={canvas}
        tabIndex={open ? 0 : -1}
        aria-label="Drag to look around. Tap the floor to walk or a display to inspect. Use the arrow keys to walk and turn, A and D to step sideways, Home to return and Enter to browse."
        onPointerDown={(e) => {
          swipe.current = e.clientX;
        }}
        onPointerMove={(e) => {
          if (e.buttons === 1 && !choice && !moved) setMoved(true);
        }}
        onPointerUp={(e) => {
          if (swipe.current !== null) {
            const dx = e.clientX - swipe.current;
            if (choice && Math.abs(dx) > 48) next(dx < 0 ? 1 : -1);
            if (!choice && Math.abs(dx) > 8) setMoved(true);
          }
          swipe.current = null;
        }}
      />
      {!open && (
        <div className="house-fallback">
          {(choice && item ? [item] : bays.slice(0, 3).map((b) => b.items[0])).map((p, i) => (
            <button
              type="button"
              key={p.id}
              onClick={() => (choice ? setMap(true) : moveTo(i))}
              aria-label={choice ? indexLabel : bays[i].name}
            >
              <Thumbnail item={p} />
            </button>
          ))}
        </div>
      )}
      <div className="house-tools">
        {choice ? (
          <button className="house-pill" onClick={back}>
            <i className="west">
              <ShopIcon name="arrow" size={17} />
            </i>{" "}
            Back to room
          </button>
        ) : (
          <Link className="house-pill" href={all} prefetch={false}>
            <ShopIcon name="grid" size={16} />
            {museum ? "Gallery grid" : "Shop all"}
          </Link>
        )}
        <div>
          {moved && !choice && open && (
            <button className="house-pill" onClick={reset}>
              Entrance
            </button>
          )}
          {open && (
            <button
              className="house-circle"
              aria-label="Daylight"
              title={lit ? "Evening light" : "Daylight"}
              aria-pressed={lit}
              onClick={() => setLit(!lit)}
            >
              <Sun lit={lit} />
            </button>
          )}
          {choice && (
            <button className="house-pill" onClick={() => setMap(true)}>
              {indexLabel}
            </button>
          )}
        </div>
      </div>
      <h1 className={choice ? "house-sr" : "house-title"}>
        <small>{museum ? "KEO Hairven  /  Portraits" : "KEO Hairven  /  Onitsha"}</small>
        The <em>{museum ? "gallery" : "boutique"}.</em>
      </h1>
      {!choice && (
        <>
          <div className="house-controls">
            {open && <p>Drag to look · ↑ to walk · Tap a {museum ? "portrait" : "display"}</p>}
            <div>
              <button
                className="house-circle west"
                aria-label={museum ? "Previous artwork" : "Previous collection"}
                onClick={() => next(-1)}
              >
                <ShopIcon name="arrow" size={18} />
              </button>
              <button className="house-main" onClick={() => setMap(true)}>
                <ShopIcon name="room" size={18} />
                {museum ? "View artworks" : "Browse shelves"}
              </button>
              <button
                className="house-circle"
                aria-label={museum ? "Next artwork" : "Next collection"}
                onClick={() => next(1)}
              >
                <ShopIcon name="arrow" size={18} />
              </button>
            </div>
          </div>
          {open && (
            <div className="house-steps">
              <button
                className="house-circle north"
                aria-label="Walk forward"
                title="Walk forward"
                onClick={() => step(1.22)}
              >
                <ShopIcon name="arrow" size={18} />
              </button>
              <button
                className="house-circle south"
                aria-label="Step back"
                title="Step back"
                onClick={() => step(-1.22)}
              >
                <ShopIcon name="arrow" size={18} />
              </button>
            </div>
          )}
        </>
      )}
      {choice && item && current && (
        <div className="house-tray">
          <div className="tray-line">
            <Link className="tray-photo" href={item.href} aria-label={"View " + item.title}>
              <Thumbnail key={item.id} item={item} />
            </Link>
            <div className="tray-description" aria-live="polite">
              <small>
                {museum ? "Portrait" : current.name} · {active + 1} / {count}
              </small>
              <Link href={item.href}>{item.title}</Link>
              <strong>{item.caption}</strong>
            </div>
            <Heart item={(museum ? "look:" : "product:") + item.id} title={item.title} />
          </div>
          <div className="tray-actions">
            {count > 1 && (
              <>
                <button aria-label="Previous piece" className="west" onClick={() => next(-1)}>
                  <ShopIcon name="arrow" size={18} />
                </button>
                <button aria-label="Next piece" onClick={() => next(1)}>
                  <ShopIcon name="arrow" size={18} />
                </button>
              </>
            )}
            <Link className="tray-all" href={all} prefetch={false}>
              {museum ? "Grid" : "View all"}
            </Link>
            <Link className="house-main" href={item.href}>
              {museum ? "View look" : "View piece"}
              <ShopIcon name="diagonal" size={16} />
            </Link>
          </div>
        </div>
      )}
      <ModalDialog open={map} onClose={() => setMap(false)} label={indexLabel} className="house-index">
        <div>
          <h2>{indexLabel}</h2>
          <button onClick={() => setMap(false)} aria-label="Close directory">
            <ShopIcon name="close" />
          </button>
        </div>
        <nav aria-label={indexLabel}>
          {map &&
            bays.map((bay, n) => (
              <button key={bay.id} onClick={() => moveTo(n)} aria-current={n === choice?.bay}>
                <span>{String(n + 1).padStart(2, "0")}</span>
                <Thumbnail item={bay.items[0]} />
                <b>
                  {bay.name}
                  <small>
                    {museum
                      ? bay.items[0].caption
                      : bay.items.length + " " + (bay.items.length === 1 ? "piece" : "pieces")}
                  </small>
                </b>
                <ShopIcon name="arrow" size={19} />
              </button>
            ))}
        </nav>
      </ModalDialog>
    </section>
  );
}
