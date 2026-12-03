import { useCallback, useEffect, useState } from "react";
import { api } from "../api/client";
import type { EventItem, Paginated } from "../api/types";
import { useLang } from "../i18n/LangProvider";

export type EventFilter = "all" | "ongoing" | "upcoming" | "past";

/** Paged events list with a "load more" action. */
export function useEvents(filter: EventFilter, perPage = 6) {
  const { lang } = useLang();
  const [items, setItems] = useState<EventItem[]>([]);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setItems([]);
    setPage(1);
    setLastPage(1);
  }, [filter, lang]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    const qs = new URLSearchParams({ per_page: String(perPage), page: String(page) });
    if (filter !== "all") qs.set("status", filter);
    api<Paginated<EventItem>>(`/events?${qs}`, lang, controller.signal)
      .then((r) => {
        setItems((prev) => (page === 1 ? r.data : [...prev, ...r.data]));
        setLastPage(r.meta.last_page);
      })
      .catch((e: unknown) => {
        if (e instanceof DOMException && e.name === "AbortError") return;
        setError(e instanceof Error ? e.message : "error");
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [filter, lang, page, perPage]);

  const loadMore = useCallback(() => setPage((p) => p + 1), []);
  return { items, loading, error, hasMore: page < lastPage, loadMore };
}
