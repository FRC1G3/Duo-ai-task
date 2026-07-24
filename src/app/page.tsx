"use client";
import { sendMessageToApi } from "@/services/messageApi";
import {
  AiTutorApiError,
  streamAiTutorResponse,
} from "@/services/aiTutorApi";
import { useRef, useState } from "react";
import {
  BookOpenText,
  ChevronRight,
  LockKeyhole,
  UsersRound,
} from "lucide-react";
import { BlockedWordsPanel } from "@/components/BlockedWordsPanel";
import { ChatList } from "@/components/ChatList";
import { Header } from "@/components/Header";
import { LanguageSelector } from "@/components/LanguageSelector";
import { MessageForm } from "@/components/MessageForm";
import { RoleSwitch } from "@/components/RoleSwitch";
import { ModerationPanel } from "@/components/ModerationPanel";
import type {
  ClassroomMessage,
  LanguageOption,
  MessageStatusUpdate,
  NewMessage,
  UserRole,
  LanguageCode,
} from "@/types/chat";

const languages: LanguageOption[] = [
  {
    code: "es",
    label: "Spanish",
    nativeName: "Español",
    flag: "🇪🇸",
  },
  {
    code: "fr",
    label: "French",
    nativeName: "Français",
    flag: "🇫🇷",
  },
  {
    code: "de",
    label: "German",
    nativeName: "Deutsch",
    flag: "🇩🇪",
  },
  {
    code: "ja",
    label: "Japanese",
    nativeName: "日本語",
    flag: "🇯🇵",
  },
  {
    code: "ko",
    label: "Korean",
    nativeName: "한국어",
    flag: "🇰🇷",
  },
  {
    code: "it",
    label: "Italian",
    nativeName: "Italiano",
    flag: "🇮🇹",
  },
  {
    code: "zh",
    label: "Chinese",
    nativeName: "中文",
    flag: "🇨🇳",
  },
  {
    code: "pt",
    label: "Portuguese",
    nativeName: "Português",
    flag: "🇵🇹",
  },
  {
    code: "tr",
    label: "Turkish",
    nativeName: "Türkçe",
    flag: "🇹🇷",
  },
  {
    code: "ar",
    label: "Arabic",
    nativeName: "العربية",
    flag: "🇸🇦",
  },
];
const activeStudents = [
  { initials: "ML", color: "bg-sky-500" },
  { initials: "AK", color: "bg-amber-500" },
  { initials: "SO", color: "bg-violet-500" },
];
const AI_DEMO_TOKEN_BUDGET = 3000;

function estimateTokens(text: string) {
  return Math.ceil(text.length / 4);
}

interface AiUsage {
  requestCount: number;
  inputTokens: number;
  outputTokens: number;
}

const initialMessages: ClassroomMessage[] = [
  {
    id: "welcome",
    author: "Ms. Rivera",
    initials: "MR",
    role: "teacher",
    body: "¡Buenos días! Today we are practicing how to talk about our favorite school subjects.",
    timestamp: "09:14",
    state: "safe",
  },
  {
    id: "maya",
    author: "Maya",
    initials: "MA",
    role: "student",
    body: "Mi asignatura favorita es arte porque me encanta dibujar.",
    timestamp: "09:16",
    state: "safe",
  },
  {
    id: "leo",
    author: "Leo",
    initials: "LE",
    role: "student",
    body: "¿Cómo se dice homework en español?",
    timestamp: "09:17",
    state: "safe",
  },
  {
    id: "filtered",
    author: "Classroom member",
    initials: "CM",
    role: "student",
    body: "This message contains a rude word.",
    timestamp: "09:18",
    state: "blocked",
    blockedWord: "rude",
    moderationReason: "The message was filtered by classroom safety rules.",
  },
];

