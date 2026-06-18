"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Loader2, Feather, ArrowRight } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";
import { useToast } from "@/hooks/use-toast";

// Demo credentials shown as a convenience hint. These match the server-side
// defaults in src/lib/auth.ts (AUTH_EMAIL / AUTH_PASSWORD env with fallbacks).
// For production, set those env vars and remove this hint.
const DEMO_EMAIL = "demo@fieldnotes.app";
const DEMO_PASSWORD = "dispatch";

export function LoginCard() {
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = React.useState(DEMO_EMAIL);
  const [password, setPassword] = React.useState(DEMO_PASSWORD);
  const [loading, setLoading] = React.useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        user?: { email: string; name: string };
        error?: string;
      };
      if (!res.ok || !data.user) {
        toast({
          title: "Couldn't sign in",
          description: data.error ?? "Check your credentials.",
          variant: "destructive",
        });
        setLoading(false);
        return;
      }
      // Re-run server components so the new session cookie is read.
      router.refresh();
    } catch {
      toast({
        title: "Couldn't sign in",
        description: "Something went wrong. Try again.",
        variant: "destructive",
      });
      setLoading(false);
    }
  };

  return (
    <div className="relative z-10 flex min-h-screen flex-col">
      {/* top bar */}
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
          Field Notes
        </span>
        <ThemeToggle />
      </div>

      {/* hero + form */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-4 py-12 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-md"
        >
          {/* wordmark */}
          <div className="mb-8 flex flex-col items-center text-center">
            <div className="relative mb-5">
              <div className="absolute inset-0 -z-10 rounded-full bg-primary/10 blur-2xl" />
              <div className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-border bg-card text-primary">
                <Feather className="h-6 w-6" />
              </div>
            </div>
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
              A daily work dispatch
            </p>
            <h1 className="mt-1 font-serif text-4xl leading-tight tracking-tight text-foreground sm:text-5xl">
              Field Notes
            </h1>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">
              Sign in to log what you shipped, met, fixed, and learned — read
              your week back as an editorial spread.
            </p>
          </div>

          {/* form */}
          <form
            onSubmit={submit}
            className="flex flex-col gap-4 rounded-2xl border border-border bg-card/80 p-6 shadow-sm backdrop-blur-sm"
          >
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="email"
                className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground"
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded-lg border border-border bg-background/60 px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-ring/30"
                placeholder="you@work.com"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="password"
                className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="rounded-lg border border-border bg-background/60 px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-ring/30"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="group mt-1 inline-flex items-center justify-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-all hover:brightness-105 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  Sign in
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </>
              )}
            </button>

            {/* demo creds hint */}
            <div className="mt-1 rounded-lg border border-dashed border-border bg-background/40 px-3 py-2 text-center">
              <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                Demo · {DEMO_EMAIL} / {DEMO_PASSWORD}
              </p>
            </div>
          </form>
        </motion.div>
      </main>

      <footer className="border-t border-border/60">
        <div className="mx-auto flex max-w-6xl items-center justify-center px-4 py-5 sm:px-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground/70">
            Built for Supabase + Cloudflare
          </p>
        </div>
      </footer>
    </div>
  );
}
