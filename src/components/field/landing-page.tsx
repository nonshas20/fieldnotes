"use client";

import * as React from "react";
import { motion, useScroll, useTransform } from "framer-motion";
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
} from "lucide-react";
import { LandingNav, LandingFooter } from "./landing-nav";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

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

const STATS = [
  { value: "8", label: "categories" },
  { value: "6", label: "project colors" },
  { value: "1–5", label: "focus levels" },
  { value: "∞", label: "entries" },
];

const MICRO = [
  "Log what you shipped",
  "Note what you met",
  "Track what you fixed",
  "Record what you learned",
  "Capture what you led",
  "Review your week",
];

export function LandingPage({ onGetStarted }: { onGetStarted: () => void }) {
  return (
    <div id="top" className="relative min-h-screen overflow-x-hidden">
      <LandingNav onGetStarted={onGetStarted} />
      <Hero onGetStarted={onGetStarted} />
      <Marquee />
      <Features />
      <HowItWorks />
      <AISection />
      <FinalCTA onGetStarted={onGetStarted} />
      <LandingFooter onGetStarted={onGetStarted} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// HERO
// ---------------------------------------------------------------------------

function Hero({ onGetStarted }: { onGetStarted: () => void }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.8], [1, 0.96]);

  return (
    <section
      ref={ref}
      className="relative flex min-h-screen items-center justify-center overflow-hidden pt-20"
    >
      {/* background gradient + glow */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div
          className="absolute left-1/2 top-1/3 h-[500px] w-[700px] -translate-x-1/2 rounded-full opacity-[0.07] blur-[100px]"
          style={{ backgroundColor: "var(--color-primary)" }}
        />
        <div
          className="absolute inset-0 opacity-[0.4]"
          style={{
            background:
              "radial-gradient(ellipse 80% 50% at 50% 0%, color-mix(in oklch, var(--color-primary) 8%, transparent), transparent)",
          }}
        />
      </div>

      <motion.div
        style={{ y, opacity, scale }}
        className="relative mx-auto flex max-w-4xl flex-col items-center px-4 py-16 text-center sm:px-6"
      >
        {/* badge */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-border/60 bg-card/50 px-3 py-1 backdrop-blur-sm"
        >
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary" />
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            A daily work dispatch
          </span>
        </motion.div>

        {/* headline */}
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1, ease: EASE }}
          className="font-serif text-5xl leading-[1.05] tracking-tight text-foreground sm:text-6xl lg:text-7xl"
        >
          Log the work
          <br />
          <span className="text-primary">that actually got done.</span>
        </motion.h1>

        {/* subhead */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2, ease: EASE }}
          className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg"
        >
          A considered daily log for the work you ship. Log accomplishments,
          tag them by project, and read your week back as an editorial spread —
          with AI summaries that actually sound like you.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3, ease: EASE }}
          className="mt-8 flex flex-col items-center gap-3 sm:flex-row"
        >
          <button
            type="button"
            onClick={onGetStarted}
            className="group inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:brightness-105 active:scale-[0.98]"
          >
            Start your dispatch
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </button>
          <a
            href="#features"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-card/40 px-6 py-3 text-sm font-medium text-foreground backdrop-blur-sm transition-colors hover:bg-card/70"
          >
            See it in action
          </a>
        </motion.div>

        {/* app screenshot mockup */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.4, ease: EASE }}
          className="mt-14 w-full max-w-4xl"
        >
          <AppMockup src="/landing/app-dashboard.png" alt="Field Notes dashboard" />
        </motion.div>
      </motion.div>
    </section>
  );
}

