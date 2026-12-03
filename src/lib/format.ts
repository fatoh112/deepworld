/** Arabic is rendered with Western digits, like the original site. */
export const localeFor = (lang: string) => (lang === "ar" ? "ar-u-nu-latn" : lang);

export function eventParts(iso: string | null, lang: string) {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const loc = localeFor(lang);
  return {
    day: d.toLocaleDateString(loc, { day: "numeric" }),
    month: d.toLocaleDateString(loc, { month: "long" }),
    year: d.toLocaleDateString(loc, { year: "numeric" }),
    time: d.toLocaleTimeString(loc, { hour: "numeric", minute: "2-digit" }),
  };
}
