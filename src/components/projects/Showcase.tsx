import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router";
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionTemplate,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
  type Variants,
} from "motion/react";
import NumberFlow from "@number-flow/react";
import { img } from "../../api/client";
import { useLang } from "../../i18n/LangProvider";
import { Magnetic } from "../fx/Effects";
import { btnOutline, btnPrimary } from "../site/blocks";
import { useDonate } from "../site/Layout";
import { Scene } from "./Scenes";

export interface ProjectItem {
  slug: string;
  title: string;
  summary: string;
  image: string | null;
  category: string;
  goal: number;
  raised: number;
  urgent: boolean;
  sample?: boolean;
}

export const pct = (p: ProjectItem) => (p.goal > 0 ? Math.min(100, Math.round((p.raised / p.goal) * 100)) : 0);
const ease = [0.76, 0, 0.24, 1] as const;

/** Category tabs with a pill that glides to the hovered tab and an underline that slides to the active one. */
export function CategoryTabs({ tabs, active, onChange, label }: { tabs: { slug: string; name: string }[]; active: string; onChange: (slug: string) => void; label?: string }) {
  const { t } = useLang();
  const [hover, setHover] = useState<string | null>(null);
  return (
    <motion.ul
      aria-label={label ?? t("projects.filter_label")}
      className="mt-10 flex gap-2 overflow-x-auto border-b border-line [scrollbar-width:none]"
      onPointerLeave={() => setHover(null)}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true }}
      variants={{ show: { transition: { staggerChildren: 0.06 } } }}
    >
      {tabs.map((c) => {
        const isActive = active === c.slug;
        return (
          <motion.li key={c.slug} className="shrink-0" variants={{ hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0 } }}>
            <button
              type="button"
              aria-pressed={isActive}
              onClick={() => onChange(c.slug)}
              onPointerEnter={() => setHover(c.slug)}
              className={`relative px-3 pb-4 pt-2 text-base transition-colors focus-visible:outline-2 focus-visible:outline-brand ${
                isActive ? "font-semibold text-heading" : "text-ink hover:text-heading"
              }`}
            >
              {hover === c.slug && (
                <motion.span layoutId="tab-hover" className="absolute inset-x-0 bottom-3 top-0 -z-10 rounded-sm bg-brand-soft" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
              )}
              {c.name}
              {isActive && <motion.span layoutId="tab-active" className="absolute inset-x-0 -bottom-px h-[3px] bg-brand" transition={{ type: "spring", stiffness: 380, damping: 30 }} />}
            </button>
          </motion.li>
        );
      })}
    </motion.ul>
  );
}

