"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ModalDialog } from "@/components/ModalDialog";
import { ChatRichText } from "@/components/ChatRichText";
import { ChatProductCard, type ChatProductCardData } from "@/components/ChatProductCard";
import { DEFAULT_AI_WELCOME } from "@/lib/ai-settings";
import { useMotionPreference } from "@/components/MotionProvider";
import { usePublicBusiness } from "@/components/PublicBusinessProvider";
import { generalEnquiryFor } from "@/lib/site";
import type { MuseReply } from "@/lib/muse-core";

type Message = { id: number; role: "user" | "assistant"; text: string; reply?: MuseReply & { cards?: ChatProductCardData[] } };
const ideas = [
  { number: "01", title: "Find my signature", detail: "Texture, length & finish", prompt: "Help me choose a texture and length for my next look." },
  { number: "02", title: "Explore the collection", detail: "Published hair & prices", prompt: "What hair products can I browse?" },
  { number: "03", title: "Find a little inspiration", detail: "Looks worth saving", prompt: "Where can I explore the lookbook and find styling inspiration?" },
  { number: "04", title: "Delivery & ordering", detail: "Before you commit", prompt: "How do I order, and how does delivery work?" },
] as const;

function sessionId() {
  try {
    const stored = sessionStorage.getItem("keo-muse-session");
    if (stored) return stored;
    const id = crypto.randomUUID();
    sessionStorage.setItem("keo-muse-session", id);
    return id;
  } catch {
    return "session-unavailable";
  }
}

