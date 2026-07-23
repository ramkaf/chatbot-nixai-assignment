import type { Role } from "@/types";

interface MessageBubbleProps {
  role: Role;
  content: string;
  streaming?: boolean;
}

export default function MessageBubble({ role, content, streaming }: MessageBubbleProps) {
  const isUser = role === "user";

  return (
    <div className={`flex animate-fadeUp ${isUser ? "justify-end" : "justify-start"}`}>
      <div className={`flex max-w-[75ch] gap-3 ${isUser ? "flex-row-reverse" : ""}`}>
        <div
          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold font-display ${
            isUser
              ? "bg-ink-700 text-ink-200"
              : "bg-signal/15 text-signal-bright ring-1 ring-inset ring-signal/30"
          }`}
        >
          {isUser ? "You" : "AI"}
        </div>
        <div
          className={`prose-msg rounded-2xl px-4 py-3 text-[15px] ${
            isUser
              ? "rounded-tr-sm bg-ink-800 text-ink-100"
              : "rounded-tl-sm bg-ink-850 text-ink-100 ring-1 ring-inset ring-ink-700/60"
          }`}
        >
          {content}
          {streaming && (
            <span className="ml-0.5 inline-block h-4 w-[7px] translate-y-[2px] animate-blink bg-signal-bright align-middle" />
          )}
        </div>
      </div>
    </div>
  );
}
