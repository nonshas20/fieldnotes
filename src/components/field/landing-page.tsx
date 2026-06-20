"use client";

import * as React from "react";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import {
  Feather,
  Sparkles,
  FolderKanban,
  Wand2,
  ArrowRight,
  TrendingUp,
  Clock,
  Layers,
  Check,
  X,
  ChevronDown,
  Quote,
  Github,
  GitCommit,
  Zap,
} from "lucide-react";
import { LandingNav, LandingFooter } from "./landing-nav";
import { ScrollProgress, SectionLabel } from "./landing-primitives";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

// --- content data ----------------------------------------------------------

const FEATURES = [
  {
    icon: Feather,
    title: "Tactile logging",
    body: "A composer that feels like a real notebook — auto-grow text, focus pips, category chips. ⌘+⏎ to log.",
    screenshot: "/landing/app-dashboard.png",
    badge: "The composer",
  },
  {
    icon: FolderKanban,
    title: "Project tracking",
    body: "Tag every entry by project. Filter the dispatch by what you worked on. Six earthy color tags to stay organized.",
    screenshot: "/landing/app-projects.png",
    badge: "Projects",
  },
  {
    icon: Sparkles,
    title: "AI dispatch",
    body: "Generate an editorial summary of any date range — headline, themes, highlights, project notes, and an outlook.",
    screenshot: "/landing/app-report.png",
    badge: "AI Report",
  },
];

const COMPARISON = [
  {
    feature: "Built for work logging",
    fieldNotes: true,
    notes: "partial",
    spreadsheet: false,
    sticky: false,
  },
  {
    feature: "Project tagging + filtering",
    fieldNotes: true,
    notes: false,
    spreadsheet: "manual",
    sticky: false,
  },
  {
    feature: "Focus & energy tracking",
    fieldNotes: true,
    notes: false,
    spreadsheet: false,
    sticky: false,
  },
  {
    feature: "AI summary of any date range",
    fieldNotes: true,
    notes: false,
    spreadsheet: false,
    sticky: false,
  },
  {
    feature: "AI draft enhancement",
    fieldNotes: true,
    notes: false,
    spreadsheet: false,
    sticky: false,
  },
  {
    feature: "Read your week as a story",
    fieldNotes: true,
    notes: false,
    spreadsheet: false,
    sticky: false,
  },
  {
    feature: "Streaks & weekly stats",
    fieldNotes: true,
    notes: false,
    spreadsheet: "manual",
    sticky: false,
  },
];

const TESTIMONIALS = [
  {
    quote:
      "I've tried every productivity app under the sun. Field Notes is the first one that feels like it was built for the work I actually do — not for someone's idea of a 'knowledge worker'.",
    name: "Maya Chen",
    role: "Engineering Manager",
    avatar: "/landing/avatar-1.jpg",
  },
  {
    quote:
      "The AI report is the killer feature. Every Friday I generate a summary of my week and drop it into my 1:1 doc. My manager thinks I'm incredibly organized.",
    name: "David Okonkwo",
    role: "Senior DevOps Engineer",
    avatar: "/landing/avatar-2.jpg",
  },
  {
    quote:
      "It's the little things — the focus pips, the category colors, the way an entry feels like a real notebook page. I actually want to log my work now.",
    name: "Priya Sharma",
    role: "Product Designer",
    avatar: "/landing/avatar-3.jpg",
  },
];

const FAQS = [
  {
    q: "Is Field Notes free?",
    a: "Field Notes is free during beta. You can log unlimited entries, create unlimited projects, and generate AI reports at no cost. Paid plans for teams may come later, but your individual log will always have a free tier.",
  },
  {
    q: "Where is my data stored?",
    a: "Your entries and projects live in a database that only you can access through your signed-in session. The app is built to deploy on Supabase (Postgres) with row-level security, so your data is isolated per user.",
  },
  {
    q: "How does the AI work?",
    a: "Field Notes uses OpenRouter to power two features: Enhance (polishes a rough draft into a clean 2-3 sentence note) and the AI Dispatch (generates an editorial summary of any date range). Your entries are sent to the model only when you trigger these features — never on a schedule.",
  },
  {
    q: "Can I use it for standup notes or weekly reviews?",
    a: "Absolutely — that's the sweet spot. Log entries as you go, then generate an AI report for the week (or the day) and paste it into your standup doc, 1:1 notes, or weekly review. Many users do exactly this.",
  },
  {
    q: "Does it work on mobile?",
    a: "Yes. Field Notes is fully responsive — the composer, entry list, stats, and AI report all work on phone-sized screens. There's no native app; it's a web app that installs cleanly to your home screen.",
  },
  {
    q: "Can I self-host it?",
    a: "The app is built on Next.js, Prisma, and standard web APIs, and ships with a full deployment guide for Supabase + Cloudflare. You're welcome to self-host — the data model and API are intentionally simple.",
  },
  {
    q: "How does the GitHub integration work?",
    a: "Connect a repo and Field Notes gives you a webhook URL plus a shared secret. Every push event GitHub sends is verified with an HMAC-SHA256 signature, so only GitHub can write to your log. Each commit becomes a Shipped entry tagged to the right project, with links back to the commit on github.com. Deliveries are deduplicated by ID, so a retried webhook never creates a duplicate entry.",
  },
];

