"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Sidebar from "@/components/Sidebar";
import ChatArea from "@/components/ChatArea";
import {
  createConversation,
  deleteConversation,
  getMessages,
  listConversations,
  streamChat,
} from "@/lib/api";
import type { Conversation, Message } from "@/types";

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export default function Home() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [creating, setCreating] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);

  const [streamingText, setStreamingText] = useState<string | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [listError, setListError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  const activeConversation = conversations.find((c) => c.id === activeId) ?? null;

  const refreshConversations = useCallback(async () => {
    setLoadingConversations(true);
    setListError(null);
    try {
      const list = await listConversations();
      list.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      setConversations(list);
    } catch (err) {
      setListError(
        err instanceof Error
          ? `Couldn't load conversations: ${err.message}`
          : "Couldn't load conversations."
      );
    } finally {
      setLoadingConversations(false);
    }
  }, []);

  useEffect(() => {
    refreshConversations();
  }, [refreshConversations]);

  async function loadConversation(id: string) {
    abortRef.current?.abort();
    setIsStreaming(false);
    setStreamingText(null);
    setActiveId(id);
    setError(null);
    setLoadingMessages(true);
    try {
      const msgs = await getMessages(id);
      setMessages(msgs);
    } catch (err) {
      setMessages([]);
      setError(
        err instanceof Error ? `Couldn't load messages: ${err.message}` : "Couldn't load messages."
      );
    } finally {
      setLoadingMessages(false);
    }
  }

  async function handleCreate() {
    setCreating(true);
    setListError(null);
    try {
      const convo = await createConversation();
      setConversations((prev) => [convo, ...prev]);
      setActiveId(convo.id);
      setMessages([]);
      setStreamingText(null);
      setIsStreaming(false);
      setError(null);
    } catch (err) {
      setListError(
        err instanceof Error
          ? `Couldn't start a conversation: ${err.message}`
          : "Couldn't start a conversation."
      );
    } finally {
      setCreating(false);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      await deleteConversation(id);
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (activeId === id) {
        abortRef.current?.abort();
        setActiveId(null);
        setMessages([]);
        setStreamingText(null);
        setIsStreaming(false);
      }
    } catch (err) {
      setListError(
        err instanceof Error ? `Couldn't delete: ${err.message}` : "Couldn't delete conversation."
      );
    } finally {
      setDeletingId(null);
    }
  }

  async function handleSend(prompt: string) {
    if (!activeId) return;
    setError(null);

    const userMessage: Message = {
      id: uid(),
      role: "user",
      content: prompt,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setStreamingText("");
    setIsStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    let full = "";
    try {
      await streamChat(
        activeId,
        prompt,
        (delta) => {
          full += delta;
          setStreamingText(full);
        },
        controller.signal
      );

      setMessages((prev) => [
        ...prev,
        {
          id: uid(),
          role: "assistant",
          content: full,
          createdAt: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      if ((err as Error)?.name !== "AbortError") {
        setError(
          err instanceof Error ? `Message failed: ${err.message}` : "Message failed to send."
        );
        // Keep whatever partial text arrived as an assistant message so it isn't lost.
        if (full) {
          setMessages((prev) => [
            ...prev,
            {
              id: uid(),
              role: "assistant",
              content: full,
              createdAt: new Date().toISOString(),
            },
          ]);
        }
      }
    } finally {
      setIsStreaming(false);
      setStreamingText(null);
      abortRef.current = null;
    }
  }

  return (
    <main className="flex h-screen w-full overflow-hidden">
      <Sidebar
        conversations={conversations}
        activeId={activeId}
        loading={loadingConversations}
        creating={creating}
        deletingId={deletingId}
        onSelect={loadConversation}
        onCreate={handleCreate}
        onDelete={handleDelete}
      />
      <div className="flex flex-1 flex-col">
        {listError && (
          <div className="border-b border-ember/30 bg-ember/10 px-6 py-2 text-center text-xs text-ember">
            {listError}
          </div>
        )}
        <ChatArea
          conversationId={activeId}
          conversationTitle={activeConversation?.title ?? null}
          messages={messages}
          loadingMessages={loadingMessages}
          streamingText={streamingText}
          isStreaming={isStreaming}
          sendDisabled={isStreaming || loadingMessages}
          error={error}
          onSend={handleSend}
        />
      </div>
    </main>
  );
}