/** The artwork leans toward the pointer in 3D, floats gently and catches a moving light. */
export function TiltMedia({ image, className, children, art, float = true }: { image: string | null; className: string; children?: ReactNode; art?: ReactNode; float?: boolean }) {
  const reduce = useReducedMotion();
  const rx = useSpring(0, { stiffness: 140, damping: 16 });
  const ry = useSpring(0, { stiffness: 140, damping: 16 });
  const gx = useSpring(50, { stiffness: 140, damping: 20 });
  const gy = useSpring(50, { stiffness: 140, damping: 20 });
  const glare = useMotionTemplate`radial-gradient(420px circle at ${gx}% ${gy}%, rgba(255,255,255,0.55), transparent 60%)`;

  return (
    <div className={className} style={{ perspective: 1100 }}>
      <motion.div
        data-cursor
        className="group relative h-full w-full overflow-hidden bg-surface shadow-card"
        style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        onPointerMove={(e) => {
          if (reduce || e.pointerType !== "mouse") return;
          const r = e.currentTarget.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width;
          const py = (e.clientY - r.top) / r.height;
          ry.set((px - 0.5) * 12);
          rx.set((0.5 - py) * 10);
          gx.set(px * 100);
          gy.set(py * 100);
        }}
        onPointerLeave={() => {
          rx.set(0);
          ry.set(0);
        }}
      >
        {image && (
          // The picture and its motion graphics float together, so they stay aligned.
          // Photos with lettering on them pass float={false} so nothing gets cropped away.
          <motion.div
            className="relative h-full w-full"
            style={{ scale: float ? 1.07 : 1 }}
            animate={reduce || !float ? undefined : { y: ["-1.6%", "1.6%"], scale: [1.07, 1.11] }}
            transition={{ duration: 5, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" }}
          >
            <img src={img(image)} alt="" className="h-full w-full object-cover" />
            {art}
          </motion.div>
        )}
        <motion.div aria-hidden className="pointer-events-none absolute inset-0 opacity-0 mix-blend-soft-light transition-opacity duration-300 group-hover:opacity-100" style={{ background: glare }} />
        <div aria-hidden className="sweep pointer-events-none absolute inset-y-0 left-0 w-1/4" />
        {children}
      </motion.div>
    </div>
  );
}

function Badge({ p }: { p: ProjectItem }) {
  const { t } = useLang();
  if (!p.sample && !p.urgent) return null;
  return <span className="absolute start-0 top-0 bg-heading px-3 py-1.5 text-xs font-semibold text-white">{p.sample ? "نموذج تجريبي" : t("projects.urgent")}</span>;
}

/** Amount that rolls up from zero and a bar that springs to its mark, with a live pulse at its head. */
function Funding({ p, large }: { p: ProjectItem; large?: boolean }) {
  const { t, settings, dir } = useLang();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [value, setValue] = useState({ raised: 0, percent: 0 });
  const percent = pct(p);
  const symbol = settings.currency_symbol ?? "";

  useEffect(() => {
    if (!inView) return;
    const timer = window.setTimeout(() => setValue({ raised: p.raised, percent }), 350);
    return () => window.clearTimeout(timer);
  }, [inView, p.raised, percent]);

  return (
    <div ref={ref}>
      <div className="flex items-end justify-between gap-4">
        <p className={`font-display font-bold leading-none text-heading ${large ? "text-5xl sm:text-6xl" : "text-3xl"}`} dir="ltr">
          <NumberFlow value={value.raised} locales="en" suffix={` ${symbol}`} transformTiming={{ duration: 1400, easing: "cubic-bezier(.22,1,.36,1)" }} spinTiming={{ duration: 1400, easing: "cubic-bezier(.22,1,.36,1)" }} />
        </p>
        <p className="text-sm text-ink">{t("projects.of_goal", { goal: `${p.goal.toLocaleString("en")} ${symbol}`.trim() })}</p>
      </div>
      <div className="relative mt-4 h-2 bg-line" role="progressbar" aria-label={t("projects.progress_label")} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
        <motion.div
          className="stripes absolute inset-y-0 start-0 bg-brand"
          initial={{ width: "0%" }}
          animate={{ width: `${value.percent}%` }}
          transition={{ type: "spring", stiffness: 55, damping: 12 }}
        >
          <span aria-hidden className={`absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-brand ${dir === "rtl" ? "-left-2" : "-right-2"}`}>
            <span className="absolute inset-0 animate-ping rounded-full bg-brand opacity-60" />
          </span>
        </motion.div>
      </div>
      <p className="mt-3 text-sm font-semibold text-brand" dir="ltr" style={{ textAlign: dir === "rtl" ? "right" : "left" }}>
        <NumberFlow value={value.percent} suffix="%" />
      </p>
    </div>
  );
}

function Action({ p, primary }: { p: ProjectItem; primary?: boolean }) {
  const { t, href } = useLang();
  const { open } = useDonate();
  const cls = primary ? btnPrimary : btnOutline;
  return (
    <Magnetic>
      {p.sample ? (
        <button type="button" onClick={() => open(p.title)} className={cls}>
          {t("common.donate_now")}
        </button>
      ) : (
        <Link to={href(`/projects/${p.slug}`)} className={cls}>
          {t("projects.view")}
        </Link>
      )}
    </Magnetic>
  );
}

export function Words({ text, variants }: { text: string; variants: Variants }) {
  return (
    <>
      {text.split(" ").map((w, i) => (
        <span key={i} aria-hidden>
          <span className="-my-[0.2em] inline-block overflow-hidden py-[0.25em] align-bottom">
            <motion.span className="inline-block" variants={variants}>
              {w}
            </motion.span>
          </span>{" "}
        </span>
      ))}
    </>
  );
}

export const group: Variants ={ hidden: {}, show: { transition: { staggerChildren: 0.09, delayChildren: 0.15 } }, out: { transition: { staggerChildren: 0.02 } } };
export const rise: Variants ={ hidden: { opacity: 0, y: 36 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease } }, out: { opacity: 0, y: -24, transition: { duration: 0.22 } } };
export const word: Variants ={ hidden: { y: "120%", rotate: 8 }, show: { y: "0%", rotate: 0, transition: { duration: 0.75, ease } }, out: { y: "-120%", transition: { duration: 0.25 } } };

/** Funding share as a ring that draws itself in the corner of the artwork. */
function PercentRing({ p }: { p: ProjectItem }) {
  const percent = pct(p);
  return (
    <motion.div
      aria-hidden
      className="absolute bottom-3 end-3 grid h-20 w-20 place-items-center rounded-full bg-paper shadow-card sm:bottom-5 sm:end-5 sm:h-28 sm:w-28"
      initial={{ scale: 0, rotate: -90 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ type: "spring", stiffness: 120, damping: 12, delay: 0.9 }}
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90 text-brand">
        <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeOpacity="0.18" strokeWidth="7" />
        <motion.circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: percent / 100 }} transition={{ duration: 1.6, delay: 1.1, ease }} />
      </svg>
      <span className="font-display text-2xl font-bold text-heading sm:text-3xl" dir="ltr">
        {percent}%
      </span>
    </motion.div>
  );
}