const TECH_BADGES = [
  "Next.js 16",
  "TypeScript",
  "Supabase",
  "Cloudflare",
  "Prisma",
  "Tailwind CSS",
];

// --- main page -------------------------------------------------------------

export function LandingPage({ onGetStarted }: { onGetStarted: () => void }) {
  return (
    <div id="top" className="relative min-h-screen overflow-x-hidden">
      <ScrollProgress />
      <LandingNav onGetStarted={onGetStarted} />
      <Hero onGetStarted={onGetStarted} />
      <TechStrip />
      <Marquee />
      <Features />
      <Comparison />
      <Testimonials />
      <HowItWorks />
      <AISection />
      <GithubSection onGetStarted={onGetStarted} />
      <FAQ />
      <FinalCTA onGetStarted={onGetStarted} />
      <LandingFooter onGetStarted={onGetStarted} columns />
    </div>
  );
}

// --- HERO (refined) --------------------------------------------------------

function Hero({ onGetStarted }: { onGetStarted: () => void }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const opacity = useTransform(scrollYProgress, [0, 0.85], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.85], [1, 0.95]);

  return (
    <section
      ref={ref}
      className="relative flex min-h-screen items-center justify-center overflow-hidden pt-24 pb-16"
    >
      {/* background */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div
          className="absolute left-1/2 top-1/4 h-[520px] w-[760px] -translate-x-1/2 rounded-full opacity-[0.08] blur-[110px]"
          style={{ backgroundColor: "var(--color-primary)" }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 80% 50% at 50% 0%, color-mix(in oklch, var(--color-primary) 9%, transparent), transparent)",
          }}
        />
        {/* subtle grid */}
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              "linear-gradient(var(--color-foreground) 1px, transparent 1px), linear-gradient(90deg, var(--color-foreground) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
            maskImage:
              "radial-gradient(ellipse 70% 60% at 50% 40%, black, transparent)",
          }}
        />
      </div>

      <motion.div
        style={{ y, opacity, scale }}
        className="relative mx-auto flex max-w-4xl flex-col items-center px-4 py-12 text-center sm:px-6"
      >
        {/* badge */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="mb-8 inline-flex items-center gap-2 rounded-full border border-border/60 bg-card/50 px-3 py-1 backdrop-blur-sm"
        >
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary" />
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            Free during beta
          </span>
        </motion.div>

        {/* headline */}
        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.08, ease: EASE }}
          className="font-serif text-5xl leading-[1.02] tracking-tight text-foreground sm:text-6xl lg:text-7xl"
        >
          Log the work
          <br />
          <span className="text-primary">that actually got done.</span>
        </motion.h1>

        {/* subhead */}
        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.18, ease: EASE }}
          className="mt-7 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg"
        >
          A considered daily log for the work you ship. Log accomplishments,
          tag them by project, and read your week back as an editorial spread —
          with AI summaries that actually sound like you.
        </motion.p>

        {/* CTAs — distinct primary / secondary */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.28, ease: EASE }}
          className="mt-10 flex flex-col items-center gap-3 sm:flex-row"
        >
          <button
            type="button"
            onClick={onGetStarted}
            className="group inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground shadow-lg shadow-primary/25 transition-all hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]"
          >
            Start your dispatch
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </button>
          <a
            href="#features"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-background/40 px-6 py-3 text-sm font-medium text-foreground backdrop-blur-sm transition-all hover:border-foreground/30 hover:bg-card/60"
          >
            See it in action
          </a>
        </motion.div>

        {/* screenshot with more breathing room */}
        <motion.div
          initial={{ opacity: 0, y: 48 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.4, ease: EASE }}
          className="mt-20 w-full max-w-4xl"
        >
          <AppMockup src="/landing/app-dashboard.png" alt="Field Notes dashboard" />
        </motion.div>
      </motion.div>
    </section>
  );
}

