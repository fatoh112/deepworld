import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { Navigate } from "react-router";
import { api } from "../api/client";
import { BRAND } from "../brand";
import type { Language, Menus, Settings } from "../api/types";

type Vars = Record<string, string | number>;

interface Bundle {
  strings: Record<string, string>;
  settings: Settings;
  menus: Menus;
}

interface LangContextValue {
  lang: string;
  dir: "rtl" | "ltr";
  languages: Language[];
  settings: Settings;
  menus: Menus;
  t: (key: string, vars?: Vars) => string;
  plural: (key: string, count: number) => string;
  href: (path: string) => string;
}

const LangContext = createContext<LangContextValue | null>(null);

export function useLang(): LangContextValue {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("useLang must be used inside <LangProvider>");
  return ctx;
}

function flatten(obj: unknown, prefix = "", out: Record<string, string> = {}): Record<string, string> {
  if (obj && typeof obj === "object") {
    for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
      if (typeof v === "string") out[prefix + k] = v;
      else flatten(v, `${prefix}${k}.`, out);
    }
  }
  return out;
}

const interpolate = (s: string, vars?: Vars) =>
  vars ? s.replace(/\{(\w+)\}/g, (m, name: string) => (name in vars ? String(vars[name]) : m)) : s;

let languagesPromise: Promise<Language[]> | null = null;
const bundles = new Map<string, Promise<Bundle>>();

function loadLanguages(): Promise<Language[]> {
  languagesPromise ??= api<{ data: Language[] }>("/languages", "ar").then((r) => r.data);
  return languagesPromise;
}

function loadBundle(lang: string): Promise<Bundle> {
  let p = bundles.get(lang);
  if (!p) {
    p = Promise.all([
      api<{ data: unknown }>(`/translations/${lang}`, lang),
      api<{ data: Settings }>("/settings", lang),
      api<{ data: Menus }>("/menus", lang),
    ]).then(([tr, settings, menus]) => ({
      strings: flatten(tr.data),
      settings: settings.data,
      menus: menus.data,
    }));
    bundles.set(lang, p);
    p.catch(() => bundles.delete(lang));
  }
  return p;
}

// Plural forms are separated by " | ". Arabic uses six: zero, one, two, few, many, other.
const ARABIC_ORDER = ["zero", "one", "two", "few", "many", "other"];

export function LangProvider({ lang, children }: { lang: string; children: ReactNode }) {
  const [languages, setLanguages] = useState<Language[] | null>(null);
  const [bundle, setBundle] = useState<Bundle | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setError(null);
    Promise.all([loadLanguages(), loadBundle(lang)])
      .then(([l, b]) => {
        if (cancelled) return;
        setLanguages(l);
        setBundle(b);
      })
      .catch((e: unknown) => {
        if (!cancelled) setError(e instanceof Error ? e.message : "error");
      });
    return () => {
      cancelled = true;
    };
  }, [lang]);

  const current = languages?.find((l) => l.code === lang);

  useEffect(() => {
    if (!current || !bundle) return;
    document.documentElement.lang = current.code;
    document.documentElement.dir = current.direction;
    document.title = BRAND.name;
  }, [current, bundle]);

  const value = useMemo<LangContextValue | null>(() => {
    if (!languages || !bundle || !current) return null;
    const { strings } = bundle;
    const t = (key: string, vars?: Vars) => interpolate(strings[key] ?? key, vars);
    const plural = (key: string, count: number) => {
      const forms = (strings[key] ?? key).split(" | ");
      const cat = new Intl.PluralRules(lang).select(count);
      let idx: number;
      if (forms.length === 6) idx = ARABIC_ORDER.indexOf(cat);
      else if (forms.length === 2) idx = cat === "one" ? 0 : 1;
      else idx = Math.min(forms.length - 1, count === 0 ? 0 : count === 1 ? 1 : forms.length - 1);
      return interpolate(forms[Math.max(0, idx)] ?? forms[forms.length - 1], { count });
    };
    const href = (path: string) => (/^(https?:|mailto:|tel:)/.test(path) ? path : `/${lang}${path === "/" ? "" : path}`);
    return { lang, dir: current.direction, languages, settings: bundle.settings, menus: bundle.menus, t, plural, href };
  }, [languages, bundle, current, lang]);

  if (languages && !current) return <Navigate to="/ar/projects" replace />;
  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center p-8 text-center" dir="ltr">
        <p>Could not load the site content ({error}). Is the dev server proxy running?</p>
      </div>
    );
  }
  if (!value) return <div className="min-h-screen bg-white" aria-busy="true" />;
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}
