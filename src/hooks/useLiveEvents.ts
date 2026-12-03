import { useEffect, useState } from "react";
import { api } from "../api/client";
import type { EventItem, Paginated } from "../api/types";
import { useLang } from "../i18n/LangProvider";
import { localeFor } from "../lib/format";

const REFRESH_MS = 60_000;

/** Latest events, re-fetched every minute and whenever the tab becomes visible again. */
export function useLiveEvents(count = 8) {
  const { lang } = useLang();
  const [events, setEvents] = useState<EventItem[]>([]);

  useEffect(() => {
    let cancelled = false;
    const load = () => {
      if (document.hidden) return;
      api<Paginated<EventItem>>(`/events?per_page=${count}`, lang)
        .then((r) => !cancelled && setEvents(r.data))
        .catch(() => undefined);
    };
    api<Paginated<EventItem>>(`/events?per_page=${count}`, lang)
      .then((r) => !cancelled && setEvents(r.data))
      .catch(() => undefined);
    const timer = window.setInterval(load, REFRESH_MS);
    document.addEventListener("visibilitychange", load);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", load);
    };
  }, [lang, count]);

  return events;
}

/** "yesterday", "3 days ago"… in the current language. */
export function relativeDay(iso: string | null, lang: string) {
  if (!iso) return "";
  const then = new Date(iso);
  const days = Math.round((new Date(then.toDateString()).getTime() - new Date(new Date().toDateString()).getTime()) / 86_400_000);
  return new Intl.RelativeTimeFormat(localeFor(lang), { numeric: "auto" }).format(days, "day");
}