/** Glass-framed app screenshot with glow + hover tilt. */
function AppMockup({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="group relative">
      <div
        aria-hidden
        className="absolute -inset-4 rounded-3xl opacity-20 blur-2xl transition-opacity duration-500 group-hover:opacity-30"
        style={{ backgroundColor: "var(--color-primary)" }}
      />
      <div className="relative overflow-hidden rounded-2xl border border-border/70 bg-card/80 p-2 shadow-2xl backdrop-blur-md transition-transform duration-300 group-hover:-translate-y-1">
        <div className="flex items-center gap-1.5 px-2 py-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-destructive/40" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500/40" />
          <span className="h-2.5 w-2.5 rounded-full bg-green-500/40" />
        </div>
        <img src={src} alt={alt} className="w-full rounded-lg" loading="lazy" />
      </div>
    </div>
  );
}

// --- TECH STRIP ------------------------------------------------------------

function TechStrip() {
  return (
    <section className="border-y border-border/40 bg-card/20 py-6">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <p className="mb-4 text-center font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground/60">
          Built with a modern stack
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          {TECH_BADGES.map((t) => (
            <span
              key={t}
              className="font-mono text-xs text-muted-foreground/70"
            >
              {t}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

// --- MARQUEE (enriched) ----------------------------------------------------

const MARQUEE_ITEMS = [
  "Shipped",
  "Met",
  "Planned",
  "Reviewed",
  "Learned",
  "Fixed",
  "Led",
  "Other",
];

function Marquee() {
  return (
    <section className="overflow-hidden border-b border-border/40 bg-background/40 py-6">
      <div className="flex overflow-hidden">
        <motion.div
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 32, repeat: Infinity, ease: "linear" }}
          className="flex shrink-0 items-center gap-10 pr-10"
        >
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((text, i) => (
            <div key={i} className="flex items-center gap-3">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              <span className="font-serif text-2xl text-muted-foreground/70 whitespace-nowrap">
                {text}
              </span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

// --- FEATURES --------------------------------------------------------------

function Features() {
  return (
    <section id="features" className="mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-32">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6, ease: EASE }}
        className="mx-auto max-w-2xl text-center"
      >
        <SectionLabel index="01" className="justify-center">
          Features
        </SectionLabel>
        <h2 className="mt-4 font-serif text-4xl tracking-tight text-foreground sm:text-5xl">
          Built for the work you do.
        </h2>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">
          Every part of Field Notes is designed to feel considered — from the
          composer to the command palette to the AI summaries.
        </p>
      </motion.div>

      <div className="mt-20 flex flex-col gap-28">
        {FEATURES.map((f, i) => (
          <FeatureRow key={f.title} feature={f} index={i} />
        ))}
      </div>
    </section>
  );
}

function FeatureRow({
  feature,
  index,
}: {
  feature: (typeof FEATURES)[number];
  index: number;
}) {
  const reversed = index % 2 === 1;
  return (
    <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-20">
      <motion.div
        initial={{ opacity: 0, x: reversed ? 30 : -30 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.7, ease: EASE }}
        className={cn("flex flex-col gap-5", reversed && "lg:order-2")}
      >
        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-border/60 bg-card/50 px-3 py-1">
          <feature.icon className="h-3.5 w-3.5 text-primary" />
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            {feature.badge}
          </span>
        </div>
        <h3 className="font-serif text-3xl tracking-tight text-foreground sm:text-4xl">
          {feature.title}
        </h3>
        <p className="max-w-md text-base leading-relaxed text-muted-foreground">
          {feature.body}
        </p>
        <ul className="mt-2 flex flex-col gap-2">
          {getFeaturePoints(feature.title).map((point) => (
            <li key={point} className="flex items-start gap-2 text-sm text-foreground/80">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
              {point}
            </li>
          ))}
        </ul>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: reversed ? -30 : 30, scale: 0.96 }}
        whileInView={{ opacity: 1, x: 0, scale: 1 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.7, ease: EASE }}
        className={cn(reversed && "lg:order-1")}
      >
        <AppMockup src={feature.screenshot} alt={feature.title} />
      </motion.div>
    </div>
  );
}

function getFeaturePoints(title: string): string[] {
  switch (title) {
    case "Tactile logging":
      return [
        "8 categories: Shipped, Met, Planned, Reviewed, Learned, Fixed, Led, Other",
        "1–5 focus pips to mark your energy",
        "AI Enhance polishes rough drafts into rich notes",
        "⌘K command palette for everything",
      ];
    case "Project tracking":
      return [
        "Six earthy project colors",
        "Filter the dispatch by any project",
        "Per-project entry counts",
        "Archive projects without losing history",
      ];
    case "AI dispatch":
      return [
        "Editorial headline + summary",
        "Recurring themes, surfaced automatically",
        "Per-project notes and an outlook",
        "Any date range — today, 7 days, 30 days, custom",
      ];
    default:
      return [];
  }
}

// --- COMPARISON ------------------------------------------------------------

function Comparison() {
  return (
    <section className="relative overflow-hidden border-y border-border/40 bg-card/20 py-24 sm:py-32">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, ease: EASE }}
          className="mx-auto max-w-2xl text-center"
        >
          <SectionLabel index="02" className="justify-center">
            Why Field Notes
          </SectionLabel>
          <h2 className="mt-4 font-serif text-4xl tracking-tight text-foreground sm:text-5xl">
            Not another notes app.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            Spreadsheets get messy. Sticky notes disappear. Generic notes apps
            don't understand your work. Field Notes is built specifically for
            logging what you ship.
          </p>
        </motion.div>

        {/* comparison table */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.7, ease: EASE }}
          className="mt-14 overflow-x-auto"
        >
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="py-3 pr-4 text-left font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground">
                  Feature
                </th>
                <th className="px-3 py-3 text-center">
                  <span className="font-serif text-base text-primary">Field Notes</span>
                </th>
                <th className="px-3 py-3 text-center font-mono text-[11px] uppercase tracking-wide text-muted-foreground">
                  Notes app
                </th>
                <th className="px-3 py-3 text-center font-mono text-[11px] uppercase tracking-wide text-muted-foreground">
                  Spreadsheet
                </th>
                <th className="px-3 py-3 pl-4 text-center font-mono text-[11px] uppercase tracking-wide text-muted-foreground">
                  Sticky note
                </th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON.map((row, i) => (
                <motion.tr
                  key={row.feature}
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.05 }}
                  className="border-b border-border/50"
                >
                  <td className="py-3 pr-4 text-left text-foreground/90">
                    {row.feature}
                  </td>
                  <td className="px-3 py-3 text-center">
                    <Cell value={row.fieldNotes} highlight />
                  </td>
                  <td className="px-3 py-3 text-center">
                    <Cell value={row.notes} />
                  </td>
                  <td className="px-3 py-3 text-center">
                    <Cell value={row.spreadsheet} />
                  </td>
                  <td className="px-3 py-3 pl-4 text-center">
                    <Cell value={row.sticky} />
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      </div>
    </section>
  );
}

