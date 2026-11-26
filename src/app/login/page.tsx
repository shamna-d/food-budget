"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/actions";
import { Lock } from "lucide-react";

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(loginAction, { error: "" });

  return (
    <main className="flex min-h-[100dvh] items-center justify-center bg-zinc-950 px-5 text-zinc-100">
      <form
        action={formAction}
        className="w-full max-w-xs space-y-4 rounded-3xl border border-zinc-800 bg-zinc-900/70 p-6 shadow-2xl"
      >
        <div className="flex flex-col items-center gap-2 pb-2">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="text-lg font-semibold tracking-tight">Food Budget</h1>
        </div>

        <input
          name="username"
          type="text"
          placeholder="Username"
          required
          autoComplete="username"
          className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-emerald-500"
        />

        <input
          name="password"
          type="password"
          placeholder="Password"
          required
          autoComplete="current-password"
          className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-emerald-500"
        />

        {state?.error && (
          <p className="text-center text-xs text-rose-400">{state.error}</p>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-xl bg-emerald-500 py-3 text-sm font-semibold text-zinc-950 transition active:scale-[0.98] disabled:opacity-50"
        >
          {isPending ? "Signing in..." : "Unlock"}
        </button>
      </form>
    </main>
  );
}
