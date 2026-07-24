import { Bell, MessageCircleMore, Sparkles } from "lucide-react";

export function Header() {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4 sm:px-7">
      <div className="flex items-center gap-3">
        <div className="grid size-11 place-items-center rounded-2xl bg-green-600 text-white shadow-md">
          <MessageCircleMore className="size-6" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <p className="text-lg font-extrabold tracking-tight text-slate-900">
              Duo Classroom
            </p>
            <Sparkles className="size-4 text-amber-500" />
          </div>
          <p className="text-xs font-medium text-slate-500">
            Language practice room
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 rounded-full bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 sm:flex">
          <span className="size-2 rounded-full bg-emerald-500" />
          12 learners online
        </div>
        <button
          aria-label="Notifications"
          className="relative grid size-10 place-items-center rounded-full border border-slate-200 text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
          type="button"
        >
          <Bell className="size-5" />
          <span className="absolute right-2 top-2 size-2 rounded-full border-2 border-white bg-rose-500" />
        </button>
        <div className="grid size-10 place-items-center rounded-full bg-orange-400 text-sm font-black text-white ring-4 ring-amber-50">
          AR
        </div>
      </div>
    </header>
  );
}
