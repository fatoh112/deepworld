import { useState } from "react";
import { Link } from "react-router";
import { motion } from "motion/react";
import { toast } from "sonner";
import { ShaderBackdrop } from "../components/motion/ShaderBackdrop";
import type { HeroContent, NewsletterContent } from "../api/types";
import { EventRows, FeaturedEvent } from "../components/events/EventShowcase";
import { CategoryTabs } from "../components/projects/Showcase";
import { LoadState, PageHero, SectionHeading, btnLight, btnOutline, container } from "../components/site/blocks";
import { KineticBands } from "../components/type/Kinetic";
import { useEvents, type EventFilter } from "../hooks/useEvents";
import { usePage } from "../hooks/usePage";
import { useLang } from "../i18n/LangProvider";

const tabs: { key: EventFilter; label: string }[] = [
  { key: "all", label: "events.all" },
  { key: "ongoing", label: "events.tab_ongoing" },
  { key: "upcoming", label: "events.tab_upcoming" },
  { key: "past", label: "events.tab_past" },
];

function Newsletter({ content }: { content: NewsletterContent }) {
  const { t, href } = useLang();
  const [email, setEmail] = useState("");
  const [invalid, setInvalid] = useState(false);

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    const ok = /^\S+@\S+\.\S+$/.test(email);
    setInvalid(!ok);
    if (!ok) return;
    // Preview build: nothing is sent to the real newsletter list.
    toast.message("نسخة معاينة: لم يتم إرسال أي شيء.");
    setEmail("");
  };

  return (
    <section className="relative isolate bg-heading text-white">
      <ShaderBackdrop />
      <div className={`${container} grid gap-10 py-24 lg:grid-cols-12`}>
        <h2 className="font-display text-5xl font-bold leading-[1.3] lg:col-span-6">{content.title}</h2>
        <div className="lg:col-span-5 lg:col-start-8">
          <p className="text-lg leading-8 text-white/80">{content.subtitle}</p>
          <form onSubmit={submit} noValidate className="mt-8 flex flex-col gap-4 sm:flex-row">
            <label className="flex-1">
              <span className="sr-only">{t("newsletter.email_label")}</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t("newsletter.placeholder")}
                aria-invalid={invalid}
                className="h-12 w-full border-b border-white/50 bg-transparent text-base text-white outline-none placeholder:text-white/50 focus:border-white"
              />
            </label>
            <button type="submit" className={btnLight}>{content.button_label}</button>
          </form>
          {invalid && <p className="mt-2 text-sm text-red-300">{t("newsletter.invalid")}</p>}
          <p className="mt-4 text-xs text-white/60">
            {t("newsletter.consent")} <Link to={href("/privacy")} className="underline">{t("newsletter.privacy")}</Link>
          </p>
        </div>
      </div>
    </section>
  );
}

export function EventsPage() {
  const { t } = useLang();
  const { section, loading, error } = usePage("events");
  const [filter, setFilter] = useState<EventFilter>("all");
  const ev = useEvents(filter, 6);
  const hero = section<HeroContent>("hero");
  const newsletter = section<NewsletterContent>("newsletter");
  const [first, ...rest] = ev.items;

  return (
    <>
      <PageHero hero={hero} crumb={hero?.title ?? ""} />
      <LoadState loading={loading} error={error}>
        <section aria-label={t("events.list_title")} className={`${container} py-20 sm:py-28`}>
          <SectionHeading title={t("events.list_title")} />
          <CategoryTabs
            label={t("events.filter_label")}
            tabs={tabs.map(({ key, label }) => ({ slug: key, name: t(label) }))}
            active={filter}
            onChange={(slug) => setFilter(slug as EventFilter)}
          />

          <div className="mt-14" aria-live="polite">
            {first ? (
              <>
                <FeaturedEvent e={first} />
                <EventRows items={rest} />
              </>
            ) : (
              <motion.p
                key={`${filter}-${ev.loading}`}
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                className="border-y border-line py-24 text-center font-display text-3xl text-heading"
              >
                {ev.loading ? t("common.loading") : ev.error ? t("common.load_error") : t("events.empty")}
              </motion.p>
            )}
          </div>

          {ev.hasMore && (
            <div className="mt-12 text-center">
              <button type="button" onClick={ev.loadMore} disabled={ev.loading} className={`${btnOutline} disabled:opacity-50`}>
                {t("events.more")}
              </button>
            </div>
          )}
        </section>
        <KineticBands />
        {newsletter && <Newsletter content={newsletter} />}
      </LoadState>
    </>
  );
}