function Cell({
  value,
  highlight,
}: {
  value: boolean | "partial" | "manual";
  highlight?: boolean;
}) {
  if (value === true) {
    return (
      <span
        className={cn(
          "inline-flex h-6 w-6 items-center justify-center rounded-full",
          highlight
            ? "bg-primary/15 text-primary"
            : "bg-muted text-muted-foreground"
        )}
      >
        <Check className="h-3.5 w-3.5" />
      </span>
    );
  }
  if (value === "partial" || value === "manual") {
    return (
      <span className="font-mono text-[10px] uppercase tracking-wide text-muted-foreground/60">
        {value}
      </span>
    );
  }
  return (
    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full text-muted-foreground/30">
      <X className="h-3.5 w-3.5" />
    </span>
  );
}

// --- TESTIMONIALS ----------------------------------------------------------

function Testimonials() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-32">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6, ease: EASE }}
        className="mx-auto max-w-2xl text-center"
      >
        <SectionLabel index="03" className="justify-center">
          From the field
        </SectionLabel>
        <h2 className="mt-4 font-serif text-4xl tracking-tight text-foreground sm:text-5xl">
          Loved by people who ship.
        </h2>
      </motion.div>

      <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-3">
        {TESTIMONIALS.map((t, i) => (
          <motion.figure
            key={t.name}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.6, delay: i * 0.12, ease: EASE }}
            className="relative flex flex-col gap-5 rounded-2xl border border-border/60 bg-card/50 p-6 backdrop-blur-sm transition-colors hover:border-foreground/20"
          >
            <Quote className="h-6 w-6 text-primary/30" />
            <blockquote className="flex-1 font-serif text-base leading-relaxed text-foreground/90">
              {t.quote}
            </blockquote>
            <figcaption className="flex items-center gap-3">
              <img
                src={t.avatar}
                alt={t.name}
                className="h-10 w-10 rounded-full border border-border object-cover"
              />
              <div>
                <p className="text-sm font-medium text-foreground">{t.name}</p>
                <p className="font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
                  {t.role}
                </p>
              </div>
            </figcaption>
          </motion.figure>
        ))}
      </div>
    </section>
  );
}