export function KeoMuse() {
  const pathname = usePathname();
  const business = usePublicBusiness();
  const { reduced } = useMotionPreference();
  const enquiryUrl = generalEnquiryFor(business.whatsappDigits, business.name);
  const whatsappReady = enquiryUrl.startsWith("https://wa.me/");
  const [open, setOpen] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [configLoaded, setConfigLoaded] = useState(false);
  const [welcome, setWelcome] = useState(DEFAULT_AI_WELCOME);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [waiting, setWaiting] = useState(false);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState("");
  const sequence = useRef(0);
  const requestRef = useRef<AbortController | null>(null);
  const pendingRef = useRef("");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const publicRoute = !pathname.startsWith("/admin");

  useEffect(() => {
    if (!publicRoute) return;
    const controller = new AbortController();
    fetch("/api/chat/config", { cache: "no-store", signal: controller.signal })
      .then((r) => r.ok ? r.json() : null)
      .then((config) => {
        if (!config || controller.signal.aborted) return;
        setEnabled(config.enabled !== false);
        if (typeof config.welcomeMessage === "string" && config.welcomeMessage.trim()) setWelcome(config.welcomeMessage);
      })
      .catch(() => {})
      .finally(() => { if (!controller.signal.aborted) setConfigLoaded(true); });
    return () => controller.abort();
  }, [publicRoute]);

  useEffect(() => {
    if (!publicRoute || !enabled || !configLoaded) {
      setOpen(false);
      return;
    }
    const listener = (event: Event) => {
      event.preventDefault();
      setOpen(true);
      const prompt = (event as CustomEvent<string>).detail;
      if (prompt) setInput(prompt.slice(0, 1000));
    };
    window.addEventListener("keo-muse-open", listener);
    return () => window.removeEventListener("keo-muse-open", listener);
  }, [enabled, configLoaded, publicRoute]);

  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => () => requestRef.current?.abort(), []);
  useEffect(() => {
    if (!open) return;
    const log = logRef.current;
    if (!log) return;
    if (!messages.length && !waiting && !error) log.scrollTo({ top: 0, behavior: "instant" });
    else log.scrollTo({ top: log.scrollHeight, behavior: reduced ? "instant" : "smooth" });
  }, [messages, waiting, error, open, reduced]);

  function stop() {
    requestRef.current?.abort();
    requestRef.current = null;
    setWaiting(false);
  }

  function clear() {
    stop();
    pendingRef.current = "";
    setMessages([]);
    setInput("");
    setError("");
    setRetry("");
    inputRef.current?.focus();
  }

  async function send(raw: string, retrying = false) {
    const message = raw.trim();
    if (!message || message.length > 1000 || waiting || requestRef.current) return;
    const controller = new AbortController();
    requestRef.current = controller;
    pendingRef.current = message;
    let timedOut = false;
    const timeout = setTimeout(() => { timedOut = true; controller.abort(); }, 28_000);
    const history = messages
      .filter((m, i) => !(retrying && i === messages.length - 1 && m.role === "user"))
      .slice(-8)
      .map((m) => ({ role: m.role, text: m.text.slice(0, 2000) }));
    if (!retrying) setMessages((current) => [...current, { id: ++sequence.current, role: "user", text: message }]);
    setInput("");
    setWaiting(true);
    setError("");
    setRetry("");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-keo-session": sessionId() },
        body: JSON.stringify({ message, history }),
        signal: controller.signal,
      });
      const data = await response.json();
      if (!response.ok || typeof data.text !== "string") throw new Error("unavailable");
      if (requestRef.current !== controller) return;
      setMessages((current) => [...current, { id: ++sequence.current, role: "assistant", text: data.text, reply: data }]);
    } catch {
      if (requestRef.current !== controller) return;
      setError(timedOut ? "That reply took longer than expected. Try again, or speak with the KEO team." : "We couldn't get a reply. Your question is still here — retry it or contact the team.");
      setRetry(message);
    } finally {
      clearTimeout(timeout);
      if (requestRef.current === controller) {
        requestRef.current = null;
        pendingRef.current = "";
        setWaiting(false);
      }
    }
  }

  const submit = (event: FormEvent) => { event.preventDefault(); void send(input); };
  if (!publicRoute || !enabled || !configLoaded) return null;

  return <>
    <button type="button" className="muse-launcher" onClick={() => setOpen(true)} aria-label="Open KEO Muse, your AI hair guide" aria-haspopup="dialog" aria-expanded={open}>
      <span className="muse-spark" aria-hidden="true">✦</span>
      <span><b>KEO Muse</b><small>Your hair guide</small></span>
      <span className="muse-launcher-arrow" aria-hidden="true">↗</span>
    </button>
    <ModalDialog open={open} onClose={() => setOpen(false)} label="KEO Muse, AI hair guide" className="muse-dialog">
      <header className="muse-header">
        <div className="muse-avatar" aria-hidden="true">m.</div>
        <div><strong>KEO Muse</strong><span>YOUR PERSONAL HAIR GUIDE</span></div>
        <button type="button" className="muse-icon-button" aria-label="Close KEO Muse" data-autofocus onClick={() => setOpen(false)}>×</button>
      </header>
      <div className="muse-conversation" ref={logRef} aria-busy={waiting}>
        {!messages.length ? (
          <div className="muse-welcome">
            <span className="eyebrow">A LITTLE INSPIRATION, JUST FOR YOU</span>
            <h2>Your next look<br />starts with <em>a hello.</em></h2>
            <p>{welcome}</p>
            <div className="muse-ideas" aria-label="Start with a question">
              {ideas.map((idea) => <button key={idea.title} type="button" disabled={waiting} onClick={() => void send(idea.prompt)}>
                <span className="muse-idea-number" aria-hidden="true">{idea.number}</span>
                <span className="muse-idea-content"><b>{idea.title}</b><small>{idea.detail}</small></span>
                <span className="muse-idea-arrow" aria-hidden="true">↗</span>
              </button>)}
            </div>
            <p className="muse-welcome-aside">A considered answer. A look that feels like you.</p>
          </div>
        ) : (
          <div className="muse-log" role="log" aria-label="Conversation with KEO Muse" aria-live="polite" aria-relevant="additions">
            {messages.map((message) => {
              const cards = message.reply?.cards || [];
              const repeatedNames = new Set(cards.map((card) => card.title.toLowerCase().trim())).size < cards.length;
              return <div key={message.id} className={`muse-message is-${message.role}`}>
                <span className="muse-message-label">{message.role === "user" ? "YOU" : message.reply?.mode === "ai" ? "KEO MUSE · AI ANSWER" : "KEO MUSE · SAVED GUIDANCE"}</span>
                <div className="muse-message-text"><ChatRichText text={message.text} allowedUrls={message.reply?.allowedUrls || []} onNavigate={() => setOpen(false)} /></div>
                {cards.length ? <div className="muse-product-list">{cards.map((card, index) => <ChatProductCard key={card.id} index={index + 1} card={card} onNavigate={() => setOpen(false)} />)}
                  {repeatedNames ? <p className="muse-product-note">Some listings share a name. Open each product to compare its exact specifications and price.</p> : null}
                </div> : null}
                {message.reply?.actions?.length ? <div className="muse-actions">{message.reply.actions.map((action) => action.href.startsWith("/") ? (
                  <Link key={action.href} href={action.href} onClick={() => setOpen(false)}>{action.label} <span aria-hidden="true">↗</span></Link>
                ) : (
                  <a key={action.href} href={action.href} target="_blank" rel="noopener noreferrer">{action.label} <span aria-hidden="true">↗</span></a>
                ))}</div> : null}
                {message.reply?.notice ? <small className="muse-notice">{message.reply.notice}</small> : null}
              </div>;
            })}
          </div>
        )}
        {waiting ? <div className="muse-thinking" role="status" aria-label="KEO Muse is preparing a reply"><span /><span /><span /><small>Preparing a considered answer…</small></div> : null}
        {error ? <div className="muse-error" role="alert"><p>{error}</p>{retry ? <button type="button" onClick={() => void send(retry, true)}>Retry question ↗</button> : null}<a href={enquiryUrl} target={whatsappReady ? "_blank" : undefined} rel={whatsappReady ? "noopener noreferrer" : undefined}>Talk to the team ↗</a></div> : null}
        {!waiting && !error && messages.length > 1 ? (
          <div className="muse-followups" aria-label="Continue exploring">
            <span>KEEP EXPLORING</span>
            <button type="button" onClick={() => void send("What hair products can I browse?")}>Products ↗</button>
            <button type="button" onClick={() => void send("How does delivery work?")}>Delivery ↗</button>
          </div>
        ) : null}
      </div>
      <div className="muse-composer">
        <form onSubmit={submit} noValidate>
          <label className="sr-only" htmlFor="muse-question">Your question</label>
          <textarea id="muse-question" ref={inputRef} rows={2} value={input} maxLength={1000} placeholder="A texture, a length, a little advice…" onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); void send(input); }
          }} />
          {waiting ? <button className="muse-send" type="button" aria-label="Stop reply" onClick={() => { const question = pendingRef.current; stop(); setError("Reply stopped. You can retry that question or ask another."); setRetry(question); }}>■</button>
            : <button className="muse-send" type="submit" disabled={!input.trim()} aria-label="Send question">↑</button>}
        </form>
        <div className="muse-composer-meta"><button type="button" onClick={clear} disabled={!messages.length && !error}>New conversation</button><span>{input.length}/1000</span></div>
      </div>
      <footer className="muse-disclosure">
        {whatsappReady ? <a className="muse-human-cta" href={enquiryUrl} target="_blank" rel="noopener noreferrer">Talk to the KEO team <span aria-hidden="true">↗</span></a>
          : <Link className="muse-human-cta" href={enquiryUrl} onClick={() => setOpen(false)}>Contact the KEO team <span aria-hidden="true">↗</span></Link>}
        <p>AI can make mistakes. Confirm orders and product details with the team. Avoid sensitive information. <Link href="/privacy" onClick={() => setOpen(false)}>Privacy</Link></p>
      </footer>
    </ModalDialog>
  </>;
}