/** The category name, huge and faint, sliding across behind the lead project. */
function GhostWord({ text, progress }: { text: string; progress: MotionValue<number> }) {
  const { dir } = useLang();
  const x = useTransform(progress, [0, 1], dir === "rtl" ? ["-30%", "25%"] : ["30%", "-25%"]);
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-16 -z-10 flex select-none justify-center sm:-top-28">
      <AnimatePresence mode="wait">
        <motion.span key={text} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.span className="block whitespace-nowrap font-display text-[110px] font-bold leading-[1.5] text-brand/[0.08] sm:text-[240px]" style={{ x }}>
            {text}
          </motion.span>
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

const blurWord: Variants = {
  hidden: { opacity: 0, y: 14, filter: "blur(8px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.5 } },
  out: { opacity: 0, filter: "blur(6px)", transition: { duration: 0.18 } },
};

/** The lead project: changes with a curtain reveal, and grows into place as the page scrolls. */
export function FeaturedProject({ p, category }: { p: ProjectItem; category: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.2 });
  const reduce = useReducedMotion();
  const { dir } = useLang();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const scale = useSpring(useTransform(scrollYProgress, [0, 1], [0.82, 1]), { stiffness: 90, damping: 20 });
  const tilt = useTransform(scrollYProgress, [0, 1], [dir === "rtl" ? -4 : 4, 0]);
  const hiddenClip = dir === "rtl" ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)";
  const { scrollYProgress: passing } = useScroll({ target: ref, offset: ["start end", "end start"] });

  return (
    <div ref={ref} className="relative isolate">
      <GhostWord text={category} progress={passing} />
      <AnimatePresence mode="wait">
        <motion.article key={p.slug} className="grid gap-8 lg:grid-cols-12 lg:gap-12" variants={group} initial={reduce ? false : "hidden"} animate={inView ? "show" : "hidden"} exit="out">
          <motion.div className="lg:col-span-7" style={reduce ? undefined : { scale, rotate: tilt }}>
            <motion.div
              variants={{
                hidden: { clipPath: hiddenClip, x: dir === "rtl" ? 60 : -60 },
                show: { clipPath: "inset(0% 0% 0% 0%)", x: 0, transition: { duration: 1, ease } },
                out: { opacity: 0, scale: 0.94, transition: { duration: 0.28 } },
              }}
            >
              <TiltMedia image={p.image} className="aspect-[16/10]" art={p.sample && <Scene category={p.category} />}>
                <Badge p={p} />
                {inView && <PercentRing p={p} />}
              </TiltMedia>
            </motion.div>
          </motion.div>
          <motion.div className="flex flex-col justify-center lg:col-span-5" variants={group}>
            <motion.p variants={rise} className="flex items-center gap-3 text-sm font-semibold text-brand">
              <motion.span aria-hidden className="h-px bg-brand" variants={{ hidden: { width: 0 }, show: { width: 48, transition: { duration: 0.8, ease } } }} />
              {category}
            </motion.p>
            <motion.h3 variants={group} aria-label={p.title} className="mt-3 font-display text-5xl font-bold leading-[1.3] text-heading sm:text-7xl lg:text-[82px]">
              <Words text={p.title} variants={word} />
            </motion.h3>
            <motion.svg aria-hidden viewBox="0 0 300 24" preserveAspectRatio="none" className="mt-1 h-4 w-56 text-brand">
              <motion.path
                d="M3 15 q18 -14 37 0 t37 0 t37 0 t37 0 t37 0 t37 0 t37 0 t35 0"
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
                variants={{ hidden: { pathLength: 0, opacity: 0 }, show: { pathLength: 1, opacity: 1, transition: { duration: 1.3, delay: 0.5, ease: "easeInOut" } }, out: { opacity: 0 } }}
              />
            </motion.svg>
            <motion.p variants={{ hidden: {}, show: { transition: { staggerChildren: 0.045 } } }} aria-label={p.summary} className="mt-4 text-lg leading-8 text-ink">
              {p.summary.split(" ").map((w, i) => (
                <span key={i} aria-hidden>
                  <motion.span variants={blurWord} className="inline-block">
                    {w}
                  </motion.span>{" "}
                </span>
              ))}
            </motion.p>
            <motion.div variants={rise} className="pt-10">
              <Funding p={p} large />
              <div className="mt-6">
                <Action p={p} primary />
              </div>
            </motion.div>
          </motion.div>
        </motion.article>
      </AnimatePresence>
    </div>
  );
}

