// src/components/AbiAssistant.jsx
// Widget chatbot rule-based untuk website ABI Catering.
// Butuh: React + Tailwind CSS, chatbotData.js (di folder yang sama), AuthContext, dan CateringContext.

import { useEffect, useRef, useState } from "react";
import { GREETING, getReply } from "./chatbotData";
import { useAuth } from "../context/AuthContext";
import { useCatering } from "../context/CateringContext";
import AbiMascot from "./AbiMascot";

const REPLY_DELAY_MS = 450;

export default function AbiAssistant() {
  const { user } = useAuth();
  const { subscriptions } = useCatering();

  const activeSub =
    user?.role === "customer"
      ? subscriptions.find((s) => s.status === "aktif") || subscriptions[0] || null
      : null;

  const initialChips =
    user?.role === "customer"
      ? ["Sisa Jatah", ...GREETING.chips]
      : GREETING.chips;

  const nextId = useRef(1);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const timerRef = useRef(null);

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState([
    { id: 0, from: "bot", text: GREETING.text, chips: initialChips },
  ]);

  // Gulung ke pesan terbaru.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, typing, open]);

  // Fokus ke kolom ketik saat panel dibuka.
  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  // Bersihkan timer saat komponen dilepas.
  useEffect(() => () => clearTimeout(timerRef.current), []);

  function resetChat() {
    clearTimeout(timerRef.current);
    setTyping(false);
    nextId.current = 1;
    setMessages([{ id: 0, from: "bot", text: GREETING.text, chips: initialChips }]);
  }

  function send(raw) {
    const text = raw.trim();
    if (!text || typing) return;

    setMessages((prev) => [...prev, { id: nextId.current++, from: "user", text }]);
    setInput("");
    setTyping(true);

    timerRef.current = setTimeout(() => {
      const reply = getReply(text, { user, subscription: activeSub });
      setMessages((prev) => [...prev, { id: nextId.current++, from: "bot", ...reply }]);
      setTyping(false);
    }, REPLY_DELAY_MS);
  }

  function handleSubmit(e) {
    e.preventDefault();
    send(input);
  }

  function handleKeyDown(e) {
    if (e.key === "Escape") setOpen(false);
  }

  const lastBotId = [...messages].reverse().find((m) => m.from === "bot")?.id;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3 font-sans">
      {open && (
        <section
          role="dialog"
          aria-label="ABI Assistant"
          onKeyDown={handleKeyDown}
          className="flex h-[32rem] max-h-[calc(100vh-6rem)] w-[22rem] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-stone-200 bg-[#fffbf0] shadow-xl"
        >
          <header className="flex items-center gap-3 bg-gradient-to-r from-[#d42420] to-[#b31b18] px-4 py-3 text-white">
            <AbiMascot className="h-10 w-10 shrink-0" />
            <div className="min-w-0 flex-1">
              <h2 className="text-base font-bold leading-tight">ABI Assistant</h2>
              <p className="text-xs text-red-100">Asisten informasi pelanggan</p>
            </div>
            <button
              type="button"
              onClick={resetChat}
              title="Mulai ulang percakapan"
              aria-label="Reset chat"
              className="rounded-full px-2 py-1 text-xs font-semibold text-white hover:bg-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Tutup chat"
              className="rounded-full p-1.5 text-white hover:bg-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300"
            >
              <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M5 5l10 10M15 5L5 15" />
              </svg>
            </button>
          </header>

          <div
            className="flex-1 space-y-3 overflow-y-auto px-4 py-4"
            aria-live="polite"
          >
            {messages.map((m) => (
              <div key={m.id} className={m.from === "user" ? "flex justify-end" : "flex justify-start"}>
                <div className="max-w-[85%]">
                  <p
                    className={
                      "whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed " +
                      (m.from === "user"
                        ? "rounded-br-sm bg-yellow-200 text-stone-900"
                        : "rounded-bl-sm bg-green-100 text-stone-900")
                    }
                  >
                    {m.text}
                  </p>

                  {m.action && (
                    <a
                      href={m.action.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-block rounded-full bg-green-700 px-3.5 py-1.5 text-sm font-semibold text-white hover:bg-green-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2"
                    >
                      {m.action.label}
                    </a>
                  )}

                  {m.from === "bot" && m.id === lastBotId && !typing && (m.id === 0 ? initialChips : m.chips) && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {(m.id === 0 ? initialChips : m.chips).map((chip) => (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => send(chip)}
                          className="rounded-full border border-green-700 bg-white px-3 py-1 text-xs font-semibold text-green-800 hover:bg-green-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
                        >
                          {chip}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {typing && (
              <div className="flex justify-start">
                <p className="rounded-2xl rounded-bl-sm bg-green-100 px-3.5 py-2.5 text-sm text-stone-600">
                  <span className="sr-only">ABI Assistant sedang mengetik</span>
                  <span aria-hidden="true">...</span>
                </p>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <form onSubmit={handleSubmit} className="flex gap-2 border-t border-stone-200 bg-white p-3">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tulis pertanyaanmu"
              aria-label="Tulis pertanyaanmu"
              className="min-w-0 flex-1 rounded-full border border-stone-300 px-4 py-2 text-sm focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-700/30"
            />
            <button
              type="submit"
              disabled={!input.trim() || typing}
              className="rounded-full bg-[#d42420] px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d42420] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Kirim
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? "Tutup ABI Assistant" : "Buka ABI Assistant"}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-[#d42420] text-white shadow-lg hover:bg-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 focus-visible:ring-offset-2"
      >
        <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.5-4.7A8 8 0 1 1 21 12z" />
        </svg>
      </button>
    </div>
  );
}