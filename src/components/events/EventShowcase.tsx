import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { AnimatePresence, motion, useInView, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import NumberFlow from "@number-flow/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { img } from "../../api/client";
import type { EventItem } from "../../api/types";
import { useLang } from "../../i18n/LangProvider";
import { eventParts } from "../../lib/format";
import { Magnetic } from "../fx/Effects";
import { TiltMedia, Words, group, rise, word } from "../projects/Showcase";
import { btnPrimary } from "../site/blocks";

const ease = [0.76, 0, 0.24, 1] as const;

/** A day number that rolls up from zero when it scrolls into view. */
function RollingDay({ day, className }: { day: string; className: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const [value, setValue] = useState(0);
  const target = Number(day);

  useEffect(() => {
    if (!inView || !Number.isFinite(target)) return;
    const timer = window.setTimeout(() => setValue(target), 250);
    return () => window.clearTimeout(timer);
  }, [inView, target]);

  return (
    <span ref={ref} className={className}>
      {Number.isFinite(target) ? <NumberFlow value={value} transformTiming={{ duration: 1100, easing: "cubic-bezier(.22,1,.36,1)" }} spinTiming={{ duration: 1100, easing: "cubic-bezier(.22,1,.36,1)" }} /> : day}
    </span>
  );
}

function StatusDot({ status }: { status: string }) {
  const live = status === "ongoing";
  return (
    <span className="relative flex h-2.5 w-2.5" aria-hidden>
      {live && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-70" />}
      <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${status === "past" ? "bg-ink/40" : "bg-brand"}`} />
    </span>
  );
}

/** The newest event: curtain reveal, word-by-word title, and it grows into place on scroll. */
export function FeaturedEvent({ e }: { e: EventItem }) {
  const { t, href, lang, dir } = useLang();
  const d = eventParts(e.starts_at, lang);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.2 });
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const scale = useSpring(useTransform(scrollYProgress, [0, 1], [0.84, 1]), { stiffness: 90, damping: 20 });
  const tilt = useTransform(scrollYProgress, [0, 1], [dir === "rtl" ? -3 : 3, 0]);
  const hiddenClip = dir === "rtl" ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)";

  return (
    <div ref={ref}>
      <AnimatePresence mode="wait">
        <motion.article key={e.slug} className="grid gap-8 lg:grid-cols-12 lg:gap-12" variants={group} initial={reduce ? false : "hidden"} animate={inView ? "show" : "hidden"} exit="out">
          <motion.div className="lg:col-span-8" style={reduce ? undefined : { scale, rotate: tilt }}>
            <motion.div
              variants={{
                hidden: { clipPath: hiddenClip, x: dir === "rtl" ? 60 : -60 },
                show: { clipPath: "inset(0% 0% 0% 0%)", x: 0, transition: { duration: 1, ease } },
                out: { opacity: 0, scale: 0.94, transition: { duration: 0.28 } },
              }}
            >
              <TiltMedia image={e.image} className="aspect-[16/9]" float={false} />
            </motion.div>
          </motion.div>
          <motion.div className="flex flex-col justify-end lg:col-span-4" variants={group}>
            {d && (
              <motion.p variants={rise} className="font-display text-heading">
                <RollingDay day={d.day} className="-mb-5 block text-8xl font-bold leading-none lg:-mb-8 lg:text-[130px]" />
                <span className="text-2xl">
                  {d.month} {d.year}
                </span>
              </motion.p>
            )}
            <motion.p variants={rise} className="mt-6 flex items-center gap-3 text-sm font-semibold text-brand">
              <StatusDot status={e.status} />
              {t(`events.status.${e.status}`)}
              <motion.span aria-hidden className="h-px bg-brand" variants={{ hidden: { width: 0 }, show: { width: 56, transition: { duration: 0.8, ease } } }} />
            </motion.p>
            <motion.h3 variants={group} aria-label={e.title} className="mt-2 font-display text-4xl font-bold leading-[1.35] text-heading">
              <Words text={e.title} variants={word} />
            </motion.h3>
            {e.summary && (
              <motion.p variants={rise} className="mt-3 leading-8">
                {e.summary}
              </motion.p>
            )}
            <motion.div variants={rise} className="mt-7">
              <Magnetic>
                <Link to={href(`/events/${e.slug}`)} className={btnPrimary}>
                  {t("events.details")}
                </Link>
              </Magnetic>
            </motion.div>
          </motion.div>
        </motion.article>
      </AnimatePresence>
    </div>
  );
}

function EventRow({ e, index }: { e: EventItem; index: number }) {
  const { t, href, lang, dir } = useLang();
  const reduce = useReducedMotion();
  const d = eventParts(e.starts_at, lang);
  const Arrow = dir === "rtl" ? ArrowLeft : ArrowRight;
  const nudge = dir === "rtl" ? "group-hover:-translate-x-2" : "group-hover:translate-x-2";
  const shift = dir === "rtl" ? "group-hover:-translate-x-3" : "group-hover:translate-x-3";

  return (
    <motion.div
      layout
      initial={reduce ? false : { opacity: 0, y: 70, rotateX: 22 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      exit={{ opacity: 0, scale: 0.9, filter: "blur(8px)", transition: { duration: 0.25 } }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ type: "spring", stiffness: 80, damping: 17, delay: (index % 3) * 0.08 }}
    >
      <Link to={href(`/events/${e.slug}`)} className="group relative isolate grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-4 border-b border-line py-8 md:grid-cols-[7rem_1fr_14rem_3rem] md:gap-x-10">
        {/* Tint that sweeps across the row on hover, and a line that draws along its foot. */}
        <span aria-hidden className={`absolute -inset-x-4 inset-y-0 -z-10 scale-x-0 bg-brand-soft/60 transition-transform duration-500 ease-out group-hover:scale-x-100 ${dir === "rtl" ? "origin-right" : "origin-left"}`} />
        <motion.span
          aria-hidden
          className={`absolute inset-x-0 -bottom-px h-0.5 bg-brand ${dir === "rtl" ? "origin-right" : "origin-left"}`}
          initial={reduce ? false : { scaleX: 0 }}
          whileInView={{ scaleX: [0, 1, 0] }}
          viewport={{ once: true }}
          transition={{ duration: 1.5, delay: 0.3, ease }}
        />
        {d && (
          <p className="font-display text-heading transition-colors group-hover:text-brand">
            <RollingDay day={d.day} className="block text-5xl font-bold leading-none" />
            <span className="text-base">{d.month}</span>
          </p>
        )}
        <div className={`transition-transform duration-500 ${shift}`}>
          <p className="flex items-center gap-2 text-sm text-brand">
            <StatusDot status={e.status} />
            {t(`events.status.${e.status}`)}
            {d ? ` · ${d.time}` : ""}
          </p>
          <h3 className="mt-1 font-display text-2xl font-bold leading-snug text-heading transition-colors group-hover:text-brand sm:text-3xl">{e.title}</h3>
          {e.summary && <p className="mt-2 line-clamp-2 text-base leading-7">{e.summary}</p>}
        </div>
        <div data-cursor className="relative col-span-2 aspect-[16/9] overflow-hidden bg-surface shadow-soft transition-all duration-500 group-hover:-rotate-2 group-hover:scale-110 group-hover:shadow-card md:col-span-1">
          {e.image && <img src={img(e.image)} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />}
          <span aria-hidden className="sweep pointer-events-none absolute inset-y-0 left-0 w-1/4" />
        </div>
        <Arrow className={`hidden h-7 w-7 justify-self-end text-heading transition duration-300 group-hover:scale-125 group-hover:text-brand md:block ${nudge}`} aria-hidden />
      </Link>
    </motion.div>
  );
}

/** Remaining events: rows tip up into view and glide when the list changes. */
export function EventRows({ items }: { items: EventItem[] }) {
  return (
    <motion.div layout className="mt-20 border-t border-line" style={{ perspective: 1400 }}>
      <AnimatePresence mode="popLayout">
        {items.map((e, i) => (
          <EventRow key={e.slug} e={e} index={i} />
        ))}
      </AnimatePresence>
    </motion.div>
  );
}
