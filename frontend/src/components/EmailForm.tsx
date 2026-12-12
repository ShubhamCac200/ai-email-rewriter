"use client";

import type { FormEvent } from "react";
import type { Tone } from "@/lib/api";

const TONE_OPTIONS: { value: Tone; label: string; hint: string }[] = [
  { value: "professional", label: "Professional", hint: "Clear & business-ready" },
  { value: "friendly", label: "Friendly", hint: "Warm & approachable" },
  { value: "formal", label: "Formal", hint: "Polished & traditional" },
];

const MAX_LENGTH = 5000;

interface EmailFormProps {
  email: string;
  tone: Tone;
  isLoading: boolean;
  onEmailChange: (value: string) => void;
  onToneChange: (tone: Tone) => void;
  onSubmit: () => void;
}

export function EmailForm({
  email,
  tone,
  isLoading,
  onEmailChange,
  onToneChange,
  onSubmit,
}: EmailFormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isLoading && email.trim().length > 0) {
      onSubmit();
    }
  }

  const isSubmitDisabled = isLoading || email.trim().length === 0;

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <label
            htmlFor="email-draft"
            className="text-sm font-semibold text-slate-800 dark:text-slate-100"
          >
            Your Email Draft
          </label>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {email.length} / {MAX_LENGTH}
          </span>
        </div>

        <textarea
          id="email-draft"
          rows={8}
          maxLength={MAX_LENGTH}
          value={email}
          onChange={(e) => onEmailChange(e.target.value)}
          placeholder="hey can u send me the q4 report asap?? i need it before 3pm for the client call"
          className="w-full resize-y rounded-xl border border-slate-300 bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:bg-slate-900"
        />
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          Select Tone
        </span>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {TONE_OPTIONS.map((option) => {
            const isSelected = tone === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onToneChange(option.value)}
                className={`flex flex-col items-start rounded-xl border px-3.5 py-2.5 text-left transition ${
                  isSelected
                    ? "border-blue-600 bg-blue-50 text-blue-900 ring-2 ring-blue-500/20 dark:border-blue-500 dark:bg-blue-950/50 dark:text-blue-100"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:border-slate-600"
                }`}
              >
                <span className="text-sm font-semibold">{option.label}</span>
                <span className="text-xs opacity-75">{option.hint}</span>
              </button>
            );
          })}
        </div>
      </div>

      <button
        type="submit"
        disabled={isSubmitDisabled}
        className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500/40 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isLoading ? "Rewriting..." : "Rewrite Email"}
      </button>
    </form>
  );
}
