"use client";

import * as React from "react";
import {
  QueryClient,
  QueryClientProvider,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30 * 1000,
        refetchOnWindowFocus: false,
        retry: 1,
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined;
function getQueryClient() {
  if (typeof window === "undefined") {
    return makeQueryClient();
  }
  if (!browserQueryClient) browserQueryClient = makeQueryClient();
  return browserQueryClient;
}

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const client = getQueryClient();
  return (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
}

// ---------------------------------------------------------------------------
// Entries data layer
// ---------------------------------------------------------------------------

import type { Category, Entry, Project, ProjectColor } from "@/lib/types";

type EntryInput = {
  title: string;
  note?: string;
  category: Category;
  focus: number;
  date?: string;
  projectId?: string | null;
};

type EntryPatch = Partial<EntryInput>;

export const ENTRIES_KEY = ["entries"] as const;

export function useEntries(days = 30) {
  return useQuery<Entry[]>({
    queryKey: [...ENTRIES_KEY, days] as const,
    async queryFn() {
      const res = await fetch(`/api/entries?days=${days}`);
      if (!res.ok) throw new Error("Failed to load entries");
      const data = (await res.json()) as { entries: Entry[] };
      return data.entries;
    },
  });
}

export function useCreateEntry() {
  const qc = useQueryClient();
  return useMutation({
    async mutationFn(input: EntryInput) {
      const res = await fetch("/api/entries", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(input),
      });
      if (!res.ok) {
        const e = await res.json().catch(() => ({}));
        throw new Error((e as { error?: string }).error ?? "Failed to log entry");
      }
      const data = (await res.json()) as { entry: Entry };
      return data.entry;
    },
    onSuccess() {
      // Invalidate by prefix so every `entries` query (e.g. ["entries", 60])
      // refetches and the new card animates in via AnimatePresence.
      qc.invalidateQueries({ queryKey: ENTRIES_KEY });
    },
  });
}

export function useUpdateEntry() {
  const qc = useQueryClient();
  return useMutation({
    async mutationFn({ id, patch }: { id: string; patch: EntryPatch }) {
      const res = await fetch(`/api/entries/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!res.ok) {
        const e = await res.json().catch(() => ({}));
        throw new Error((e as { error?: string }).error ?? "Failed to update");
      }
      const data = (await res.json()) as { entry: Entry };
      return data.entry;
    },
    onSuccess() {
      qc.invalidateQueries({ queryKey: ENTRIES_KEY });
    },
  });
}

export function useDeleteEntry() {
  const qc = useQueryClient();
  return useMutation({
    async mutationFn(id: string) {
      const res = await fetch(`/api/entries/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
    },
    onSuccess() {
      qc.invalidateQueries({ queryKey: ENTRIES_KEY });
    },
  });
}

export function useBulkDelete() {
  const qc = useQueryClient();
  return useMutation({
    async mutationFn(ids: string[]) {
      const res = await fetch("/api/entries/bulk-delete", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ids }),
      });
      if (!res.ok) {
        const e = await res.json().catch(() => ({}));
        throw new Error(
          (e as { error?: string }).error ?? "Failed to delete entries"
        );
      }
      const data = (await res.json()) as { deleted: number };
      return data.deleted;
    },
    onSuccess() {
      qc.invalidateQueries({ queryKey: ENTRIES_KEY });
    },
  });
}

// ---------------------------------------------------------------------------
// Projects data layer
// ---------------------------------------------------------------------------

export const PROJECTS_KEY = ["projects"] as const;

export function useProjects() {
  return useQuery<Project[]>({
    queryKey: PROJECTS_KEY,
    async queryFn() {
      const res = await fetch("/api/projects");
      if (!res.ok) throw new Error("Failed to load projects");
      const data = (await res.json()) as { projects: Project[] };
      return data.projects;
    },
  });
}

export function useCreateProject() {
  const qc = useQueryClient();
  return useMutation({
    async mutationFn(input: { name: string; color?: ProjectColor }) {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(input),
      });
      if (!res.ok) {
        const e = await res.json().catch(() => ({}));
        throw new Error(
          (e as { error?: string }).error ?? "Failed to create project"
        );
      }
      const data = (await res.json()) as { project: Project };
      return data.project;
    },
    onSuccess() {
      qc.invalidateQueries({ queryKey: PROJECTS_KEY });
    },
  });
}

export function useUpdateProject() {
  const qc = useQueryClient();
  return useMutation({
    async mutationFn({
      id,
      patch,
    }: {
      id: string;
      patch: Partial<{ name: string; color: ProjectColor; archived: boolean }>;
    }) {
      const res = await fetch(`/api/projects/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!res.ok) {
        const e = await res.json().catch(() => ({}));
        throw new Error(
          (e as { error?: string }).error ?? "Failed to update project"
        );
      }
      const data = (await res.json()) as { project: Project };
      return data.project;
    },
    onSuccess() {
      qc.invalidateQueries({ queryKey: PROJECTS_KEY });
      // Entry project badges may change; refresh entries too.
      qc.invalidateQueries({ queryKey: ENTRIES_KEY });
    },
  });
}

export function useDeleteProject() {
  const qc = useQueryClient();
  return useMutation({
    async mutationFn(id: string) {
      const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const e = await res.json().catch(() => ({}));
        throw new Error(
          (e as { error?: string }).error ?? "Failed to delete project"
        );
      }
    },
    onSuccess() {
      qc.invalidateQueries({ queryKey: PROJECTS_KEY });
      qc.invalidateQueries({ queryKey: ENTRIES_KEY });
    },
  });
}
