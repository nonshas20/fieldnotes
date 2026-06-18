"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Loader2,
  Feather,
  ArrowRight,
  Sparkles,
  CalendarRange,
  FolderKanban,
} from "lucide-react";
import { ThemeToggle } from "./theme-toggle";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

// Demo credentials — match server-side defaults in src/lib/auth.ts.
const DEMO_EMAIL = "demo@fieldnotes.app";
const DEMO_PASSWORD = "dispatch";

const TAGLINES = [
  "Log what you shipped. Read your week back as a story.",
  "Small notes, compounded into a record worth keeping.",
  "The dispatch for the work that actually got done.",
  "Tag it by project. Filter the noise. See the arc.",
];

const FEATURES = [
  {
    icon: Feather,
    title: "Tactile logging",
    body: "A composer that feels like a real notebook, not a form.",
  },
  {
    icon: FolderKanban,
    title: "Project tracking",
    body: "Tag entries, filter by project, watch each thread build.",
  },
  {
    icon: Sparkles,
    title: "AI dispatch",
    body: "Generate an editorial summary of any date range.",
  },
];

export function LoginCard() {
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = React.useState(DEMO_EMAIL);
  const [password, setPassword] = React.useState(DEMO_PASSWORD);
  const [loading, setLoading] = React.useState(false);

  // Rotating tagline.
  const [tagIndex, setTagIndex] = React.useState(0);
  React.useEffect(() => {
    const id = setInterval(
      () => setTagIndex((i) => (i + 1) % TAGLINES.length),
      4200
    );
    return () => clearInterval(id);
  }, []);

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
    <div className="relative z-10 grid min-h-screen grid-cols-1 lg:grid-cols-[1.15fr_1fr]">
      {/* ----------------------------------------------------------------- */}
      {/* LEFT — immersive hero panel (desktop) / compact band (mobile)      */}
      {/* ----------------------------------------------------------------- */}
      <aside className="relative hidden overflow-hidden lg:block">
        {/* hero image */}
        <img
          src="/login/hero.jpg"
          alt="A warm minimalist desk with an open notebook and coffee"
          className="absolute inset-0 h-full w-full object-cover"
        />
        {/* warm gradient overlay — keeps text legible + on-palette */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(135deg, rgba(22,20,15,0.86) 0%, rgba(22,20,15,0.55) 45%, rgba(181,80,46,0.35) 100%)",
          }}
        />
        {/* subtle paper grain over the image */}
        <div
          className="absolute inset-0 opacity-30 mix-blend-overlay"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)'/%3E%3C/svg%3E\")",
          }}
        />

        {/* content */}
        <div className="relative flex h-full flex-col justify-between p-10 xl:p-14">
          {/* wordmark */}
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center gap-2.5"
          >
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/10 backdrop-blur-sm">
              <Feather className="h-4 w-4 text-white" />
            </div>
            <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-white/80">
              Field Notes
            </span>
          </motion.div>

          {/* rotating tagline */}
          <div className="max-w-xl">
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className="mb-3 font-mono text-[10px] uppercase tracking-[0.3em] text-white/60"
            >
              A daily work dispatch
            </motion.p>
            <div className="relative h-[5.5rem]">
              <AnimatePresence mode="wait">
                <motion.h2
                  key={tagIndex}
                  initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -16, filter: "blur(6px)" }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0 font-serif text-3xl leading-tight tracking-tight text-white xl:text-4xl"
                >
                  {TAGLINES[tagIndex]}
                </motion.h2>
              </AnimatePresence>
            </div>

            {/* tagline progress dots */}
            <div className="mt-4 flex items-center gap-1.5">
              {TAGLINES.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Show tagline ${i + 1}`}
                  onClick={() => setTagIndex(i)}
                  className={cn(
                    "h-1 rounded-full transition-all duration-300",
                    i === tagIndex
                      ? "w-6 bg-primary"
                      : "w-1.5 bg-white/30 hover:bg-white/50"
                  )}
                />
              ))}
            </div>
          </div>

          {/* feature highlights */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="grid max-w-xl grid-cols-1 gap-3 sm:grid-cols-3"
          >
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="rounded-xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-sm transition-colors hover:bg-white/10"
              >
                <f.icon className="mb-2 h-4 w-4 text-primary" />
                <p className="mb-0.5 font-serif text-sm text-white">
                  {f.title}
                </p>
                <p className="text-[11px] leading-relaxed text-white/60">
                  {f.body}
                </p>
              </div>
            ))}
          </motion.div>
        </div>
      </aside>

      {/* ----------------------------------------------------------------- */}
      {/* RIGHT — form panel                                                 */}
      {/* ----------------------------------------------------------------- */}
      <main className="relative flex flex-col">
        {/* top bar (mobile shows logo + theme) */}
        <div className="flex items-center justify-between px-6 py-5 sm:px-10 sm:py-6">
          <div className="flex items-center gap-2.5 lg:hidden">
            <div className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card text-primary">
              <Feather className="h-4 w-4" />
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
              Field Notes
            </span>
          </div>
          {/* desktop: spacer + theme toggle */}
          <div className="hidden lg:block" />
          <ThemeToggle />
        </div>

        {/* mobile hero band */}
        <div className="relative h-28 overflow-hidden lg:hidden">
          <img
            src="/login/hero.jpg"
            alt=""
            aria-hidden
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(22,20,15,0.3) 0%, rgba(22,20,15,0.75) 100%)",
            }}
          />
          <div className="relative flex h-full items-end px-6 pb-3">
            <p className="font-mono text-[9px] uppercase tracking-[0.3em] text-white/70">
              A daily work dispatch
            </p>
          </div>
        </div>

        {/* centered form */}
        <div className="flex flex-1 items-center justify-center px-6 py-10 sm:px-10">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-sm"
          >
            {/* heading */}
            <div className="mb-7">
              <h1 className="font-serif text-3xl leading-tight tracking-tight text-foreground sm:text-4xl">
                Welcome back.
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Sign in to pick up your dispatch where you left it.
              </p>
            </div>

            {/* form */}
            <form onSubmit={submit} className="flex flex-col gap-4">
              <Field label="Email">
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@work.com"
                  className="w-full rounded-lg border border-border bg-background/60 px-3.5 py-2.5 text-sm text-foreground transition-colors placeholder:text-muted-foreground/50 focus:border-primary/60 focus:outline-none focus:ring-2 focus:ring-ring/25"
                />
              </Field>

              <Field
                label="Password"
                right={
                  <button
                    type="button"
                    className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground transition-colors hover:text-primary"
                    onClick={() =>
                      toast({
                        title: "Demo mode",
                        description: "Use the demo credentials shown below.",
                      })
                    }
                  >
                    Forgot?
                  </button>
                }
              >
                <input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-border bg-background/60 px-3.5 py-2.5 text-sm text-foreground transition-colors placeholder:text-muted-foreground/50 focus:border-primary/60 focus:outline-none focus:ring-2 focus:ring-ring/25"
                />
              </Field>

              <button
                type="submit"
                disabled={loading}
                className="group mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-medium text-primary-foreground shadow-sm transition-all hover:brightness-105 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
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

              {/* demo creds */}
              <div className="mt-1 flex items-center gap-2 rounded-lg border border-dashed border-border bg-background/40 px-3 py-2.5">
                <CalendarRange className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <div className="flex-1 text-center">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    Demo · {DEMO_EMAIL} / {DEMO_PASSWORD}
                  </p>
                </div>
              </div>
            </form>

            {/* divider */}
            <div className="my-7 flex items-center gap-3">
              <span className="h-px flex-1 rule-line" />
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground/60">
                New here?
              </span>
              <span className="h-px flex-1 rule-line" />
            </div>

            {/* sign up cta (demo only) */}
            <p className="text-center text-sm text-muted-foreground">
              This is a private log.{" "}
              <button
                type="button"
                onClick={() =>
                  toast({
                    title: "Demo mode",
                    description: "Use the demo credentials to explore.",
                  })
                }
                className="font-medium text-primary hover:underline"
              >
                Request access
              </button>
            </p>
          </motion.div>
        </div>

        {/* footer */}
        <div className="border-t border-border/60 px-6 py-4 sm:px-10">
          <div className="flex flex-col items-center justify-between gap-1.5 text-center sm:flex-row sm:text-left">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground/70">
              Built for Supabase + Cloudflare
            </p>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground/50">
              © {new Date().getFullYear()} Field Notes
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

function Field({
  label,
  right,
  children,
}: {
  label: string;
  right?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <label
          htmlFor={label.toLowerCase()}
          className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground"
        >
          {label}
        </label>
        {right}
      </div>
      {children}
    </div>
  );
}