export default function Home() {
  const [selectedCode, setSelectedCode] =
    useState<LanguageCode>("es");
  const [role, setRole] = useState<UserRole>("student");
  const [apiError, setApiError] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [aiEnabled, setAiEnabled] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiUsage, setAiUsage] = useState<AiUsage>({
    requestCount: 0,
    inputTokens: 0,
    outputTokens: 0,
  });
  const [blockedWords, setBlockedWords] = useState([
    "spam",
    "badword",
    "rude",
  ]);
  const [safetyPanelOpen, setSafetyPanelOpen] = useState(true);
  const [messages, setMessages] = useState(initialMessages);
  const sendingRef = useRef(false);
  const generatingRef = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  const foundLanguage = languages.find(
    (language) => language.code === selectedCode,
  );
  let selectedLanguage = languages[0];

  if (foundLanguage) {
    selectedLanguage = foundLanguage;
  }

  const estimatedTotalTokens =
    aiUsage.inputTokens + aiUsage.outputTokens;
  const remainingDemoTokens = Math.max(
    0,
    AI_DEMO_TOKEN_BUDGET - estimatedTotalTokens,
  );
  const isAiBudgetUsed = remainingDemoTokens === 0;

  function addBlockedWord(word: string) {
    setBlockedWords((currentWords) => {
      if (currentWords.includes(word)) {
        return currentWords;
      }

      return [...currentWords, word];
    });
  }

  function removeBlockedWord(word: string) {
    setBlockedWords((currentWords) =>
      currentWords.filter((currentWord) => currentWord !== word),
    );
  }

  async function sendPreviewMessage(messageBody: string): Promise<boolean> {
    if (sendingRef.current) {
      return false;
    }

    sendingRef.current = true;
    setApiError("");
    setIsSending(true);

    let author = "You - Student";

    if (role === "teacher") {
      author = "You - Teacher";
    }

    const messageId = "preview-" + Date.now();
    const newMessage: NewMessage = {
      author,
      initials: "YO",
      role,
      body: messageBody,
      own: true,
    };
    const previewMessage: ClassroomMessage = {
      ...newMessage,
      id: messageId,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      state: "pending",
    };

    setMessages((currentMessages) => [
      ...currentMessages,
      previewMessage,
    ]);

    try {
      await new Promise((resolve) => setTimeout(resolve, 800));

      const result = await sendMessageToApi({
        message: messageBody,
        role,
        languageCode: selectedCode,
        blockedWords,
      });

      if (!result.success) {
        setApiError(result.error);
        setMessages((currentMessages) =>
          currentMessages.filter((message) => message.id !== messageId),
        );
        return false;
      }

      setMessages((currentMessages) =>
        currentMessages.map((message) => {
          if (message.id !== messageId) {
            return message;
          }

          const statusUpdate: MessageStatusUpdate = {
            state: result.data.state,
          };

          if (result.data.blockedWord) {
            statusUpdate.blockedWord = result.data.blockedWord;
          }

          if (result.data.moderationReason) {
            statusUpdate.moderationReason = result.data.moderationReason;
          }

          return {
            ...message,
            ...statusUpdate,
          };
        }),
      );

      if (
        result.data.state === "safe" &&
        role === "student" &&
        aiEnabled &&
        !generatingRef.current
      ) {
        void generateAiResponse(messageBody);
      }

      return true;
    } finally {
      sendingRef.current = false;
      setIsSending(false);
    }
  }

  function stopGenerating() {
    abortControllerRef.current?.abort();
  }

  function toggleAi() {
    setAiEnabled((enabled) => {
      if (enabled) {
        stopGenerating();
      }
      return !enabled;
    });
  }

  async function generateAiResponse(messageBody: string) {
    if (generatingRef.current) return;

    if (isAiBudgetUsed) {
      setApiError("AI demo token budget used for this session.");
      return;
    }

    const conversationHistory = messages
      .filter(
        (message) =>
          message.state === "safe" && message.body.trim().length > 0,
      )
      .slice(-6)
      .map((message) => ({
        role: message.role,
        content: message.body,
      }));
    const inputTokens =
      estimateTokens(messageBody) +
      conversationHistory.reduce(
        (total, message) => total + estimateTokens(message.content),
        0,
      );

    generatingRef.current = true;
    setIsGenerating(true);
    setAiUsage((currentUsage) => ({
      ...currentUsage,
      requestCount: currentUsage.requestCount + 1,
      inputTokens: currentUsage.inputTokens + inputTokens,
    }));
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const aiMessageId = "ai-" + Date.now();
    let streamedOutput = "";
    let countedOutputTokens = 0;

    setMessages((currentMessages) => [
      ...currentMessages,
      {
        id: aiMessageId,
        author: "Duo AI Teacher",
        initials: "AI",
        role: "ai",
        body: "",
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        state: "safe",
        aiGenerationState: "generating",
      },
    ]);

    try {
      const result = await streamAiTutorResponse({
        request: {
          message: messageBody,
          languageCode: selectedCode,
          languageName: selectedLanguage.label,
          languageNativeName: selectedLanguage.nativeName,
          level: "A2",
          conversationHistory,
        },
        signal: controller.signal,
        onChunk(chunk) {
          streamedOutput += chunk;
          const estimatedOutputTokens = estimateTokens(streamedOutput);
          const newOutputTokens =
            estimatedOutputTokens - countedOutputTokens;
          countedOutputTokens = estimatedOutputTokens;

          if (newOutputTokens > 0) {
            setAiUsage((currentUsage) => ({
              ...currentUsage,
              outputTokens:
                currentUsage.outputTokens + newOutputTokens,
            }));
          }

          setMessages((currentMessages) =>
            currentMessages.map((message) =>
              message.id === aiMessageId
                ? { ...message, body: message.body + chunk }
                : message,
            ),
          );
        },
      });

      setMessages((currentMessages) =>
        currentMessages.map((message) =>
          message.id === aiMessageId
            ? {
                ...message,
                aiGenerationState:
                  result === "cancelled" ? "stopped" : "complete",
              }
            : message,
        ),
      );
    } catch (error) {
      setMessages((currentMessages) =>
        currentMessages.filter((message) => message.id !== aiMessageId),
      );
      setApiError(
        error instanceof AiTutorApiError
          ? error.message
          : "The AI teacher could not respond.",
      );
    } finally {
      generatingRef.current = false;
      abortControllerRef.current = null;
      setIsGenerating(false);
    }
  }
  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-100 px-3 py-4 sm:px-6 sm:py-8">
      <div className="absolute -left-28 top-20 size-80 rounded-full bg-cyan-100 blur-3xl" />
      <div className="absolute -right-32 bottom-0 size-96 rounded-full bg-violet-100 blur-3xl" />

      <section className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl border border-white bg-white shadow-2xl">
        <Header />

        <div className="grid lg:h-[720px] lg:grid-cols-[320px_minmax(0,1fr)]">
          <aside className="border-b border-slate-200 bg-slate-50/80 p-5 lg:overflow-y-auto lg:border-b-0 lg:border-r sm:p-6">
            <div className="mb-6 overflow-hidden rounded-3xl bg-green-700 p-5 text-white shadow-lg">
              <div className="mb-5 flex items-start justify-between">
                <div className="grid size-11 place-items-center rounded-2xl bg-white/10 ring-1 ring-white/15">
                  <BookOpenText className="size-5 text-cyan-300" />
                </div>
                <span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-indigo-100 ring-1 ring-white/10">
                  Live room
                </span>
              </div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-200">
                {selectedLanguage.label} - A2
              </p>
              <h1 className="mt-2 text-xl font-black tracking-tight">
                Everyday conversations
              </h1>
              <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-indigo-100">
                <span className="flex items-center gap-1.5">
                  <UsersRound className="size-4" />
                  18 members
                </span>
                <button
                  className="flex items-center gap-1 font-bold text-cyan-300 transition hover:text-white"
                  type="button"
                >
                  Room info
                  <ChevronRight className="size-3.5" />
                </button>
              </div>
            </div>