/** A glass-framed app screenshot with a subtle float + reflection. */
function AppMockup({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="group relative">
      {/* glow behind */}
      <div
        aria-hidden
        className="absolute -inset-4 rounded-3xl opacity-20 blur-2xl transition-opacity duration-500 group-hover:opacity-30"
        style={{ backgroundColor: "var(--color-primary)" }}
      />
      {/* frame */}
      <div className="relative overflow-hidden rounded-2xl border border-border/70 bg-card/80 p-2 shadow-2xl backdrop-blur-md">
        {/* window dots */}
        <div className="flex items-center gap-1.5 px-2 py-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-destructive/40" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500/40" />
          <span className="h-2.5 w-2.5 rounded-full bg-green-500/40" />
        </div>
        <img
          src={src}
          alt={alt}
          className="w-full rounded-lg"
          loading="lazy"
        />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// MARQUEE — rotating micro-copy
// ---------------------------------------------------------------------------

function Marquee() {
  return (
    <section className="border-y border-border/40 bg-card/20 py-5">
      <div className="flex overflow-hidden">
        <motion.div
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          className="flex shrink-0 items-center gap-8 pr-8"
        >
          {[...MICRO, ...MICRO].map((text, i) => (
            <div key={i} className="flex items-center gap-3">
              <Check className="h-3.5 w-3.5 text-primary" />
              <span className="font-serif text-lg text-muted-foreground whitespace-nowrap">
                {text}
              </span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// FEATURES — alternating left/right with screenshots
// ---------------------------------------------------------------------------

function Features() {
  return (
    <section id="features" className="mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-32">
      {/* section header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6, ease: EASE }}
        className="mx-auto max-w-2xl text-center"
      >
        <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-primary">
          Features
        </p>
        <h2 className="mt-3 font-serif text-4xl tracking-tight text-foreground sm:text-5xl">
          Built for the work you do.
        </h2>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">
          Every part of Field Notes is designed to feel considered — from the
          composer to the command palette to the AI summaries.
        </p>
      </motion.div>

      {/* feature rows */}
      <div className="mt-20 flex flex-col gap-24">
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
    <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
      {/* text */}
      <motion.div
        initial={{ opacity: 0, x: reversed ? 30 : -30 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.7, ease: EASE }}
        className={cn("flex flex-col gap-4", reversed && "lg:order-2")}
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
            <li key={point} className="flex items-center gap-2 text-sm text-foreground/80">
              <Check className="h-3.5 w-3.5 shrink-0 text-primary" />
              {point}
            </li>
          ))}
        </ul>
      </motion.div>

      {/* screenshot */}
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

// ---------------------------------------------------------------------------
// HOW IT WORKS — three steps
// ---------------------------------------------------------------------------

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
    <section id="how" className="relative overflow-hidden border-y border-border/40 bg-card/20 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, ease: EASE }}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-primary">
            How it works
          </p>
          <h2 className="mt-3 font-serif text-4xl tracking-tight text-foreground sm:text-5xl">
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

        {/* stats strip */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, ease: EASE }}
          className="mt-16 grid grid-cols-2 gap-4 rounded-2xl border border-border/60 bg-card/40 p-8 backdrop-blur-sm sm:grid-cols-4"
        >
          {STATS.map((s) => (
            <div key={s.label} className="text-center">
              <p className="font-serif text-4xl text-foreground tabular-nums">
                {s.value}
              </p>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                {s.label}
              </p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// AI SECTION — deep dive on the AI features
// ---------------------------------------------------------------------------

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
        {/* text + cards */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, ease: EASE }}
          className="flex flex-col gap-6"
        >
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-primary">
              AI, built in
            </p>
            <h2 className="mt-3 font-serif text-4xl tracking-tight text-foreground sm:text-5xl">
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

        {/* screenshot */}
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

// ---------------------------------------------------------------------------
// FINAL CTA
// ---------------------------------------------------------------------------

function FinalCTA({ onGetStarted }: { onGetStarted: () => void }) {
  return (
    <section className="relative overflow-hidden px-4 py-24 sm:px-6 sm:py-32">
      {/* glow */}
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
        <h2 className="font-serif text-4xl tracking-tight text-foreground sm:text-5xl lg:text-6xl">
          A blank page
          <br />
          <span className="text-primary">worth filling.</span>
        </h2>
        <p className="mx-auto mt-6 max-w-md text-base leading-relaxed text-muted-foreground">
          Start logging your work today. Small notes compound into a record
          you'll be glad to read back.
        </p>
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={onGetStarted}
            className="group inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-medium text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:brightness-105 active:scale-[0.98]"
          >
            Start your dispatch
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
        <div className="mt-6 flex items-center justify-center gap-5">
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
