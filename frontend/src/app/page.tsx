"use client";

import { useState } from "react";
import { EmailForm } from "@/components/EmailForm";
import { ResultCard } from "@/components/ResultCard";
import { ApiError, streamRewriteEmail, type Tone } from "@/lib/api";

export default function HomePage() {
  const [email, setEmail] = useState("");
  const [tone, setTone] = useState<Tone>("professional");
  const [rewrittenEmail, setRewrittenEmail] = useState("");
  const [resultTone, setResultTone] = useState<Tone | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleRewrite() {
    setIsLoading(true);
    setError(null);
    setRewrittenEmail("");
    setResultTone(null);

    try {
      const result = await streamRewriteEmail(email, tone, (chunk) => {
        setRewrittenEmail((prev) => prev + chunk);
      });
      setRewrittenEmail(result.rewritten_email);
      setResultTone(result.tone);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("An unexpected error occurred. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
          Project 1 · Full-Stack AI Engineering
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          AI Email Rewriter
        </h1>
        <p className="max-w-2xl text-sm text-slate-600 dark:text-slate-400">
          Paste a rough email draft, pick your target tone, and let the Flask + LLM
          backend rewrite it cleanly.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <EmailForm
          email={email}
          tone={tone}
          isLoading={isLoading}
          onEmailChange={setEmail}
          onToneChange={setTone}
          onSubmit={handleRewrite}
        />

        <ResultCard
          rewrittenEmail={rewrittenEmail}
          tone={resultTone}
          isLoading={isLoading}
          error={error}
        />
      </div>
    </main>
  );
}
