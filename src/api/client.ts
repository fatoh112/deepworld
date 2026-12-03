/** Thin wrapper over the site's public JSON API (proxied by Vite in development). */
export async function api<T>(path: string, lang: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(`/api/v1${path}`, {
    headers: { "Accept-Language": lang },
    signal,
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()) as T;
}

/** Image URLs come back absolute; route them through the dev proxy so they load same-origin. */
export function img(url?: string | null): string | undefined {
  if (!url) return undefined;
  return url.replace(/^https?:\/\/[^/]+/, "");
}

/** Same as `img` but for a srcset string. */
export function srcset(value?: string | null): string | undefined {
  if (!value) return undefined;
  return value.replace(/https?:\/\/[^/\s]+/g, "");
}
