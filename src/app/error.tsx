"use client";

import { useEffect } from "react";
import { RefreshCcw, TriangleAlert } from "lucide-react";

interface ErrorPageProps {
  error: Error & {
    digest?: string;
  };
  reset: () => void;
}

export default function ErrorPage({
  error,
  reset,
}: ErrorPageProps) {
  useEffect(() => {
    console.error("Classroom error:", error);
  }, [error]);

  return (
    <main className="grid min-h-screen place-items-center bg-slate-100 p-6">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-xl">
        <div className="mx-auto grid size-14 place-items-center rounded-full bg-red-100 text-red-600">
          <TriangleAlert className="size-7" />
        </div>

        <h1 className="mt-5 text-2xl font-bold text-slate-900">
          Something went wrong
        </h1>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          The classroom could not be loaded. Please try
          again.
        </p>

        <button
          className="mx-auto mt-6 flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-700"
          onClick={reset}
          type="button"
        >
          <RefreshCcw className="size-4" />
          Try again
        </button>
      </div>
    </main>
  );
}