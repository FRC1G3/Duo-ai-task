import {
  CheckCheck,
  Clock3,
  GraduationCap,
  Sparkles,
  ShieldAlert,
  UserRound,
} from "lucide-react";

import type { ClassroomMessage, MessageState } from "@/types/chat";

interface ChatMessageProps {
  message: ClassroomMessage;
}

function getStatusText(state: MessageState) {
  if (state === "safe") {
    return "Safe";
  }

  if (state === "blocked") {
    return "Filtered";
  }

  return "Pending";
}

function getStatusClass(state: MessageState) {
  if (state === "safe") {
    return "text-emerald-600";
  }

  if (state === "blocked") {
    return "text-rose-600";
  }

  return "text-amber-600";
}

function getStatusIcon(state: MessageState) {
  if (state === "safe") {
    return <CheckCheck className="size-3" />;
  }

  if (state === "blocked") {
    return <ShieldAlert className="size-3" />;
  }

  return <Clock3 className="size-3" />;
}

export function ChatMessage({ message }: ChatMessageProps) {
  let wrapperClass = "flex gap-3 self-start";
  let contentClass = "max-w-[78%]";
  let infoClass = "mb-1 flex items-center gap-2 text-xs";
  let footerClass = "mt-1 flex items-center gap-2 text-xs";

  if (message.own) {
    wrapperClass = "flex flex-row-reverse gap-3 self-end";
    contentClass += " text-right";
    infoClass += " justify-end";
    footerClass += " justify-end";
  }

  let avatarClass =
    "grid size-9 place-items-center rounded-2xl text-xs font-black text-white";

  if (message.role === "teacher") {
    avatarClass += " bg-indigo-600";
  } else if (message.role === "ai") {
    avatarClass += " bg-violet-600";
  } else {
    avatarClass += " bg-sky-500";
  }

  let messageClass =
    "rounded-3xl rounded-tl-md border border-slate-200 bg-white px-4 py-3 text-left text-sm leading-6 text-slate-700 shadow-sm";
  let messageText = message.body;

  if (message.state === "blocked") {
    messageClass =
      "rounded-3xl border border-red-200 bg-red-50 px-4 py-3 text-left text-sm leading-6 text-red-600";
    messageText = "Message hidden by classroom safety settings.";
  } else if (message.own) {
    messageClass =
      "rounded-3xl rounded-tr-md bg-indigo-600 px-4 py-3 text-left text-sm leading-6 text-white shadow-sm";
  }
  if (message.role === "ai") {
    messageClass =
      "rounded-3xl rounded-tl-md border border-violet-200 bg-violet-50 px-4 py-3 text-left text-sm leading-6 text-slate-700 shadow-sm";
    if (!messageText && message.aiGenerationState === "generating") {
      messageText = "Thinking...";
    }
  }

  const statusText = getStatusText(message.state);
  const statusClass =
    "inline-flex items-center gap-1 font-bold " +
    getStatusClass(message.state);
  let roleText = "Student";

  if (message.role === "teacher") {
    roleText = "Teacher";
  } else if (message.role === "ai") {
    roleText = "AI Teacher";
  }

  return (
    <article className={wrapperClass}>
      <div className={avatarClass}>
        {message.initials}
      </div>

      <div className={contentClass}>
        <div className={infoClass}>
          <span className="font-extrabold text-slate-700">{message.author}</span>
          <span className="inline-flex items-center gap-1 text-slate-400">
            {message.role === "teacher" && (
              <GraduationCap className="size-3" />
            )}
            {message.role === "student" && <UserRound className="size-3" />}
            {message.role === "ai" && <Sparkles className="size-3" />}
            {roleText}
          </span>
        </div>

        <div className={messageClass}>{messageText}</div>

        <div className={footerClass}>
          <span className="text-slate-400">{message.timestamp}</span>
          <span className={statusClass}>
            {message.aiGenerationState === "generating" ? (
              "Generating..."
            ) : message.aiGenerationState === "stopped" ? (
              "Stopped"
            ) : (
              <>
                {getStatusIcon(message.state)}
                {statusText}
              </>
            )}
          </span>
        </div>
      </div>
    </article>
  );
}
