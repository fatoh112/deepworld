import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { img } from "../../api/client";
import { relativeDay, useLiveEvents } from "../../hooks/useLiveEvents";
import { useLang } from "../../i18n/LangProvider";
import { container, SectionHeading } from "../site/blocks";

const DELAY = 4200;

/** Embla: an auto-advancing, draggable reel of the latest events. */
export function EventsCarousel() {
  const { dir, lang, href, t } = useLang();
  const events = useLiveEvents(8);
  const reduce = useReducedMotion();
  const [viewport, embla] = useEmblaCarousel(
    { loop: true, align: "start", direction: dir },
    reduce ? [] : [Autoplay({ delay: DELAY, stopOnInteraction: false, stopOnMouseEnter: true })],
  );
  const [index, setIndex] = useState(0);

  const onSelect = useCallback(() => embla && setIndex(embla.selectedScrollSnap()), [embla]);
  useEffect(() => {
    if (!embla) return;
    embla.on("select", onSelect).on("reInit", onSelect);
    return () => {
      embla.off("select", onSelect).off("reInit", onSelect);
    };
  }, [embla, onSelect]);

  if (events.length === 0) return null;
  const Prev = dir === "rtl" ? ArrowRight : ArrowLeft;
  const Next = dir === "rtl" ? ArrowLeft : ArrowRight;
  const arrow = "flex h-12 w-12 items-center justify-center border border-heading text-heading transition hover:bg-heading hover:text-white";

  return (
    <section className="overflow-hidden border-t border-line py-24">
      <div className={container}>
        <SectionHeading title={t("events.list_title")} />
        <div ref={viewport} className="mt-12 cursor-grab overflow-hidden active:cursor-grabbing" dir={dir}>
          <ul className="-ms-6 flex touch-pan-y">
            {events.map((e, i) => (
              <li key={e.slug} className="min-w-0 shrink-0 grow-0 basis-[85%] ps-6 sm:basis-1/2 lg:basis-[38%]">
                <Link to={href(`/events/${e.slug}`)} data-cursor className="group block" draggable={false}>
                  <div className="aspect-[16/11] overflow-hidden bg-surface">
                    {e.image && (
                      <img
                        src={img(e.image)}
                        alt=""
                        draggable={false}
                        className={`h-full w-full object-cover transition duration-[1200ms] group-hover:scale-110 ${i === index ? "scale-105" : "scale-100"}`}
                      />
                    )}
                  </div>
                  <p className="mt-4 text-sm text-brand">{relativeDay(e.starts_at, lang)}</p>
                  <h3 className="mt-1 line-clamp-2 font-display text-3xl font-bold leading-snug text-heading group-hover:text-brand">{e.title}</h3>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-10 flex items-center gap-6">
          <div className="h-[3px] flex-1 overflow-hidden bg-line">
            <div className="h-full bg-brand transition-all duration-700" style={{ width: `${((index + 1) / events.length) * 100}%` }} />
          </div>
          <button type="button" aria-label={t("common.previous")} onClick={() => embla?.scrollPrev()} className={arrow}>
            <Prev className="h-5 w-5" />
          </button>
          <button type="button" aria-label={t("common.next")} onClick={() => embla?.scrollNext()} className={arrow}>
            <Next className="h-5 w-5" />
          </button>
        </div>
      </div>
    </section>
  );
}
