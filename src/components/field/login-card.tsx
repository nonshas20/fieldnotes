"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Loader2,
  Feather,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  FolderKanban,
  User as UserIcon,
  Mail,
  Lock,
} from "lucide-react";
import { ThemeToggle } from "./theme-toggle";
import { useToast } from "@/hooks/use-toast";

// --- marketing copy (shared between sign-in and sign-up) ------------------

const SIGNIN_TAGLINES = [
  "Log what you shipped. Read your week back as a story.",
  "Small notes, compounded into a record worth keeping.",
  "The dispatch for the work that actually got done.",
  "Tag it by project. Filter the noise. See the arc.",
];

const SIGNUP_TAGLINES = [
  "Start a dispatch worth reading back.",
  "Your work, recorded with the care it deserves.",
  "Begin the habit. One entry at a time.",
  "A field notebook for the work that matters.",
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

// --- shared shell ----------------------------------------------------------

type Mode = "signin" | "signup";

export function LoginCard({
  initialMode = "signin",
  onBack,
}: {
  initialMode?: Mode;
  onBack?: () => void;
}) {
  const [mode, setMode] = React.useState<Mode>(initialMode);

  const taglines = mode === "signup" ? SIGNUP_TAGLINES : SIGNIN_TAGLINES;
  const [tagIndex, setTagIndex] = React.useState(0);

  // Reset tagline rotation when mode changes.
  React.useEffect(() => {
    setTagIndex(0);
  }, [mode]);

  React.useEffect(() => {
    const id = setInterval(
      () => setTagIndex((i) => (i + 1) % taglines.length),
      4500
    );
    return () => clearInterval(id);
  }, [taglines]);

  return (
    <div className="relative z-10 grid min-h-screen grid-cols-1 lg:grid-cols-[1.15fr_1fr]">
      {/* LEFT — immersive hero panel */}
      <HeroPanel taglines={taglines} tagIndex={tagIndex} setTagIndex={setTagIndex} />

      {/* RIGHT — form panel */}
      <main className="relative flex flex-col">
        {/* top bar */}
        <div className="flex items-center justify-between px-6 py-5 sm:px-10 sm:py-6">
          <div className="flex items-center gap-2.5 lg:hidden">
            <div className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card text-primary">
              <Feather className="h-4 w-4" />
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
              Field Notes
            </span>
          </div>
          <div className="hidden lg:block" />
          <div className="flex items-center gap-1.5">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card/60 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Back</span>
              </button>
            )}
            <ThemeToggle />
          </div>
        </div>

        {/* mobile hero band */}
        <div className="relative h-24 overflow-hidden lg:hidden">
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
        </div>

        {/* centered form area — AnimatePresence cross-fades between modes */}
        <div className="flex flex-1 items-center justify-center px-6 py-8 sm:px-10 sm:py-10">
          <div className="w-full max-w-sm">
            <AnimatePresence mode="wait">
              {mode === "signin" ? (
                <SignInForm key="signin" onSwitchToSignUp={() => setMode("signup")} />
              ) : (
                <SignUpForm key="signup" onSwitchToSignIn={() => setMode("signin")} />
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* footer */}
        <div className="border-t border-border/60 px-6 py-4 sm:px-10">
          <div className="flex items-center justify-center text-center">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground/50">
              © {new Date().getFullYear()} Field Notes
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

// --- hero panel (left) -----------------------------------------------------

function HeroPanel({
  taglines,
  tagIndex,
  setTagIndex,
}: {
  taglines: string[];
  tagIndex: number;
  setTagIndex: (i: number) => void;
}) {
  return (
    <aside className="relative hidden overflow-hidden lg:block">
      <img
        src="/login/hero.jpg"
        alt="A warm minimalist desk with an open notebook and coffee"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(135deg, rgba(22,20,15,0.86) 0%, rgba(22,20,15,0.55) 45%, rgba(181,80,46,0.35) 100%)",
        }}
      />
      <div
        className="absolute inset-0 opacity-30 mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />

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
                key={`${taglines}-${tagIndex}`}
                initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -16, filter: "blur(6px)" }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0 font-serif text-3xl leading-tight tracking-tight text-white xl:text-4xl"
              >
                {taglines[tagIndex]}
              </motion.h2>
            </AnimatePresence>
          </div>

          {/* progress dots */}
          <div className="mt-4 flex items-center gap-1.5">
            {taglines.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Show tagline ${i + 1}`}
                onClick={() => setTagIndex(i)}
                className={
                  "h-1 rounded-full transition-all duration-300 " +
                  (i === tagIndex
                    ? "w-6 bg-primary"
                    : "w-1.5 bg-white/30 hover:bg-white/50")
                }
              />
            ))}
          </div>
        </div>

        {/* features */}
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
              <p className="mb-0.5 font-serif text-sm text-white">{f.title}</p>
              <p className="text-[11px] leading-relaxed text-white/60">{f.body}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </aside>
  );
}

// --- sign-in form ---------------------------------------------------------

function SignInForm({ onSwitchToSignUp }: { onSwitchToSignUp: () => void }) {
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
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
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="mb-7">
        <h1 className="font-serif text-3xl leading-tight tracking-tight text-foreground sm:text-4xl">
          Welcome back.
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Sign in to pick up your dispatch where you left it.
        </p>
      </div>

      <form onSubmit={submit} className="flex flex-col gap-4">
        <Field label="Email" icon={Mail}>
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@work.com"
            className="auth-input"
          />
        </Field>

        <Field
          label="Password"
          icon={Lock}
          right={
            <button
              type="button"
              className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground transition-colors hover:text-primary"
              onClick={() =>
                toast({
                  title: "Reset password",
                  description: "Password reset isn't available in this build.",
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
            className="auth-input"
          />
        </Field>

        <SubmitButton loading={loading} label="Sign in" />
      </form>

      <SwitchPrompt
        question="New to Field Notes?"
        action="Create an account"
        onClick={onSwitchToSignUp}
      />
    </motion.div>
  );
}

// --- sign-up form ---------------------------------------------------------

function SignUpForm({ onSwitchToSignIn }: { onSwitchToSignIn: () => void }) {
  const router = useRouter();
  const { toast } = useToast();
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        user?: { email: string; name: string };
        error?: string;
      };
      if (!res.ok || !data.user) {
        toast({
          title: "Couldn't create account",
          description: data.error ?? "Try again.",
          variant: "destructive",
        });
        setLoading(false);
        return;
      }
      toast({
        title: `Welcome, ${data.user.name}.`,
        description: "Your dispatch is ready.",
      });
      router.refresh();
    } catch {
      toast({
        title: "Couldn't create account",
        description: "Something went wrong. Try again.",
        variant: "destructive",
      });
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="mb-7">
        <h1 className="font-serif text-3xl leading-tight tracking-tight text-foreground sm:text-4xl">
          Start your dispatch.
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Create an account to log what you ship, meet, fix, and learn.
        </p>
      </div>

      <form onSubmit={submit} className="flex flex-col gap-4">
        <Field label="Name" icon={UserIcon}>
          <input
            id="name"
            type="text"
            autoComplete="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="auth-input"
          />
        </Field>

        <Field label="Email" icon={Mail}>
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@work.com"
            className="auth-input"
          />
        </Field>

        <Field label="Password" icon={Lock}>
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters"
            className="auth-input"
          />
        </Field>

        <SubmitButton loading={loading} label="Create account" />
      </form>

      <SwitchPrompt
        question="Already have an account?"
        action="Sign in"
        onClick={onSwitchToSignIn}
      />
    </motion.div>
  );
}

// --- small shared pieces --------------------------------------------------

function Field({
  label,
  icon: Icon,
  right,
  children,
}: {
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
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
      <div className="relative">
        {Icon && (
          <Icon className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground/60" />
        )}
        <div className="[&_.auth-input]:pl-9">{children}</div>
      </div>
    </div>
  );
}

function SubmitButton({ loading, label }: { loading: boolean; label: string }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="group mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-medium text-primary-foreground shadow-sm transition-all hover:brightness-105 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <>
          {label}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </>
      )}
    </button>
  );
}

function SwitchPrompt({
  question,
  action,
  onClick,
}: {
  question: string;
  action: string;
  onClick: () => void;
}) {
  return (
    <>
      <div className="mt-8 flex items-center gap-3">
        <span className="h-px flex-1 rule-line" />
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground/60">
          {question}
        </span>
        <span className="h-px flex-1 rule-line" />
      </div>
      <p className="mt-4 text-center text-sm text-muted-foreground">
        <button
          type="button"
          onClick={onClick}
          className="font-medium text-primary hover:underline focus-visible:outline-none focus-visible:underline"
        >
          {action}
        </button>
      </p>
    </>
  );
}