// --- HOW IT WORKS ----------------------------------------------------------

function HowItWorks() {
  const steps = [
    {
      n: "01",
      title: "Log what you did",
      body: "Open the composer, type a rough note, pick a category and project. Hit ⌘+⏎ or click Log it. Optionally Enhance with AI.",
      icon: Feather,
    },
    {
      n: "02",
      title: "Tag and filter",
      body: "Every entry belongs to a project. Filter the dispatch by project to see exactly what you worked on across each thread.",
      icon: FolderKanban,
    },
    {
      n: "03",
      title: "Read it back",
      body: "Open the AI Report, pick a date range, and get an editorial summary of your week — themes, highlights, and an outlook.",
      icon: Sparkles,
    },
  ];

  return (
    <section className="relative overflow-hidden border-y border-border/40 bg-card/20 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, ease: EASE }}
          className="mx-auto max-w-2xl text-center"
        >
          <SectionLabel index="04" className="justify-center">
            How it works
          </SectionLabel>
          <h2 className="mt-4 font-serif text-4xl tracking-tight text-foreground sm:text-5xl">
            Three steps. One habit.
          </h2>
        </motion.div>

        <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-3">
          {steps.map((s, i) => (
            <motion.div
              key={s.n}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.6, delay: i * 0.12, ease: EASE }}
              className="group relative overflow-hidden rounded-2xl border border-border/60 bg-card/50 p-6 backdrop-blur-sm transition-colors hover:border-foreground/20"
            >
              <div
                aria-hidden
                className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-[0.05] blur-2xl transition-opacity group-hover:opacity-[0.1]"
                style={{ backgroundColor: "var(--color-primary)" }}
              />
              <div className="flex items-center justify-between">
                <s.icon className="h-5 w-5 text-primary" />
                <span className="font-serif text-3xl text-muted-foreground/30 tabular-nums">
                  {s.n}
                </span>
              </div>
              <h3 className="mt-4 font-serif text-xl text-foreground">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {s.body}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// --- AI SECTION ------------------------------------------------------------

function AISection() {
  const items = [
    {
      icon: Wand2,
      title: "Enhance",
      body: "Type a rough note, click Enhance, and get a polished 2-3 sentence entry that adds context and impact.",
    },
    {
      icon: Sparkles,
      title: "Dispatch summary",
      body: "Generate an editorial summary of any date range — headline, themes, highlights, project notes, and an outlook.",
    },
    {
      icon: TrendingUp,
      title: "Themes & patterns",
      body: "The AI surfaces recurring themes across your week so you can see the arc of your work, not just the list.",
    },
  ];

  return (
    <section id="ai" className="mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-32">
      <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, ease: EASE }}
          className="flex flex-col gap-6"
        >
          <div>
            <SectionLabel index="05">AI, built in</SectionLabel>
            <h2 className="mt-4 font-serif text-4xl tracking-tight text-foreground sm:text-5xl">
              Your work, read back
              <br />
              <span className="text-primary">like an editor wrote it.</span>
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
              Field Notes uses AI to do the tedious work — polishing your rough
              drafts and summarizing your week — so you can focus on the work
              itself.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            {items.map((it, i) => (
              <motion.div
                key={it.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.5, delay: i * 0.1, ease: EASE }}
                className="flex gap-3 rounded-xl border border-border/60 bg-card/40 p-4 backdrop-blur-sm transition-colors hover:border-foreground/20"
              >
                <div className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-primary/20 bg-primary/5">
                  <it.icon className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="font-serif text-base text-foreground">{it.title}</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
                    {it.body}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 30, scale: 0.96 }}
          whileInView={{ opacity: 1, x: 0, scale: 1 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, ease: EASE }}
        >
          <AppMockup src="/landing/app-report.png" alt="AI-generated report" />
        </motion.div>
      </div>
    </section>
  );
}

// --- GITHUB SECTION --------------------------------------------------------

function GithubSection({ onGetStarted }: { onGetStarted: () => void }) {
  const commits = [
    "feat: add login page with OAuth",
    "fix: timezone offset in date picker",
    "refactor: clean up search utilities",
  ];
  const steps = [
    {
      n: "01",
      title: "Connect your repo",
      body: "Drop the webhook URL into your repo settings along with a shared secret. We verify every delivery with HMAC-SHA256.",
    },
    {
      n: "02",
      title: "Push as usual",
      body: "Push to main. GitHub fires a push event to Field Notes — no action required on your end, no browser tab to keep open.",
    },
    {
      n: "03",
      title: "It logs itself",
      body: "A Shipped entry appears with the commit messages, links back to each commit on github.com, and the right project tagged.",
    },
  ];
  const features = [
    "HMAC signature verification",
    "Repo → project auto-tagging",
    "Dedup by delivery ID",
    "Works with any GitHub repo",
  ];

  return (
    <section className="border-y border-border/40 bg-card/20 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, ease: EASE }}
          className="mx-auto max-w-2xl text-center"
        >
          <SectionLabel index="06" className="justify-center">
            GitHub integration
          </SectionLabel>
          <h2 className="mt-4 font-serif text-4xl tracking-tight text-foreground sm:text-5xl">
            Your commits,{" "}
            <span className="text-primary">logged automatically.</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            Connect a GitHub repo and every push creates an entry for you —
            tagged to the right project, with the commit messages and a link
            back to each commit. No copy-paste, no “did I ship that on
            Tuesday?”.
          </p>
        </motion.div>

        <div className="mt-16 grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16 lg:items-start">
          {/* LEFT: visual flow — git push → entry */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.7, ease: EASE }}
            className="flex flex-col gap-3"
          >
            {/* git push card */}
            <div className="rounded-xl border border-border/70 bg-card/70 p-4 shadow-sm backdrop-blur-sm">
              <div className="mb-3 flex items-center gap-2">
                <Github className="h-3.5 w-3.5 text-foreground/80" />
                <span className="font-mono text-[11px] text-foreground/80">
                  git push origin main
                </span>
              </div>
              <div className="flex flex-col gap-1.5">
                {commits.map((c, i) => (
                  <motion.div
                    key={c}
                    initial={{ opacity: 0, x: -8 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{
                      duration: 0.4,
                      delay: 0.2 + i * 0.1,
                      ease: EASE,
                    }}
                    className="flex items-center gap-2 rounded-lg border border-border/50 bg-background/40 px-2.5 py-1.5"
                  >
                    <GitCommit className="h-3 w-3 shrink-0 text-muted-foreground" />
                    <span className="truncate font-mono text-[11px] text-foreground/80">
                      {c}
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* animated connector */}
            <div className="flex flex-col items-center gap-1 py-1">
              <span className="h-4 w-px bg-border" aria-hidden />
              <motion.span
                initial={{ scale: 0.6, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: 0.5, ease: EASE }}
                className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-primary/30 bg-primary/10 text-primary"
              >
                <Zap className="h-3.5 w-3.5" />
              </motion.span>
              <span className="h-4 w-px bg-border" aria-hidden />
            </div>

            {/* Field Notes entry card */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, delay: 0.6, ease: EASE }}
              className="relative overflow-hidden rounded-xl border border-border bg-card p-4 pl-5 shadow-sm"
            >
              <span
                aria-hidden
                className="absolute left-0 top-0 h-full w-1"
                style={{ backgroundColor: "var(--cat-shipped)" }}
              />
              <div className="mb-1 flex flex-wrap items-center gap-2">
                <span
                  className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider"
                  style={{ color: "var(--cat-shipped)" }}
                >
                  <span aria-hidden>◆</span>
                  Shipped
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/50 px-2 py-0.5 font-mono uppercase tracking-wide text-[10px]">
                  <span
                    aria-hidden
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: "var(--proj-brick)" }}
                  />
                  <span className="text-muted-foreground">intranet-app</span>
                </span>
              </div>
              <h3 className="font-serif text-lg leading-snug text-foreground">
                Shipped 3 commits to intranet-app
              </h3>
              <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                {commits.join("\n")}
              </p>
              <p className="mt-2.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground/70">
                Auto-logged from GitHub · just now
              </p>
            </motion.div>
          </motion.div>

          {/* RIGHT: steps + checklist + CTA */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.7, ease: EASE }}
            className="flex flex-col gap-8"
          >
            {/* numbered steps with connecting line */}
            <div className="relative flex flex-col gap-6 pl-8">
              <span
                aria-hidden
                className="absolute left-[11px] top-3 bottom-3 w-px bg-border"
              />
              {steps.map((s, i) => (
                <motion.div
                  key={s.n}
                  initial={{ opacity: 0, x: 12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.5, delay: i * 0.12, ease: EASE }}
                  className="relative"
                >
                  <span
                    aria-hidden
                    className="absolute -left-8 top-0 inline-flex h-6 w-6 items-center justify-center rounded-full border border-primary/30 bg-background font-mono text-[10px] tabular-nums text-primary"
                  >
                    {s.n}
                  </span>
                  <h3 className="font-serif text-lg text-foreground">
                    {s.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {s.body}
                  </p>
                </motion.div>
              ))}
            </div>

            {/* feature checklist */}
            <motion.ul
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, ease: EASE }}
              className="flex flex-col gap-2"
            >
              {features.map((f) => (
                <li
                  key={f}
                  className="flex items-start gap-2 text-sm text-foreground/80"
                >
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                  {f}
                </li>
              ))}
            </motion.ul>

            {/* CTA */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, ease: EASE }}
            >
              <button
                type="button"
                onClick={onGetStarted}
                className="group inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground shadow-lg shadow-primary/25 transition-all hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                <Github className="h-4 w-4" />
                Connect your repo
              </button>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

