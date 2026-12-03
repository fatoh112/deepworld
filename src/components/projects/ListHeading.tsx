import { useEffect, useRef, useState } from "react";
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  type MotionValue,
} from "motion/react";
import NumberFlow from "@number-flow/react";
import { useLang } from "../../i18n/LangProvider";

const ease = [0.76, 0, 0.24, 1] as const;

const wrap = (min: number, max: number, v: number) => ((((v - min) % (max - min)) + (max - min)) % (max - min)) + min;

/** Oversized words that drift behind the heading, speeding up and leaning with the scroll. */
function VelocityRow({ words, direction, velocity, className }: { words: string[]; direction: 1 | -1; velocity: MotionValue<number>; className: string }) {
  const reduce = useReducedMotion();
  const offset = useMotionValue(-25);
  const x = useTransform(offset, (v) => `${wrap(-50, 0, v)}%`);
  const skewX = useTransform(velocity, [-2500, 0, 2500], [14, 0, -14]);
  const heading = useRef<number>(direction);

  useAnimationFrame((_, delta) => {
    if (reduce) return;
    const v = velocity.get();
    if (v < -20) heading.current = -direction;
    else if (v > 20) heading.current = direction;
    offset.set(offset.get() + heading.current * (Math.min(delta, 60) / 1000) * (1.1 + Math.min(Math.abs(v) / 220, 9)));
  });

  return (
    <div dir="ltr" className="overflow-hidden">
      <motion.div className="flex w-max" style={{ x, skewX }}>
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0">
            {words.map((w) => (
              <span key={w} dir="auto" className={`flex items-center whitespace-nowrap px-6 font-display font-bold leading-[1.5] ${className}`}>
                {w}
                <span className="ms-12 inline-block h-4 w-4 rotate-45 bg-current" />
              </span>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  );
}

/** A round stamp: two counter-turning rings around the live number of projects. */
function CountStamp({ count, label }: { count: number; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const timer = window.setTimeout(() => setValue(count), 500);
    return () => window.clearTimeout(timer);
  }, [inView, count]);

  return (
    <motion.div
      ref={ref}
      className="relative grid h-36 w-36 shrink-0 place-items-center sm:h-48 sm:w-48"
      initial={reduce ? false : { scale: 0, rotate: -140 }}
      whileInView={{ scale: 1, rotate: 0 }}
      viewport={{ once: true }}
      transition={{ type: "spring", stiffness: 90, damping: 13, delay: 0.4 }}
    >
      <svg viewBox="0 0 200 200" className="absolute inset-0 text-brand" aria-hidden>
        <motion.circle cx="100" cy="100" r="94" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="2 12" strokeLinecap="round" style={{ transformOrigin: "100px 100px", transformBox: "view-box" }} animate={reduce ? undefined : { rotate: 360 }} transition={{ duration: 24, repeat: Infinity, ease: "linear" }} />
        <motion.circle cx="100" cy="100" r="80" fill="none" stroke="currentColor" strokeWidth="5" strokeDasharray="120 54 40 38" strokeLinecap="round" style={{ transformOrigin: "100px 100px", transformBox: "view-box" }} animate={reduce ? undefined : { rotate: -360 }} transition={{ duration: 11, repeat: Infinity, ease: "linear" }} />
        <motion.g style={{ transformOrigin: "100px 100px", transformBox: "view-box" }} animate={reduce ? undefined : { rotate: 360 }} transition={{ duration: 6, repeat: Infinity, ease: "linear" }}>
          <circle cx="100" cy="6" r="6" fill="currentColor" />
        </motion.g>
      </svg>
      <div className="text-center">
        <p className="font-display text-5xl font-bold leading-none text-heading sm:text-7xl" dir="ltr">
          <NumberFlow value={value} />
        </p>
        <p className="mx-auto mt-1 max-w-[5.5rem] text-[11px] font-semibold leading-tight text-brand sm:max-w-[7.5rem] sm:text-sm">{label}</p>
      </div>
    </motion.div>
  );
}

/** Kinetic title for the catalogue: sliding words, a marker wipe, a hand-drawn swash. */
export function ListHeading({ title, words, count }: { title: string; words: string[]; count: number }) {
  const { plural, dir } = useLang();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const { scrollY, scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const velocity = useSpring(useVelocity(scrollY), { damping: 45, stiffness: 320 });
  const sign = dir === "rtl" ? 1 : -1;
  const lead = useTransform(scrollYProgress, [0, 0.45, 1], [90 * sign, 0, -30 * sign]);
  const trail = useTransform(scrollYProgress, [0, 0.45, 1], [-90 * sign, 0, 30 * sign]);

  const parts = title.split(" ");
  const label = plural("projects.count", count).replace(/[0-9٠-٩]+/g, "").trim();
  const origin = dir === "rtl" ? "right" : "left";

  return (
    <div ref={ref} className="relative isolate">
      {words.length > 0 && (
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 -translate-y-1/2 -rotate-3 select-none">
          <VelocityRow words={words} direction={-1} velocity={velocity} className="text-[90px] text-heading/[0.055] sm:text-[170px]" />
          <VelocityRow words={[...words].reverse()} direction={1} velocity={velocity} className="text-[60px] text-brand/[0.09] sm:text-[110px]" />
        </div>
      )}
      <div className="mx-auto flex w-full max-w-[1320px] items-center justify-between gap-6 px-5 py-10 sm:px-8 sm:py-16">
        <h2 key={title} aria-label={title} className="font-display text-[56px] font-bold leading-[1.15] text-heading sm:text-8xl lg:text-[150px]">
          {parts.map((w, i) => {
            const last = i === parts.length - 1 && parts.length > 1;
            return (
              <motion.span key={`${w}-${i}`} aria-hidden className={`block w-fit ${last ? "-mt-[0.18em] ms-[0.6em]" : ""}`} style={reduce ? undefined : { x: i % 2 ? trail : lead }}>
                <span className="relative isolate inline-block">
                  {last && (
                    <motion.span
                      className="absolute -inset-x-[0.14em] -bottom-[0.1em] top-[0.2em] -z-10 -skew-x-6 bg-brand"
                      style={{ originX: dir === "rtl" ? 1 : 0 }}
                      initial={reduce ? false : { scaleX: 0 }}
                      animate={inView ? { scaleX: 1 } : undefined}
                      transition={{ duration: 0.8, delay: 0.55, ease }}
                    />
                  )}
                  <span className="-mx-[0.08em] -my-[0.22em] inline-block overflow-hidden px-[0.08em] py-[0.3em] align-bottom">
                    <motion.span
                      className={`inline-block ${last ? "text-white" : ""}`}
                      initial={reduce ? false : { y: "125%", rotate: 10 }}
                      animate={inView ? { y: "0%", rotate: 0 } : undefined}
                      transition={{ duration: 0.95, delay: 0.1 + i * 0.18, ease }}
                    >
                      {w}
                    </motion.span>
                  </span>
                  {last && (
                    <svg viewBox="0 0 400 40" preserveAspectRatio="none" className="absolute -bottom-[0.38em] left-0 h-[0.24em] w-full overflow-visible text-brand" style={{ transform: origin === "right" ? "scaleX(-1)" : undefined }}>
                      <motion.path
                        d="M4 26 C80 8 150 36 230 20 S340 6 396 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="7"
                        strokeLinecap="round"
                        initial={reduce ? false : { pathLength: 0, opacity: 0 }}
                        animate={inView ? { pathLength: 1, opacity: 1 } : undefined}
                        transition={{ duration: 1.1, delay: 1.05, ease: "easeInOut" }}
                      />
                    </svg>
                  )}
                </span>
              </motion.span>
            );
          })}
        </h2>
        <CountStamp count={count} label={label} />
      </div>
    </div>
  );
}
