"use client";

import { useState } from "react";
import type { Tone } from "@/lib/api";

interface ResultCardProps {
  rewrittenEmail: string;
  tone: Tone | null;
  isLoading: boolean;
  error: string | null;
}

export function ResultCard({
  rewrittenEmail,
  tone,
  isLoading,
  error,
}: ResultCardProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!rewrittenEmail) return;
    try {
      await navigator.clipboard.writeText(rewrittenEmail);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section
      aria-live="polite"
      className="flex min-h-[340px] flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              Rewritten Email
            </h2>
            {isLoading && (
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-950 dark:text-amber-200">
                Streaming...
              </span>
            )}
            {tone && !isLoading && !error && (
              <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium capitalize text-blue-800 dark:bg-blue-950 dark:text-blue-200">
                {tone}
              </span>
            )}
          </div>

          {rewrittenEmail && !isLoading && (
            <button
              type="button"
              onClick={handleCopy}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              {copied ? "Copied!" : "Copy Email"}
            </button>
          )}
        </div>

        {isLoading && !rewrittenEmail && (
          <div className="flex flex-col gap-3 pt-2">
            <div className="h-4 w-1/3 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-4 w-full animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-4 w-5/6 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
          >
            <p className="font-semibold">Something went wrong</p>
            <p className="mt-1">{error}</p>
          </div>
        )}

        {!error && rewrittenEmail && (
          <div className="whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-900 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100">
            {rewrittenEmail}
          </div>
        )}

        {!isLoading && !error && !rewrittenEmail && (
          <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/60 p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-950/40 dark:text-slate-400">
            Enter your draft on the left, choose a tone, and click{" "}
            <strong className="mx-1 font-semibold text-slate-700 dark:text-slate-200">
              Rewrite Email
            </strong>{" "}
            to see the AI result.
          </div>
        )}
      </div>
    </section>
  );
}
