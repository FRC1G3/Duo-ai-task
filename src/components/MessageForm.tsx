"use client";
import type { KeyboardEvent } from "react";
import {
  GraduationCap,
  Paperclip,
  SendHorizontal,
  Smile,
  UserRound,
} from "lucide-react";

import { useForm } from "react-hook-form";
import { useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import type { RoleMode, UserRole } from "@/types/chat";
import {
  messageSchema,
  type MessageFormData,
} from "@/schemas/messageSchema";

interface MessageFormProps {
  languageName: string;
  role: UserRole;
  isSending: boolean;
  isGenerating: boolean;
  errorMessage: string;
  onSend: (message: string) => Promise<boolean>;
  onStopGenerating: () => void;
}

const MAX_LENGTH = 500;
const STUDENT_MODE: RoleMode<"student"> = "Student mode";
const TEACHER_MODE: RoleMode<"teacher"> = "Teacher mode";
export function MessageForm({
  languageName,
  role,
  isSending,
  isGenerating,
  errorMessage,
  onSend,
  onStopGenerating,
}: MessageFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<MessageFormData>({
    resolver: zodResolver(messageSchema),
    defaultValues: {
      message: "",
    },
  });

  const messageValue =
    useWatch({
      control,
      name: "message",
    }) || "";

  let roleClass =
    "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold";

  let roleText: string = STUDENT_MODE;

  if (role === "teacher") {
    roleClass += " bg-violet-100 text-violet-700";
    roleText = TEACHER_MODE;
  } else {
    roleClass += " bg-sky-100 text-sky-700";
  }

  let counterClass = "text-xs text-slate-400";

  if (messageValue.length > MAX_LENGTH) {
    counterClass = "text-xs font-bold text-red-500";
  }
  function handleKeyDown(
    event: KeyboardEvent<HTMLTextAreaElement>,
  ) {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();

      if (!isSending && !isGenerating) {
        event.currentTarget.form?.requestSubmit();
      }
    }
  }

  async function submitForm(data: MessageFormData) {
    const sent = await onSend(data.message.trim());

    if (sent) {
      reset();
    }
  }

  return (
    <form
      className="border-t border-slate-200 bg-white px-4 py-4 sm:px-7 sm:py-5"
      onSubmit={handleSubmit(submitForm)}
    >
      <div className="mb-2 flex items-center justify-between gap-3">
        <span className={roleClass}>
          {role === "teacher" ? (
            <GraduationCap className="size-4" />
          ) : (
            <UserRound className="size-4" />
          )}

          {roleText}
        </span>

        <span className="text-xs font-medium text-slate-400">
          {isGenerating
            ? "Duo AI Teacher is typing..."
            : isSending
            ? "Checking message..."
            : "Message validation is active"}
        </span>
      </div>

      {isGenerating && (
        <div className="mb-2 flex justify-end">
          <button
            className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-100"
            onClick={onStopGenerating}
            type="button"
          >
            Stop generating
          </button>
        </div>
      )}

      <div className="rounded-3xl border border-slate-200 bg-slate-50 p-2 focus-within:border-indigo-300 focus-within:bg-white">
        <div className="flex items-end gap-2">
          <div className="hidden items-center gap-1 sm:flex">
            <button
              aria-label="Attach a file"
              className="grid size-9 place-items-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-indigo-600"
              type="button"
            >
              <Paperclip className="size-4" />
            </button>

            <button
              aria-label="Add an emoji"
              className="grid size-9 place-items-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-indigo-600"
              type="button"
            >
              <Smile className="size-4" />
            </button>
          </div>

          <label className="sr-only" htmlFor="chat-message">
            Write a message
          </label>

          <textarea
            {...register("message")}
            className="max-h-32 min-h-11 flex-1 resize-none bg-transparent px-2 py-2.5 text-sm leading-6 text-slate-800 outline-none placeholder:text-slate-400"
            id="chat-message"
            onKeyDown={handleKeyDown}
            placeholder={"Write something in " + languageName + "..."}
            rows={1}
          />

          <div className="flex items-center gap-2">
            <span className={counterClass}>
              {messageValue.length}/{MAX_LENGTH}
            </span>
            <button
              aria-label="Send message"
              className="grid size-11 place-items-center rounded-2xl bg-indigo-600 text-white shadow-md hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
              disabled={isSending || isGenerating}
              type="submit"
            >
              <SendHorizontal className="size-5" />
            </button>
          </div>
        </div>

        {errors.message && (
          <p className="px-3 pb-1 pt-2 text-sm font-medium text-red-500">
            {errors.message.message}
          </p>
        )}
        {errorMessage && (
          <p className="px-3 pb-1 pt-2 text-sm font-medium text-red-500">
            {errorMessage}
          </p>
        )}
      </div>
    </form>
  );
}
