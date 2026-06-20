"use client";

import * as React from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import {
  Github,
  Loader2,
  Copy,
  Check,
  RefreshCw,
  Zap,
  Plus,
  Trash2,
  Link2,
} from "lucide-react";
import { useProjects } from "@/components/providers";
import { ProjectSelect } from "@/components/field/project-select";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface RepoMapping {
  repo: string;
  projectId: string | null;
  autoTag: boolean;
}

interface GithubConfig {
  webhookSecret: string;
  mappings: RepoMapping[];
  enabled: boolean;
}

export function GithubSheet({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { toast } = useToast();
  const { data: projects = [] } = useProjects();

  const [config, setConfig] = React.useState<GithubConfig | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [generating, setGenerating] = React.useState(false);
  const [simulating, setSimulating] = React.useState(false);
  const [newRepo, setNewRepo] = React.useState("");
  const [copiedUrl, setCopiedUrl] = React.useState(false);
  const [copiedSecret, setCopiedSecret] = React.useState(false);

  const webhookUrl = React.useMemo(() => {
    if (typeof window === "undefined") return "";
    return `${window.location.origin}/api/webhooks/github`;
  }, [open]);

  // Load config whenever the sheet opens.
  React.useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoading(true);
    setConfig(null);
    fetch("/api/github/config")
      .then(async (res) => {
        if (!res.ok) throw new Error("Failed to load config");
        return (await res.json()) as GithubConfig;
      })
      .then((data) => {
        if (!cancelled) setConfig(data);
      })
      .catch((e) => {
        if (!cancelled) {
          toast({
            title: "Couldn't load GitHub config",
            description: e instanceof Error ? e.message : undefined,
            variant: "destructive",
          });
          setConfig({ webhookSecret: "", mappings: [], enabled: false });
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, toast]);

  const saveMappings = React.useCallback(
    async (next: RepoMapping[]) => {
      setSaving(true);
      try {
        const res = await fetch("/api/github/config", {
          method: "PUT",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ mappings: next }),
        });
        if (!res.ok) {
          const e = await res.json().catch(() => ({}));
          throw new Error(
            (e as { error?: string }).error ?? "Failed to save mappings"
          );
        }
        const data = (await res.json()) as GithubConfig;
        setConfig(data);
      } catch (e) {
        toast({
          title: "Couldn't save mappings",
          description: e instanceof Error ? e.message : undefined,
          variant: "destructive",
        });
      } finally {
        setSaving(false);
      }
    },
    [toast]
  );

  const generateSecret = async () => {
    setGenerating(true);
    try {
      const res = await fetch("/api/github/config", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ generateSecret: true }),
      });
      if (!res.ok) {
        const e = await res.json().catch(() => ({}));
        throw new Error(
          (e as { error?: string }).error ?? "Failed to generate secret"
        );
      }
      const data = (await res.json()) as GithubConfig;
      setConfig(data);
      toast({ title: "Webhook secret generated" });
    } catch (e) {
      toast({
        title: "Couldn't generate secret",
        description: e instanceof Error ? e.message : undefined,
        variant: "destructive",
      });
    } finally {
      setGenerating(false);
    }
  };

  const addMapping = async () => {
    const repo = newRepo.trim();
    if (!repo || !config) return;
    if (config.mappings.some((m) => m.repo === repo)) {
      toast({ title: "That repo is already mapped", variant: "destructive" });
      return;
    }
    const next = [...config.mappings, { repo, projectId: null, autoTag: true }];
    setConfig({ ...config, mappings: next });
    setNewRepo("");
    await saveMappings(next);
  };

  const removeMapping = async (repo: string) => {
    if (!config) return;
    const next = config.mappings.filter((m) => m.repo !== repo);
    setConfig({ ...config, mappings: next });
    await saveMappings(next);
  };

  const updateMappingProject = async (
    repo: string,
    projectId: string | null
  ) => {
    if (!config) return;
    const next = config.mappings.map((m) =>
      m.repo === repo ? { ...m, projectId } : m
    );
    setConfig({ ...config, mappings: next });
    await saveMappings(next);
  };

  const simulatePush = async () => {
    setSimulating(true);
    try {
      const res = await fetch("/api/github/simulate", { method: "POST" });
      if (!res.ok) {
        const e = await res.json().catch(() => ({}));
        throw new Error(
          (e as { error?: string }).error ?? "Simulation failed"
        );
      }
      toast({ title: "Push simulated", description: "A test entry was logged." });
    } catch (e) {
      toast({
        title: "Couldn't simulate push",
        description: e instanceof Error ? e.message : undefined,
        variant: "destructive",
      });
    } finally {
      setSimulating(false);
    }
  };

  const copy = async (text: string, onDone: () => void) => {
    try {
      await navigator.clipboard.writeText(text);
      onDone();
      setTimeout(onDone, 1600);
    } catch {
      toast({ title: "Couldn't copy", variant: "destructive" });
    }
  };

  const maskedSecret = React.useMemo(() => {
    const s = config?.webhookSecret ?? "";
    if (!s) return "";
    if (s.length <= 4) return "••••";
    return "•".repeat(Math.min(s.length - 4, 24)) + s.slice(-4);
  }, [config?.webhookSecret]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full overflow-y-auto scroll-area-fancy px-5 pb-8 sm:max-w-md sm:px-6"
      >
        <SheetHeader className="px-0 pt-1">
          <SheetTitle className="flex items-center gap-2 font-serif text-2xl">
            <Github className="h-5 w-5 text-primary" />
            GitHub
          </SheetTitle>
          <SheetDescription className="text-sm text-muted-foreground">
            Wire push events into your dispatch. Map a repository to a project
            and every push lands as a logged entry.
          </SheetDescription>
        </SheetHeader>

        {loading ? (
          <div className="mt-8 flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading config…
          </div>
        ) : (
          <div className="mt-6 flex flex-col gap-5">
            {/* Webhook URL */}
            <Section label="Webhook URL" icon={<Link2 className="h-3.5 w-3.5" />}>
              <div className="flex items-stretch gap-2">
                <code className="min-w-0 flex-1 truncate rounded-lg border border-border bg-background/60 px-3 py-2 font-mono text-[11px] text-foreground/90">
                  {webhookUrl || "/api/webhooks/github"}
                </code>
                <button
                  type="button"
                  onClick={() => copy(webhookUrl, () => setCopiedUrl((v) => !v))}
                  aria-label="Copy webhook URL"
                  className="inline-flex shrink-0 items-center justify-center gap-1 rounded-lg border border-border bg-card/60 px-3 text-xs text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                >
                  {copiedUrl ? (
                    <Check className="h-3.5 w-3.5 text-primary" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </Section>

            {/* Webhook secret */}
            <Section
              label="Webhook secret"
              icon={<RefreshCw className="h-3.5 w-3.5" />}
            >
              {config?.webhookSecret ? (
                <div className="flex items-stretch gap-2">
                  <code className="min-w-0 flex-1 truncate rounded-lg border border-border bg-background/60 px-3 py-2 font-mono text-[11px] text-foreground/90">
                    {maskedSecret}
                  </code>
                  <button
                    type="button"
                    onClick={() =>
                      copy(
                        config.webhookSecret,
                        () => setCopiedSecret((v) => !v)
                      )
                    }
                    aria-label="Copy secret"
                    className="inline-flex shrink-0 items-center justify-center gap-1 rounded-lg border border-border bg-card/60 px-3 text-xs text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                  >
                    {copiedSecret ? (
                      <Check className="h-3.5 w-3.5 text-primary" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={generateSecret}
                    disabled={generating}
                    aria-label="Regenerate secret"
                    title="Regenerate"
                    className="inline-flex shrink-0 items-center justify-center gap-1 rounded-lg border border-border bg-card/60 px-3 text-xs text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:opacity-60"
                  >
                    {generating ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <RefreshCw className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={generateSecret}
                  disabled={generating}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-4 py-2 text-sm font-medium text-primary transition-all hover:bg-primary/20 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {generating ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Generating…
                    </>
                  ) : (
                    <>
                      <RefreshCw className="h-4 w-4" />
                      Generate secret
                    </>
                  )}
                </button>
              )}
            </Section>

            {/* Repo → Project mappings */}
            <Section
              label="Repo → project mappings"
              icon={<Github className="h-3.5 w-3.5" />}
            >
              <div className="flex flex-col gap-2">
                {config && config.mappings.length > 0 ? (
                  config.mappings.map((m) => (
                    <div
                      key={m.repo}
                      className="flex items-center gap-2 rounded-xl border border-border bg-card/50 p-2.5"
                    >
                      <span className="min-w-0 flex-1 truncate font-mono text-[11px] text-foreground/90">
                        {m.repo}
                      </span>
                      <ProjectSelect
                        projects={projects}
                        value={m.projectId}
                        onChange={(pid) => updateMappingProject(m.repo, pid)}
                      />
                      <button
                        type="button"
                        onClick={() => removeMapping(m.repo)}
                        disabled={saving}
                        aria-label={`Remove ${m.repo}`}
                        title="Remove mapping"
                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:opacity-60"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="py-2 text-xs text-muted-foreground">
                    No mappings yet. Add a repository below to start tagging
                    pushes by project.
                  </p>
                )}
              </div>

              {/* add new mapping */}
              <div className="mt-3 flex items-stretch gap-2">
                <input
                  value={newRepo}
                  onChange={(e) => setNewRepo(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addMapping();
                    }
                  }}
                  placeholder="owner/repo"
                  className="min-w-0 flex-1 rounded-lg border border-border bg-background/60 px-3 py-2 text-sm focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-ring/30"
                />
                <button
                  type="button"
                  onClick={addMapping}
                  disabled={saving || !newRepo.trim()}
                  className="inline-flex shrink-0 items-center justify-center gap-1 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground transition-all hover:brightness-105 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Plus className="h-4 w-4" />
                  )}
                  Add
                </button>
              </div>
            </Section>

            {/* Simulate a push */}
            <Section label="Test" icon={<Zap className="h-3.5 w-3.5" />}>
              <button
                type="button"
                onClick={simulatePush}
                disabled={simulating}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-border bg-card/60 px-4 py-2 text-sm font-medium text-foreground transition-all hover:border-foreground/30 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {simulating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending…
                  </>
                ) : (
                  <>
                    <Zap className="h-4 w-4 text-primary" />
                    Simulate a push
                  </>
                )}
              </button>
              <p className="mt-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground/70">
                Logs a sample entry without touching GitHub.
              </p>
            </Section>

            {/* Setup instructions */}
            <Section label="Setup">
              <ol className="flex flex-col gap-2.5">
                {[
                  "Generate a webhook secret above and copy it.",
                  "In your GitHub repo, open Settings → Webhooks → Add webhook.",
                  `Set the payload URL to ${webhookUrl || "/api/webhooks/github"}.`,
                  "Content type: application/json. Paste the secret.",
                  "Trigger events: Just the push event.",
                  "Add the repo to your mappings above, mapped to a project.",
                ].map((step, i) => (
                  <li key={i} className="flex gap-2.5">
                    <span className="mt-0.5 font-mono text-[11px] tabular-nums text-primary">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="text-sm leading-relaxed text-foreground/85">
                      {step}
                    </span>
                  </li>
                ))}
              </ol>
            </Section>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

function Section({
  label,
  icon,
  children,
}: {
  label: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-border bg-card/50 p-4">
      <h3 className="mb-3 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        {icon}
        {label}
      </h3>
      {children}
    </section>
  );
}
