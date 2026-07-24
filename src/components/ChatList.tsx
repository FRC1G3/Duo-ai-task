import { ChatMessage } from "@/components/ChatMessage";
import type { ClassroomMessage } from "@/types/chat";

interface ChatListProps<T extends ClassroomMessage> {
  messages: T[];
}

export function ChatList<T extends ClassroomMessage>({
  messages,
}: ChatListProps<T>) {
  return (
    <div className="flex flex-1 flex-col gap-6 overflow-y-auto bg-slate-50/70 px-5 py-6 sm:px-8">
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