'use client';
// Port Bot — the floating chat. Talks to functions/api/chat.js.
//
// Data flow, in one breath: the visitor's message is appended to `messages`, the whole
// conversation is POSTed, and the reply is STREAMED back — we read it chunk by chunk and
// keep growing the last assistant message, so words appear as the model writes them.

import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import styles from './ChatWidget.module.css';

type Role = 'user' | 'assistant';
interface Message { role: Role; content: string }

const STORAGE_KEY = 'portbot:v1';
const MAX_CHARS = 1000; // keep in sync with MAX_USER_CHARS in functions/api/chat.js

const SUGGESTIONS = [
  'What has she built?',
  'Has she built AI agents?',
  'When can she start?',
  'How do I reach her?',
];

// ─── Linkify ───────────────────────────────────────────────────────────────────
// Bot replies are plain text. We turn URLs, emails and /blog paths into real links by
// SPLITTING the string and returning React elements — never by injecting HTML
// (dangerouslySetInnerHTML would let a model reply inject markup into the page).
const LINK_RE = /(https?:\/\/[^\s)]+|[\w.+-]+@[\w-]+\.[\w.]+|\/blog\/[\w-]+)/g;

// The prompt asks for plain text, but free models often answer in markdown anyway.
// We support the one bit they reliably use, **bold**, and still build React elements only.
const BOLD_RE = /\*\*(.+?)\*\*/g;

function renderBotText(text: string): ReactNode[] {
  // Same split trick as linkify below: odd indexes are the captured **bold** contents.
  return text.split(BOLD_RE).map((part, i) =>
    i % 2 === 1 ? <strong key={i}>{linkify(part)}</strong> : <span key={i}>{linkify(part)}</span>
  );
}

function linkify(text: string): ReactNode[] {
  // split() with a capture group keeps the matches: ["text ", "https://…", " more"].
  return text.split(LINK_RE).map((part, i) => {
    if (i % 2 === 0) return part; // even indexes = plain text between matches
    const clean = part.replace(/[.,;:]+$/, ''); // a URL at sentence end shouldn't swallow the period
    const tail = part.slice(clean.length);
    const href = clean.includes('@') && !clean.startsWith('http') ? `mailto:${clean}` : clean;
    const external = href.startsWith('http');
    return (
      <span key={i}>
        <a href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{clean}</a>
        {tail}
      </span>
    );
  });
}

// ─── Component ─────────────────────────────────────────────────────────────────

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);

  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Restore the conversation after navigating home ↔ blog. sessionStorage = this tab only,
  // cleared when the tab closes. Wrapped in try/catch: storage can throw (private mode, blocked cookies).
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) setMessages(JSON.parse(saved));
    } catch { /* start fresh */ }
  }, []);
  useEffect(() => {
    if (busy) return; // don't write on every streamed chunk — once the reply is complete is enough
    try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-20))); } catch { /* ignore */ }
  }, [messages, busy]);

  // Keep the newest message in view.
  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, open]);

  // Focus management — what keyboard and screen-reader users rely on:
  // opening moves focus into the input; closing returns it to the launcher.
  const close = useCallback(() => {
    setOpen(false);
    requestAnimationFrame(() => launcherRef.current?.focus());
  }, []);
  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, close]);

  // Cancel any in-flight request if the component unmounts.
  useEffect(() => () => abortRef.current?.abort(), []);

  async function send(text: string) {
    const question = text.trim().slice(0, MAX_CHARS);
    if (!question || busy) return;

    const history: Message[] = [...messages, { role: 'user', content: question }];
    // Add the visitor's message AND an empty assistant message that the stream will fill.
    setMessages([...history, { role: 'assistant', content: '' }]);
    setInput('');
    setBusy(true);

    // Functional update: always edits the LATEST state, even though many chunks arrive
    // faster than React re-renders. Using `messages` here directly would read a stale copy.
    const setReply = (update: (prev: string) => string) =>
      setMessages(prev => {
        const next = prev.slice();
        const last = next[next.length - 1];
        next[next.length - 1] = { ...last, content: update(last.content) };
        return next;
      });

    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) {
        const msg = await res.text().catch(() => '');
        setReply(() => msg || `Port Bot is unavailable right now (error ${res.status}). Email joshichi.nidhi@gmail.com instead.`);
        return;
      }
      // Reading a stream: getReader() hands out chunks of bytes until done === true.
      // TextDecoder turns bytes into text; {stream: true} handles a character split across two chunks.
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        setReply(prev => prev + chunk);
      }
    } catch (err) {
      if ((err as Error).name === 'AbortError') return;
      setReply(prev => prev || "Couldn't reach Port Bot. Check your connection and try again.");
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    send(input);
  }

  return (
    <>
      <button
        ref={launcherRef}
        type="button"
        className={styles.launcher}
        aria-expanded={open}
        aria-controls="portbot-panel"
        onClick={() => (open ? close() : setOpen(true))}
        data-open={open || undefined}
      >
        <span aria-hidden="true" className={styles.prompt}>&gt;</span>
        {open ? 'close port bot' : 'ask port bot'}
        <span aria-hidden="true" className={styles.caret} />
      </button>

      {open && (
        <section id="portbot-panel" className={styles.panel} role="dialog" aria-label="Chat with Port Bot">
          <header className={styles.header}>
            <div>
              <h2 className={styles.title}>Port Bot</h2>
              <p className={styles.subtitle}>Answers questions about Nidhi&apos;s work, from her notes.</p>
            </div>
            <button type="button" className={styles.close} onClick={close} aria-label="Close chat">
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </button>
          </header>

          {/* data-lenis-prevent: the page uses Lenis smooth-scroll, which grabs every wheel
              event on the page. This attribute tells Lenis "hands off" so the log scrolls natively. */}
          <div
            ref={logRef}
            className={styles.log}
            data-lenis-prevent
            role="log"
            aria-live="polite"
            aria-busy={busy}
          >
            {messages.length === 0 ? (
              <div className={styles.empty}>
                <p>Hi! Ask me about Nidhi&apos;s projects, experience, or when she can start.</p>
                <ul className={styles.suggestions}>
                  {SUGGESTIONS.map(s => (
                    <li key={s}>
                      <button type="button" onClick={() => send(s)}>{s}</button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              messages.map((m, i) => (
                <div key={i} className={m.role === 'user' ? styles.user : styles.bot}>
                  <span className={styles.srOnly}>{m.role === 'user' ? 'You said:' : 'Port Bot:'}</span>
                  {m.content
                    ? m.role === 'assistant' ? renderBotText(m.content) : m.content
                    : <span className={styles.thinking} aria-label="Port Bot is typing" />}
                </div>
              ))
            )}
          </div>

          <form className={styles.composer} onSubmit={onSubmit}>
            <span aria-hidden="true" className={styles.prompt}>&gt;</span>
            <label htmlFor="portbot-input" className={styles.srOnly}>Your question</label>
            <textarea
              id="portbot-input"
              ref={inputRef}
              rows={1}
              value={input}
              maxLength={MAX_CHARS}
              placeholder="Ask about her work…"
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => {
                // Enter sends; Shift+Enter makes a new line (the chat-app convention).
                if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input); }
              }}
            />
            <button type="submit" disabled={busy || !input.trim()}>Send</button>
          </form>
        </section>
      )}
    </>
  );
}
