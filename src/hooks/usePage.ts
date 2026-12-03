import { useEffect, useState } from "react";
import { api } from "../api/client";
import type { PageSection } from "../api/types";
import { useLang } from "../i18n/LangProvider";

const cache = new Map<string, Promise<Record<string, Record<string, unknown>>>>();

function load(slug: string, lang: string) {
  const key = `${lang}:${slug}`;
  let p = cache.get(key);
  if (!p) {
    p = api<{ data: PageSection[] }>(`/pages/${slug}`, lang).then((r) =>
      Object.fromEntries(r.data.map((s) => [s.key, s.content])),
    );
    cache.set(key, p);
    p.catch(() => cache.delete(key));
  }
  return p;
}

/** Loads one CMS page as a map of sections. */
export function usePage(slug: string) {
  const { lang } = useLang();
  const [sections, setSections] = useState<Record<string, Record<string, unknown>> | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setSections(null);
    setError(null);
    load(slug, lang)
      .then((s) => !cancelled && setSections(s))
      .catch((e: unknown) => !cancelled && setError(e instanceof Error ? e.message : "error"));
    return () => {
      cancelled = true;
    };
  }, [slug, lang]);

  const section = <T,>(key: string): T | undefined => sections?.[key] as T | undefined;
  return { section, loading: sections === null && error === null, error };
}
