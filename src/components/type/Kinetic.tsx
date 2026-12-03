import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  wrap,
} from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { AreasContent } from "../../api/types";
import { usePage } from "../../hooks/usePage";
import { useLang } from "../../i18n/LangProvider";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// Arabic letters must stay joined, so everything here animates whole words or lines.

/** The names of the work areas, straight from the CMS in the current language. */
function useAreaNames() {
  const { section } = usePage("projects");
  return section<AreasContent>("catalog")?.items?.map((i) => i.name) ?? [];
}

function Band({ words, speed, tone }: { words: string[]; speed: number; tone: "solid" | "faint" }) {
  const { dir } = useLang();
  const reduce = useReducedMotion();
  const base = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 45, stiffness: 260 });
  const skew = useTransform(velocity, [-2500, 0, 2500], [9, 0, -9], { clamp: true });
  const sign = dir === "rtl" ? 1 : -1;
  const x = useTransform(base, (v) => `${sign * wrap(0, 50, v)}%`);
  const direction = useRef(1);
  const last = useRef(0);

  useAnimationFrame((time) => {
    const delta = Math.min(64, time - (last.current || time));
    last.current = time;
    if (reduce) return;
    // Scrolling up reverses the band; scrolling faster pushes it faster.
    const v = velocity.get();
    if (v < -20) direction.current = -1;
    else if (v > 20) direction.current = 1;
    const boost = 1 + Math.min(8, Math.abs(v) / 220);
    base.set(base.get() + direction.current * speed * boost * (delta / 1000));
  });

  const run = [...words, ...words];
  return (
    <div className="overflow-hidden">
      <motion.div className="flex w-max items-center" style={reduce ? undefined : { x, skewX: skew }}>
        {run.map((w, i) => (
          <span
            key={i}
            className={`flex items-center whitespace-nowrap font-display text-7xl font-bold leading-[1.5] sm:text-[130px] ${
              tone === "faint" ? "text-heading/15" : i % 2 ? "text-brand" : "text-heading"
            }`}
          >
            <span className="px-6 sm:px-10">{w}</span>
            <motion.span aria-hidden className="text-4xl text-brand sm:text-6xl" animate={reduce ? undefined : { rotate: 360 }} transition={{ duration: 8, ease: "linear", repeat: Infinity }}>
              ✦
            </motion.span>
          </span>
        ))}
      </motion.div>
    </div>
  );
}

/** Two giant rows running in opposite directions, bending and speeding up with the scroll. */
export function KineticBands() {
  const words = useAreaNames();
  if (words.length === 0) return null;
  return (
    <section aria-label={words.join(" · ")} className="overflow-hidden border-y border-line bg-paper py-8">
      <div aria-hidden>
        <Band words={words} speed={1.6} tone="solid" />
        <Band words={[...words].reverse()} speed={-1.2} tone="faint" />
      </div>
    </section>
  );
}

/** A headline whose giant last line keeps flipping through the work areas. */
export function RotatingWords({ lead }: { lead: string }) {
  const words = useAreaNames();
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);

  useEffect(() => {
    if (!inView || reduce || words.length < 2) return;
    const timer = window.setInterval(() => setI((n) => (n + 1) % words.length), 2200);
    return () => window.clearInterval(timer);
  }, [inView, reduce, words.length]);

  // The ref must exist from the first render, otherwise useInView never starts observing.
  if (words.length === 0) return <section ref={ref} className="min-h-[360px] bg-footer" />;
  const word = words[i % words.length];
  return (
    <section ref={ref} className="overflow-hidden bg-footer py-24 text-center text-white sm:py-36">
      <p className="px-5 font-display text-4xl text-white/70 sm:text-6xl">{lead}</p>
      {/* The mobile size keeps the longest area name on one line at 375px. */}
      <div className="relative mt-4 h-[1.7em] text-[40px] sm:text-8xl lg:text-[170px]" style={{ perspective: 900 }}>
        <AnimatePresence initial={false}>
          <motion.p
            key={word}
            className="absolute inset-x-0 whitespace-nowrap font-display font-bold leading-[1.6]"
            initial={{ y: "70%", rotateX: -85, opacity: 0, filter: "blur(14px)" }}
            animate={{ y: "0%", rotateX: 0, opacity: 1, filter: "blur(0px)" }}
            exit={{ y: "-70%", rotateX: 85, opacity: 0, filter: "blur(14px)" }}
            transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1] }}
          >
            <span className="bg-gradient-to-l from-[#7fd8cc] via-white to-[#7fd8cc] bg-[length:200%_100%] bg-clip-text text-transparent [animation:sheen_3s_linear_infinite]">
              {word}
            </span>
          </motion.p>
        </AnimatePresence>
      </div>
    </section>
  );
}

/** GSAP: the section pins and a large sentence assembles itself word by word as you scroll. */
export function PinnedStatement({ text }: { text?: string | null }) {
  const root = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();

  useGSAP(
    () => {
      if (reduce || !text) return;
      const tl = gsap.timeline({
        scrollTrigger: { trigger: root.current, start: "top 80px", end: "+=130%", pin: true, scrub: 0.5 },
      });
      tl.fromTo(
        ".k-word",
        { opacity: 0.07, scale: 1.7, y: 60, rotate: () => gsap.utils.random(-12, 12), filter: "blur(10px)" },
        { opacity: 1, scale: 1, y: 0, rotate: 0, filter: "blur(0px)", ease: "power2.out", stagger: 0.12 },
      ).to(".k-line", { scaleX: 1, ease: "none" });
    },
    { scope: root, dependencies: [text, reduce], revertOnUpdate: true },
  );

  if (!text) return null;
  // The outer div stays put for React; GSAP re-parents only the section inside it when pinning.
  return (
    <div>
    <section ref={root} className="flex min-h-[calc(100vh-80px)] items-center overflow-hidden bg-paper">
      <div className="mx-auto w-full max-w-[1200px] px-5 py-20 text-center">
        <p aria-label={text} className="font-display text-4xl font-bold leading-[1.7] text-heading sm:text-6xl lg:text-7xl">
          {text.split(" ").map((w, i) => (
            <span key={i} aria-hidden>
              <span className={`k-word inline-block ${i % 5 === 3 ? "text-brand" : ""}`}>{w}</span>{" "}
            </span>
          ))}
        </p>
        <div aria-hidden className="k-line mx-auto mt-10 h-1 w-64 bg-brand" style={{ transform: reduce ? undefined : "scaleX(0)" }} />
      </div>
    </section>
    </div>
  );
}
