"use client";

import { useEffect, useRef, useState } from "react";
import type { Message } from "@/types";
import MessageBubble from "./MessageBubble";

interface ChatAreaProps {
  conversationId: string | null;
  conversationTitle: string | null;
  messages: Message[];
  loadingMessages: boolean;
  streamingText: string | null;
  isStreaming: boolean;
  sendDisabled: boolean;
  error: string | null;
  onSend: (prompt: string) => void;
}

export default function ChatArea({
  conversationId,
  conversationTitle,
  messages,
  loadingMessages,
  streamingText,
  isStreaming,
  sendDisabled,
  error,
  onSend,
}: ChatAreaProps) {
  const [draft, setDraft] = useState("");
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, streamingText]);

  useEffect(() => {
    setDraft("");
  }, [conversationId]);

  function submit() {
    const trimmed = draft.trim();
    if (!trimmed || sendDisabled) return;
    onSend(trimmed);
    setDraft("");
    requestAnimationFrame(() => {
      if (textareaRef.current) textareaRef.current.style.height = "auto";
    });
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  }

  function autoGrow(e: React.ChangeEvent<HTMLTextAreaElement>) {
    setDraft(e.target.value);
    e.target.style.height = "auto";
    e.target.style.height = `${Math.min(e.target.scrollHeight, 200)}px`;
  }

  if (!conversationId) {
    return (
      <div className="flex h-full flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
        <div className="h-10 w-10 rounded-full bg-signal/10 ring-1 ring-inset ring-signal/30" />
        <h2 className="font-display text-lg font-medium text-ink-200">
          No conversation selected
        </h2>
        <p className="max-w-sm text-sm text-ink-400">
          Start a new conversation from the sidebar, or pick an existing one to continue where
          you left off.
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-1 flex-col">
      <header className="flex items-center gap-3 border-b border-ink-700/60 px-6 py-4">
        <h2 className="truncate font-display text-sm font-semibold text-ink-100">
          {conversationTitle || "Conversation"}
        </h2>
        {isStreaming && (
          <span className="flex items-center gap-1.5 text-xs text-signal-bright">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-signal-bright" />
            responding
          </span>
        )}
      </header>

      <div className="flex-1 overflow-y-auto px-6 py-6">
        {loadingMessages ? (
          <div className="mx-auto flex max-w-2xl flex-col gap-4">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className={`h-16 w-2/3 animate-pulse rounded-2xl bg-ink-800 ${
                  i % 2 ? "ml-auto" : ""
                }`}
              />
            ))}
          </div>
        ) : (
          <div className="mx-auto flex max-w-2xl flex-col gap-5">
            {messages.length === 0 && !isStreaming && (
              <p className="py-10 text-center text-sm text-ink-500">
                Send a message to get started.
              </p>
            )}
            {messages.map((m) => (
              <MessageBubble key={m.id} role={m.role} content={m.content} />
            ))}
            {isStreaming && (
              <MessageBubble role="assistant" content={streamingText ?? ""} streaming />
            )}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      <div className="border-t border-ink-700/60 px-6 py-4">
        <div className="mx-auto max-w-2xl">
          {error && (
            <p className="mb-2 rounded-md bg-ember/10 px-3 py-2 text-xs text-ember ring-1 ring-inset ring-ember/30">
              {error}
            </p>
          )}
          <div className="flex items-end gap-2 rounded-2xl border border-ink-700 bg-ink-850 px-3 py-2 shadow-panel focus-within:border-signal/50">
            <textarea
              ref={textareaRef}
              value={draft}
              onChange={autoGrow}
              onKeyDown={handleKeyDown}
              placeholder="Send a message…"
              rows={1}
              disabled={sendDisabled}
              className="max-h-[200px] flex-1 resize-none bg-transparent py-1.5 text-[15px] text-ink-100 placeholder:text-ink-500 focus:outline-none disabled:opacity-50"
            />
            <button
              onClick={submit}
              disabled={sendDisabled || !draft.trim()}
              aria-label="Send message"
              className="mb-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-signal text-ink-950 transition hover:bg-signal-bright disabled:cursor-not-allowed disabled:bg-ink-700 disabled:text-ink-500"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 19V5" />
                <path d="M5 12l7-7 7 7" />
              </svg>
            </button>
          </div>
          <p className="mt-2 text-center text-[11px] text-ink-500">
            Enter to send · Shift+Enter for a new line
          </p>
        </div>
      </div>
    </div>
  );
}