<div className="space-y-6">
  <RoleSwitch onChange={setRole} role={role} />

  <LanguageSelector
    languages={languages}
    onChange={setSelectedCode}
    selectedCode={selectedCode}
  />

  <div className="rounded-2xl border border-violet-100 bg-violet-50/60 p-4">
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-sm font-bold text-slate-700">
          AI usage
        </p>
        <p className="mt-0.5 text-[10px] font-semibold text-slate-500">
          Estimated demo usage — not Groq billing
        </p>
      </div>
      <span className="rounded-full bg-emerald-100 px-2 py-1 text-[10px] font-bold text-emerald-700">
        AI safety rules active
      </span>
    </div>

    <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
      <div>
        <dt className="text-slate-500">Requests</dt>
        <dd className="font-bold text-slate-700">{aiUsage.requestCount}</dd>
      </div>
      <div>
        <dt className="text-slate-500">Input tokens</dt>
        <dd className="font-bold text-slate-700">{aiUsage.inputTokens}</dd>
      </div>
      <div>
        <dt className="text-slate-500">Output tokens</dt>
        <dd className="font-bold text-slate-700">{aiUsage.outputTokens}</dd>
      </div>
      <div>
        <dt className="text-slate-500">Total tokens</dt>
        <dd className="font-bold text-slate-700">{estimatedTotalTokens}</dd>
      </div>
      <div className="col-span-2">
        <dt className="text-slate-500">Remaining demo budget</dt>
        <dd className="font-bold text-slate-700">{remainingDemoTokens}</dd>
      </div>
    </dl>

    {isAiBudgetUsed ? (
      <p className="mt-3 text-xs font-bold text-red-600">
        AI demo token budget used for this session.
      </p>
    ) : remainingDemoTokens < 500 ? (
      <p className="mt-3 text-xs font-bold text-amber-700">
        AI demo budget is almost used.
      </p>
    ) : null}
  </div>

  {role === "teacher" ? (
  <>
    <BlockedWordsPanel
      onAdd={addBlockedWord}
      onRemove={removeBlockedWord}
      onToggle={() =>
        setSafetyPanelOpen((open) => !open)
      }
      open={safetyPanelOpen}
      words={blockedWords}
    />

    <ModerationPanel messages={messages} />
  </>
) : (
  <div className="rounded-2xl border border-slate-200 bg-white p-4">
    <p className="text-sm font-bold text-slate-700">
      Classroom safety
    </p>

    <p className="mt-1 text-xs leading-5 text-slate-500">
      Safety filters are managed by the teacher.
    </p>
  </div>
)}
</div>
          </aside>

          <div className="flex min-h-[680px] min-w-0 flex-col lg:min-h-0">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4 sm:px-8">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-extrabold text-slate-900">
                    Class discussion
                  </h2>
                  <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-indigo-600">
                    {selectedLanguage.nativeName}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Practice freely. Classroom safety preview is active.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex flex-col items-start gap-1">
                  <button
                    aria-pressed={aiEnabled}
                    className={
                      "rounded-full px-3 py-1.5 text-xs font-bold transition " +
                      (aiEnabled
                        ? "bg-violet-100 text-violet-700"
                        : "bg-slate-100 text-slate-500")
                    }
                    onClick={toggleAi}
                    type="button"
                  >
                    AI Teacher {aiEnabled ? "On" : "Off"}
                  </button>
                  <span className="pl-1 text-[10px] font-semibold text-slate-500">
                    AI target: {selectedLanguage.label}
                  </span>
                </div>
                <div className="flex -space-x-2">
                  {activeStudents.map((student) => (
                    <span
                      className={
                        "grid size-8 place-items-center rounded-full border-2 border-white text-xs font-bold text-white " +
                        student.color
                      }
                      key={student.initials}
                    >
                      {student.initials}
                    </span>
                  ))}
                </div>
                <span className="hidden items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1.5 text-[11px] font-bold text-emerald-700 sm:flex">
                  <LockKeyhole className="size-3.5" />
                  Safety on
                </span>
              </div>
            </div>

            <ChatList
              isAiGenerating={isGenerating}
              messages={messages}
            />
            <MessageForm
              errorMessage={apiError}
              isGenerating={isGenerating}
              isSending={isSending}
              languageName={selectedLanguage.nativeName}
              onStopGenerating={stopGenerating}
              onSend={sendPreviewMessage}
              role={role}
            />
          </div>
        </div>
      </section>

      <p className="relative mx-auto mt-4 max-w-6xl text-center text-xs font-medium text-slate-400">
        Type-safe validation, moderation and API are active
      </p>
    </main>
  );
}
