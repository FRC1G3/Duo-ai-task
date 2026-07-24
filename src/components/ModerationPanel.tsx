import { ShieldAlert } from "lucide-react";

import type { ClassroomMessage } from "@/types/chat";

interface ModerationPanelProps {
  messages: ClassroomMessage[];
}

export function ModerationPanel({
  messages,
}: ModerationPanelProps) {
  const blockedMessages = messages.filter(
    (message) => message.state === "blocked",
  );

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex items-center gap-3">
        <span className="grid size-9 place-items-center rounded-xl bg-red-100 text-red-600">
          <ShieldAlert className="size-5" />
        </span>

        <div>
          <h2 className="text-sm font-bold text-slate-800">
            Moderation panel
          </h2>

          <p className="text-xs text-slate-400">
            {blockedMessages.length} filtered messages
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {blockedMessages.length === 0 && (
          <p className="rounded-xl bg-emerald-50 px-3 py-3 text-xs font-medium text-emerald-700">
            No filtered messages.
          </p>
        )}

        {blockedMessages.map((message) => (
          <div
            className="rounded-xl border border-red-100 bg-red-50 p-3"
            key={message.id}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-700">
                {message.author}
              </span>

              <span className="text-xs text-slate-400">
                {message.timestamp}
              </span>
            </div>

            <p className="mt-2 break-words text-xs text-slate-600">
              {message.body || "Message content is hidden."}
            </p>

            <p className="mt-2 text-xs font-bold text-red-600">
              Detected word:{" "}
              {message.blockedWord || "Not available"}
            </p>
            {message.moderationReason && (
              <p className="mt-1 text-xs text-red-500">
                {message.moderationReason}
              </p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
