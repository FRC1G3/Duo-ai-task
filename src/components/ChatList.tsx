"use client";

import { ChatMessage } from "@/components/ChatMessage";
import type { ClassroomMessage } from "@/types/chat";
import { useEffect, useRef } from "react";

interface ChatListProps<T extends ClassroomMessage> {
  isAiGenerating: boolean;
  messages: T[];
}

export function ChatList<T extends ClassroomMessage>({
  isAiGenerating,
  messages,
}: ChatListProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const animationFrameId = requestAnimationFrame(() => {
      const container = containerRef.current;

      if (container) {
        container.scrollTop = container.scrollHeight;
      }
    });

    return () => cancelAnimationFrame(animationFrameId);
  }, [isAiGenerating, messages]);

  return (
    <div
      className="flex flex-1 flex-col gap-6 overflow-y-auto bg-slate-50/70 px-5 py-6 sm:px-8"
      ref={containerRef}
    >
      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-slate-200" />

        <span className="rounded-full bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 shadow-sm">
          Today - Practice session
        </span>

        <span className="h-px flex-1 bg-slate-200" />
      </div>

      {messages.map((message) => (
        <ChatMessage
          key={message.id}
          message={message}
        />
      ))}
    </div>
  );
}
