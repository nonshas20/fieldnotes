"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Feather, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how" },
  { label: "AI", href: "#ai" },
];

export function LandingNav({ onGetStarted }: { onGetStarted: () => void }) {
  const [scrolled, setScrolled] = React.useState(false);
  const [menuOpen, setMenuOpen] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled
          ? "border-b border-border/60 bg-background/70 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      )}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        {/* wordmark */}
        <a href="#top" className="flex items-center gap-2.5">
          <div className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card/60 text-primary backdrop-blur-sm">
            <Feather className="h-4 w-4" />
          </div>
          <span className="font-serif text-lg tracking-tight text-foreground">
            Field Notes
          </span>
        </a>

        {/* desktop nav */}
        <nav className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="font-mono text-[11px] uppercase tracking-[0.15em] text-muted-foreground transition-colors hover:text-foreground"
            >
              {l.label}
            </a>
          ))}
        </nav>

        {/* desktop CTAs */}
        <div className="hidden items-center gap-2 md:flex">
          <button
            type="button"
            onClick={onGetStarted}
            className="font-mono text-[11px] uppercase tracking-[0.15em] text-muted-foreground transition-colors hover:text-foreground"
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={onGetStarted}
            className="group inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-all hover:brightness-105 active:scale-[0.98]"
          >
            Get started
          </button>
        </div>

        {/* mobile menu button */}
        <button
          type="button"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label="Toggle menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card/60 text-foreground backdrop-blur-sm md:hidden"
        >
          {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-border/60 bg-background/95 backdrop-blur-xl md:hidden"
          >
            <div className="flex flex-col gap-1 px-4 py-4">
              {NAV_LINKS.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-2.5 font-mono text-[11px] uppercase tracking-[0.15em] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                  {l.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onGetStarted();
                }}
                className="mt-2 rounded-full bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground"
              >
                Get started
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}

export function LandingFooter({
  onGetStarted,
  columns,
}: {
  onGetStarted: () => void;
  columns?: boolean;
}) {
  const LINKS = {
    Product: [
      { label: "Features", href: "#features" },
      { label: "How it works", href: "#how" },
      { label: "AI", href: "#ai" },
      { label: "FAQ", href: "#" },
    ],
    Company: [
      { label: "About", href: "#" },
      { label: "Blog", href: "#" },
      { label: "Careers", href: "#" },
      { label: "Contact", href: "#" },
    ],
    Legal: [
      { label: "Privacy", href: "#" },
      { label: "Terms", href: "#" },
      { label: "Security", href: "#" },
    ],
  };

  return (
    <footer className="relative overflow-hidden border-t border-border/60 bg-background/60">
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-32 left-1/2 h-64 w-[600px] -translate-x-1/2 rounded-full opacity-[0.04] blur-3xl"
        style={{ backgroundColor: "var(--color-primary)" }}
      />
      <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6">
        {columns && (
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {/* brand column */}
            <div className="col-span-2 sm:col-span-1">
              <div className="flex items-center gap-2.5">
                <div className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card/60 text-primary">
                  <Feather className="h-4 w-4" />
                </div>
                <span className="font-serif text-base text-foreground">
                  Field Notes
                </span>
              </div>
              <p className="mt-3 max-w-[200px] text-sm leading-relaxed text-muted-foreground">
                A considered daily log for the work you ship.
              </p>
            </div>
            {/* link columns */}
            {Object.entries(LINKS).map(([heading, links]) => (
              <div key={heading}>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground/70">
                  {heading}
                </p>
                <ul className="mt-3 flex flex-col gap-2">
                  {links.map((l) => (
                    <li key={l.label}>
                      <a
                        href={l.href}
                        className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                      >
                        {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        <div
          className={cn(
            "flex flex-col items-center justify-between gap-6",
            columns && "mt-12 border-t border-border/40 pt-8 sm:flex-row"
          )}
        >
          <div className="flex items-center gap-2.5">
            {!columns && (
              <>
                <div className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card/60 text-primary">
                  <Feather className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-serif text-base text-foreground">Field Notes</p>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                    A daily work dispatch
                  </p>
                </div>
              </>
            )}
            {columns && (
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground/50">
                © {new Date().getFullYear()} Field Notes
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onGetStarted}
            className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-all hover:brightness-105 active:scale-[0.98]"
          >
            Start your dispatch
          </button>
        </div>
        {!columns && (
          <div className="mt-8 flex items-center justify-center">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground/50">
              © {new Date().getFullYear()} Field Notes
            </p>
          </div>
        )}
      </div>
    </footer>
  );
}
