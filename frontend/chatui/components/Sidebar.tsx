"use client";

import type { Conversation } from "@/types";

function formatDate(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

interface SidebarProps {
  conversations: Conversation[];
  activeId: string | null;
  loading: boolean;
  creating: boolean;
  deletingId: string | null;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onDelete: (id: string) => void;
}

export default function Sidebar({
  conversations,
  activeId,
  loading,
  creating,
  deletingId,
  onSelect,
  onCreate,
  onDelete,
}: SidebarProps) {
  return (
    <aside className="flex h-full w-72 shrink-0 flex-col border-r border-ink-700/60 bg-ink-900">
      <div className="flex items-center justify-between gap-2 border-b border-ink-700/60 px-4 py-4">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-signal shadow-[0_0_8px_2px_rgba(79,209,197,0.6)]" />
          <h1 className="font-display text-sm font-semibold tracking-wide text-ink-100">
            Conversations
          </h1>
        </div>
      </div>

      <div className="px-3 pt-3">
        <button
          onClick={onCreate}
          disabled={creating}
          className="group flex w-full items-center justify-center gap-2 rounded-lg border border-signal/30 bg-signal/10 px-3 py-2.5 text-sm font-medium text-signal-bright transition hover:border-signal/60 hover:bg-signal/15 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span className="text-base leading-none">＋</span>
          {creating ? "Starting…" : "New conversation"}
        </button>
      </div>

      <div className="mt-2 flex-1 overflow-y-auto px-2 pb-4">
        {loading ? (
          <div className="space-y-2 px-2 py-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-12 animate-pulse rounded-lg bg-ink-800" />
            ))}
          </div>
        ) : conversations.length === 0 ? (
          <p className="px-3 py-6 text-center text-sm text-ink-400">
            No conversations yet. Start one to begin.
          </p>
        ) : (
          <ul className="space-y-1">
            {conversations.map((c) => {
              const active = c.id === activeId;
              return (
                <li key={c.id}>
                  <div
                    className={`group relative flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2.5 transition ${
                      active
                        ? "bg-ink-800 ring-1 ring-inset ring-signal/30"
                        : "hover:bg-ink-800/60"
                    }`}
                    onClick={() => onSelect(c.id)}
                  >
                    <div className="min-w-0 flex-1">
                      <p
                        className={`truncate text-sm ${
                          active ? "text-ink-100" : "text-ink-200"
                        }`}
                      >
                        {c.title || "Untitled conversation"}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-ink-500">
                        {formatDate(c.createdAt)}
                      </p>
                    </div>
                    <button
                      aria-label="Delete conversation"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(c.id);
                      }}
                      disabled={deletingId === c.id}
                      className="shrink-0 rounded-md p-1.5 text-ink-500 opacity-0 transition hover:bg-ink-700 hover:text-ember group-hover:opacity-100 disabled:opacity-50"
                    >
                      {deletingId === c.id ? (
                        <span className="block h-3.5 w-3.5 animate-spin rounded-full border-2 border-ink-500 border-t-ember" />
                      ) : (
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                        >
                          <path d="M3 6h18" />
                          <path d="M8 6V4h8v2" />
                          <path d="M19 6l-1 14H6L5 6" />
                          <path d="M10 11v6" />
                          <path d="M14 11v6" />
                        </svg>
                      )}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </aside>
  );
}
