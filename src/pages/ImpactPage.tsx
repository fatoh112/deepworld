import { lazy, Suspense, useRef } from "react";
import { useReducedMotion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { img } from "../api/client";
import type { AreaItem, AreasContent, CtaContent, HeroContent, ResultsContent, StatsContent } from "../api/types";
import { Counter } from "../components/motion/Counter";
import { RotatingWords } from "../components/type/Kinetic";
import { EventsCarousel } from "../components/live/EventsCarousel";
import { ShaderBackdrop } from "../components/motion/ShaderBackdrop";
import { CtaBanner, LoadState, PageHero, Reveal, SectionHeading, container } from "../components/site/blocks";
import { usePage } from "../hooks/usePage";
import { useLang } from "../i18n/LangProvider";

const Globe = lazy(() => import("../components/motion/Globe"));
gsap.registerPlugin(useGSAP, ScrollTrigger);

/** GSAP ScrollTrigger: on large screens the section pins while vertical scroll moves the photos sideways. */
function AreaStrip({ title, subtitle, items }: { title?: string; subtitle?: string; items: AreaItem[] }) {
  const { dir } = useLang();
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLUListElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(min-width: 1024px) and (min-height: 760px) and (prefers-reduced-motion: no-preference)", () => {
        const list = track.current;
        if (!list) return;
        list.style.overflow = "visible";
        const distance = () => Math.max(0, list.scrollWidth - list.clientWidth);
        gsap.to(list, {
          x: () => (dir === "rtl" ? distance() : -distance()),
          ease: "none",
          scrollTrigger: {
            trigger: section.current,
            start: "top 80px",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        });
        return () => {
          list.style.overflow = "";
        };
      });
      return () => media.revert();
    },
    { scope: section, dependencies: [dir, items.length], revertOnUpdate: true },
  );

  // The outer div stays put for React; GSAP re-parents only the section inside it when pinning.
  return (
    <div>
    <section ref={section} className="overflow-hidden py-16">
      <div className={container}>
        <SectionHeading title={title} subtitle={subtitle} />
      </div>
      <ul ref={track} className="mt-10 flex gap-4 overflow-x-auto px-5 pb-4 sm:px-8">
        {items.map((a) => (
          <li key={a.slug} className="relative isolate h-[440px] w-[300px] shrink-0 overflow-hidden bg-heading sm:w-[340px]">
            {a.image && <img src={img(a.image)} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover transition duration-700 hover:scale-105" />}
            <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-t from-footer via-footer/20 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 text-white">
              <h3 className="font-display text-4xl font-bold">{a.name}</h3>
              <p className="mt-1 text-base text-white/80">{a.tagline}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
    </div>
  );
}

export function ImpactPage() {
  const { plural } = useLang();
  const reduce = useReducedMotion();
  const { section, loading, error } = usePage("impact");
  const hero = section<HeroContent>("hero");
  const stats = section<StatsContent>("stats")?.items ?? [];
  const areas = section<AreasContent>("areas");
  const results = section<ResultsContent>("results");
  const cta = section<CtaContent>("cta");

  return (
    <>
      <PageHero hero={hero} crumb={hero?.title ?? ""} />
      <LoadState loading={loading} error={error}>
        {stats.length > 0 && (
          <section className="relative isolate bg-heading text-white">
            <ShaderBackdrop />
            <ul className={`${container} grid gap-x-16 gap-y-14 py-24 sm:grid-cols-2`}>
              {stats.map((s, i) => (
                <li key={s.label} className="border-t border-white/20 pt-8 sm:pe-10">
                  <Reveal delay={(i % 2) * 0.1}>
                    <p className="font-display text-8xl font-bold leading-none lg:text-[140px]" dir="ltr">
                      <Counter value={s.value} />
                    </p>
                    <p className="mt-4 text-2xl">{s.label}</p>
                    {s.detail && <p className="mt-1 text-white/60">{s.detail}</p>}
                  </Reveal>
                </li>
              ))}
            </ul>
          </section>
        )}

        <RotatingWords lead={areas?.title ?? ""} />

        {areas && (areas.items?.length ?? 0) > 0 && (
          <AreaStrip title={areas.title} subtitle={areas.subtitle} items={areas.items?.slice(0, areas.limit ?? 24) ?? []} />
        )}

        {results && (
          <>
            <section className={`${container} py-24 sm:py-32`}>
              <SectionHeading title={results.title} subtitle={results.subtitle} />
              <ul className="mt-12 border-t border-heading">
                {results.items?.map((r) => (
                  <li key={r.label} className="border-b border-line py-8">
                    <Reveal className="grid items-baseline gap-3 md:grid-cols-12">
                      <p className="font-display text-7xl font-bold leading-none text-brand md:col-span-4" dir="ltr">
                        <Counter value={r.value} />
                      </p>
                      <p className="font-display text-4xl font-bold text-heading md:col-span-3">{r.label}</p>
                      <p className="text-lg leading-8 md:col-span-5">{r.text}</p>
                    </Reveal>
                  </li>
                ))}
              </ul>
            </section>

            <section className="bg-surface">
              <div className={`${container} py-24 sm:py-32`}>
                <SectionHeading title={results.map_title} subtitle={results.map_subtitle} />
                <div className="mt-12 grid items-center gap-10 lg:grid-cols-12">
                  <ul className="lg:col-span-6">
                    {results.regions?.map((r, i) => (
                      <li key={r.name} className="border-b border-heading/20">
                        <Reveal delay={i * 0.08} className="flex items-baseline justify-between gap-6 py-7">
                          <p className="font-display text-3xl font-bold text-heading">{r.name}</p>
                          <p className="text-lg text-brand">{plural("impact.projects", r.projects)}</p>
                        </Reveal>
                      </li>
                    ))}
                  </ul>
                  <div className="h-[360px] lg:col-span-6 lg:h-[460px]">
                    <Suspense fallback={null}>
                      <Globe spin={!reduce} />
                    </Suspense>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}

        <EventsCarousel />
        <CtaBanner cta={cta} />
      </LoadState>
    </>
  );
}