/** The remaining projects: cards flip up on arrival and glide to new places when filtered. */
export function ProjectGrid({ items, nameOf }: { items: ProjectItem[]; nameOf: (slug: string) => string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div layout className="mt-24 grid gap-x-10 gap-y-20 border-t border-line pt-16 md:grid-cols-2" style={{ perspective: 1400 }}>
      <AnimatePresence mode="popLayout">
        {items.map((p, i) => (
          <motion.article
            key={p.slug}
            layout
            className="flex h-full flex-col"
            initial={reduce ? false : { opacity: 0, y: 90, rotateX: 28, scale: 0.9 }}
            whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7, filter: "blur(8px)", transition: { duration: 0.3 } }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ type: "spring", stiffness: 80, damping: 16, delay: (i % 2) * 0.14 }}
          >
            <TiltMedia image={p.image} className="aspect-[3/2]" art={p.sample && <Scene category={p.category} />}>
              <Badge p={p} />
            </TiltMedia>
            <div className="flex flex-1 flex-col pt-6">
              <p className="text-sm font-semibold text-brand">{nameOf(p.category)}</p>
              <h3 className="mt-2 font-display text-3xl font-bold leading-[1.35] text-heading">{p.title}</h3>
              <p className="mt-3 line-clamp-2 text-base leading-8 text-ink">{p.summary}</p>
              <div className="mt-auto pt-7">
                <Funding p={p} />
                <div className="mt-5">
                  <Action p={p} />
                </div>
              </div>
            </div>
          </motion.article>
        ))}
      </AnimatePresence>
    </motion.div>
  );
}