// --- FAQ -------------------------------------------------------------------

function FAQ() {
  const [open, setOpen] = React.useState<number | null>(0);
  return (
    <section className="mx-auto max-w-3xl px-4 py-24 sm:px-6 sm:py-32">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6, ease: EASE }}
        className="text-center"
      >
        <SectionLabel index="07" className="justify-center">
          FAQ
        </SectionLabel>
        <h2 className="mt-4 font-serif text-4xl tracking-tight text-foreground sm:text-5xl">
          Questions, answered.
        </h2>
      </motion.div>

      <div className="mt-12 flex flex-col gap-2">
        {FAQS.map((f, i) => {
          const isOpen = open === i;
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.4, delay: i * 0.05, ease: EASE }}
              className="overflow-hidden rounded-xl border border-border/60 bg-card/40"
            >
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
              >
                <span className="font-serif text-base text-foreground">{f.q}</span>
                <ChevronDown
                  className={cn(
                    "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200",
                    isOpen && "rotate-180"
                  )}
                />
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: EASE }}
                    className="overflow-hidden"
                  >
                    <p className="px-5 pb-4 text-sm leading-relaxed text-muted-foreground">
                      {f.a}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}

// --- FINAL CTA -------------------------------------------------------------

function FinalCTA({ onGetStarted }: { onGetStarted: () => void }) {
  return (
    <section className="relative overflow-hidden px-4 py-24 sm:px-6 sm:py-32">
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 h-[400px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-[0.08] blur-[80px]"
        style={{ backgroundColor: "var(--color-primary)" }}
      />
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.7, ease: EASE }}
        className="relative mx-auto max-w-2xl text-center"
      >
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-3 py-1">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" />
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
            Free during beta
          </span>
        </div>
        <h2 className="font-serif text-4xl tracking-tight text-foreground sm:text-5xl lg:text-6xl">
          A blank page
          <br />
          <span className="text-primary">worth filling.</span>
        </h2>
        <p className="mx-auto mt-6 max-w-md text-base leading-relaxed text-muted-foreground">
          Start logging your work today. Small notes compound into a record
          you'll be glad to read back. No credit card, no setup — just sign in
          and go.
        </p>
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={onGetStarted}
            className="group inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-medium text-primary-foreground shadow-lg shadow-primary/25 transition-all hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]"
          >
            Start your dispatch
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-5">
          {[
            { icon: Clock, label: "30s to log an entry" },
            { icon: Layers, label: "8 categories" },
            { icon: Sparkles, label: "AI summaries" },
          ].map((item) => (
            <div
              key={item.label}
              className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground"
            >
              <item.icon className="h-3 w-3" />
              {item.label}
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
