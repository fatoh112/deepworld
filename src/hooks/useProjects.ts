import { useEffect, useState } from "react";
import { projects as demoProjects, type Project } from "../data/projects";

interface ApiResponse {
  data: unknown[];
  meta?: { total?: number };
}

// The API item shape isn't confirmed yet (the endpoint currently returns no
// items). Map defensively and adjust once real records exist.
function toProject(raw: unknown): Project | null {
  if (typeof raw !== "object" || raw === null) return null;
  const r = raw as Record<string, unknown>;
  const id = r.id;
  if (typeof id !== "number" && typeof id !== "string") return null;
  const str = (v: unknown, fallback = "") => (typeof v === "string" ? v : fallback);
  const num = (v: unknown, fallback = 0) => (typeof v === "number" ? v : fallback);
  return {
    id: Number(id),
    title: str(r.title ?? r.name),
    category: (str(r.category, "education") as Project["category"]),
    summary: str(r.summary ?? r.excerpt ?? r.description),
    goal: num(r.goal ?? r.target),
    raised: num(r.raised ?? r.collected),
    image: str(r.image ?? r.thumbnail),
    createdAt: str(r.created_at ?? r.createdAt),
  };
}

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // `?demo` shows placeholder projects so the animations can be previewed.
    if (new URLSearchParams(window.location.search).has("demo")) {
      setProjects(demoProjects);
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    fetch("/api/v1/projects?per_page=8", { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<ApiResponse>;
      })
      .then((body) => {
        setProjects(body.data.map(toProject).filter((p): p is Project => p !== null));
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Unknown error");
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  return { projects, loading, error };
}


