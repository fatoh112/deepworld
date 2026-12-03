import { useRef, useState } from "react";
import { Link } from "react-router";
import { motion, useAnimationFrame, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, useVelocity, wrap } from "motion/react";
import { relativeDay, useLiveEvents } from "../../hooks/useLiveEvents";
import { useLang } from "../../i18n/LangProvider";

/** Motion: a running strip of the latest activity that speeds up while the page is scrolled. */
export function LiveTicker() {
  const { lang, dir, href, t } = useLang();
  const events = useLiveEvents(8);
  const reduce = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const base = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 300 });
  const sign = dir === "rtl" ? 1 : -1;
  // The list is rendered twice, so wrapping at half its width loops seamlessly.
  const x = useTransform(base, (v) => `${sign * wrap(0, 50, v)}%`);
  const last = useRef(0);

  useAnimationFrame((time) => {
    const delta = Math.min(64, time - (last.current || time));
    last.current = time;
    if (paused || reduce) return;
    const boost = 1 + Math.min(6, Math.abs(velocity.get()) / 350);
    base.set(base.get() + (delta / 1000) * 0.9 * boost);
  });

  if (events.length === 0) return null;
  const items = reduce ? events : [...events, ...events];

  return (
    <div
      aria-label={t("events.list_title")}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={`relative z-10 flex border-b border-white/10 bg-footer text-white ${reduce ? "overflow-x-auto" : "overflow-hidden"}`}
    >
      <span className="relative z-10 flex shrink-0 items-center gap-2 bg-brand px-4 text-sm font-semibold">
        <span className="relative flex h-2.5 w-2.5" aria-hidden>
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-70" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-white" />
        </span>
        {t("nav.events")}
      </span>
      <div className="min-w-0 flex-1 overflow-hidden">
        <motion.ul className="flex w-max" style={reduce ? undefined : { x }}>
          {items.map((e, i) => (
            <li key={`${e.slug}-${i}`} aria-hidden={i >= events.length || undefined}>
              <Link to={href(`/events/${e.slug}`)} tabIndex={i >= events.length ? -1 : 0} className="flex items-center gap-3 whitespace-nowrap px-7 py-4 text-sm hover:text-brand-soft">
                <span className="font-semibold">{e.title}</span>
                <span className="text-white/55">{relativeDay(e.starts_at, lang)}</span>
                <span className="h-1 w-1 rounded-full bg-white/40" aria-hidden />
              </Link>
            </li>
          ))}
        </motion.ul>
      </div>
    </div>
  );
}
