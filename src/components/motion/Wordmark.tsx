import { useEffect, useRef } from "react";
import { animate, stagger } from "animejs";
import { useInView, useReducedMotion } from "motion/react";
import { useLang } from "../../i18n/LangProvider";

/** Anime.js: the footer name rises letter by letter. */
export function Wordmark({ text, className = "" }: { text: string; className?: string }) {
  const { dir } = useLang();
  const ref = useRef<HTMLParagraphElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!inView || reduce || !ref.current) return;
    const anim = animate(ref.current.querySelectorAll(".letter"), {
      translateY: ["105%", "0%"],
      opacity: [0, 1],
      duration: 1100,
      delay: stagger(60),
      ease: "outExpo",
    });
    return () => {
      anim.revert();
    };
  }, [inView, reduce]);

  return (
    // The name is Latin, so it is laid out left-to-right and aligned to the page's start side.
    <p ref={ref} dir="ltr" aria-label={text} className={`${className} ${dir === "rtl" ? "text-right" : "text-left"}`}>
      {[...text].map((ch, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden align-bottom">
          <span className="letter inline-block pb-[0.12em]" style={{ opacity: reduce ? 1 : 0 }}>
            {ch === " " ? " " : ch}
          </span>
        </span>
      ))}
    </p>
  );
}
