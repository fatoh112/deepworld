import { useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";
import type { ChannelItem, CtaContent, HeroContent, InfoItem } from "../api/types";
import { CtaBanner, LoadState, PageHero, Reveal, btnLight, btnPrimary, container } from "../components/site/blocks";
import { usePage } from "../hooks/usePage";
import { useLang } from "../i18n/LangProvider";

const MAX = 5000;

function ChannelRow({ c }: { c: ChannelItem }) {
  const { settings, t } = useLang();
  let value: string | null = null;
  let note: string | null = c.note ?? null;
  let link: string | undefined;

  if (c.type === "address") {
    value = settings.contact_address;
    link = settings.map_latitude ? "#map" : undefined;
    note = note ?? t("contact.see_map");
  } else if (c.type === "phone") {
    value = settings.contact_phone;
    note = note ?? settings.working_hours;
    link = settings.contact_phone ? `tel:${settings.contact_phone.replace(/\s/g, "")}` : undefined;
  } else if (c.type === "whatsapp") {
    value = settings.contact_whatsapp;
    link = settings.contact_whatsapp ? `https://wa.me/${settings.contact_whatsapp.replace(/\D/g, "")}` : undefined;
  } else if (c.type === "email") {
    value = settings.contact_email;
    link = settings.contact_email ? `mailto:${settings.contact_email}` : undefined;
  }

  const body = (
    <>
      <p className="text-sm font-semibold text-brand">{c.title}</p>
      <p className="mt-1 break-words font-display text-3xl font-bold text-heading group-hover:text-brand">
        <bdi>{value}</bdi>
      </p>
      {note && <p className="mt-1 text-sm">{note}</p>}
    </>
  );
  return (
    <li className="border-b border-line py-6">
      {link ? <a href={link} className="group block">{body}</a> : body}
    </li>
  );
}

function ContactForm({ title, subtitle, button, subjects }: { title?: string; subtitle?: string; button?: string; subjects: { label: string }[] }) {
  const { t, href } = useLang();
  const [message, setMessage] = useState("");

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Preview build: the message is not sent to the real inbox.
    toast.message("نسخة معاينة: لم يتم إرسال أي شيء.");
  };

  const field = "h-14 w-full border-b border-heading/30 bg-transparent text-lg text-heading outline-none focus:border-brand";
  const label = "block text-sm font-semibold text-heading";

  return (
    <form onSubmit={submit}>
      <h2 className="font-display text-5xl font-bold leading-[1.3] text-heading sm:text-6xl">{title}</h2>
      {subtitle && <p className="mt-4 text-lg leading-8">{subtitle}</p>}
      <div className="mt-12 grid gap-8 sm:grid-cols-2">
        <label className={label}>
          {t("contact.name")} *
          <input required autoComplete="name" placeholder={t("contact.name_placeholder")} className={`${field} font-normal`} />
        </label>
        <label className={label}>
          {t("contact.email")} *
          <input type="email" required autoComplete="email" placeholder="example@domain.com" className={`${field} font-normal`} />
        </label>
      </div>
      <label className={`${label} mt-8`}>
        {t("contact.subject")} *
        <select required defaultValue="" className={`${field} font-normal`}>
          <option value="" disabled>{t("contact.choose_subject")}</option>
          {subjects.map((s) => (
            <option key={s.label} value={s.label}>{s.label}</option>
          ))}
        </select>
      </label>
      <label className={`${label} mt-8`}>
        {t("contact.message")} *
        <textarea
          required
          rows={5}
          maxLength={MAX}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={t("contact.message_placeholder")}
          className="mt-2 w-full border-b border-heading/30 bg-transparent py-3 text-lg font-normal text-heading outline-none focus:border-brand"
        />
      </label>
      <p className="mt-1 text-xs" dir="ltr">{message.length} / {MAX}</p>
      <button type="submit" className={`${btnPrimary} mt-8 w-full sm:w-auto`}>{button ?? t("contact.send")}</button>
      <p className="mt-4 text-sm">
        {t("contact.privacy_note")} <Link to={href("/privacy")} className="text-brand underline">{t("newsletter.privacy")}</Link>
      </p>
    </form>
  );
}

function MapBand() {
  const { t, settings } = useLang();
  const [loaded, setLoaded] = useState(false);
  const lat = settings.map_latitude;
  const lon = settings.map_longitude;
  if (lat == null || lon == null) return null;
  const embed = `https://www.openstreetmap.org/export/embed.html?bbox=${lon - 0.012}%2C${lat - 0.007}%2C${lon + 0.012}%2C${lat + 0.007}&layer=mapnik&marker=${lat}%2C${lon}`;
  return (
    <section id="map" className="h-[460px] scroll-mt-20 bg-heading text-white">
      {loaded ? (
        <iframe title={t("contact.map_title")} src={embed} className="h-full w-full border-0" loading="lazy" />
      ) : (
        <div className="flex h-full flex-col items-center justify-center gap-5 px-6 text-center">
          <p className="font-display text-5xl font-bold">{settings.contact_address}</p>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <button type="button" onClick={() => setLoaded(true)} className={btnLight}>{t("contact.map_load")}</button>
            <a href={`https://www.google.com/maps?q=${lat},${lon}`} target="_blank" rel="noreferrer" className="underline">{t("contact.map_google")}</a>
          </div>
          <p className="text-sm text-white/60">{t("contact.map_consent")}</p>
        </div>
      )}
    </section>
  );
}

export function ContactPage() {
  const { section, loading, error } = usePage("contact");
  const hero = section<HeroContent>("hero");
  const channels = section<{ items?: ChannelItem[] }>("channels")?.items ?? [];
  const info = section<{ title?: string; items?: InfoItem[] }>("info");
  const form = section<{ title?: string; subtitle?: string; button_label?: string; subjects?: { label: string }[] }>("form");
  const cta = section<CtaContent>("cta");

  return (
    <>
      <PageHero hero={hero} crumb={hero?.title ?? ""} />
      <LoadState loading={loading} error={error}>
        <section className={`${container} grid gap-16 py-24 sm:py-32 lg:grid-cols-12`}>
          <Reveal className="lg:col-span-7">
            {form && <ContactForm title={form.title} subtitle={form.subtitle} button={form.button_label} subjects={form.subjects ?? []} />}
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-4 lg:col-start-9">
            <ul className="border-t-2 border-heading">
              {channels.map((c) => (
                <ChannelRow key={c.type} c={c} />
              ))}
            </ul>
            {info && (
              <div className="mt-12">
                <h2 className="font-display text-3xl font-bold text-heading">{info.title}</h2>
                <ul className="mt-4 space-y-5">
                  {info.items?.map((i) => (
                    <li key={i.title}>
                      <p className="font-semibold text-heading">{i.title}</p>
                      <p className="text-sm">
                        {i.link ? <a href={i.link} className="hover:text-brand">{i.value}</a> : i.value}
                        {i.note ? ` · ${i.note}` : ""}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Reveal>
        </section>
        <MapBand />
        <CtaBanner cta={cta} />
      </LoadState>
    </>
  );
}
