import { useRef } from "react";
import { useReducedMotion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/** GSAP SplitText: a heading whose words tumble into place. Words only, so Arabic letters stay joined. */
export function SplitHeading({ text = "", className }: { text?: string; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const reduce = useReducedMotion();
  useGSAP(
    () => {
      if (reduce || !ref.current) return;
      const split = SplitText.create(ref.current, { type: "words" });
      gsap.from(split.words, {
        y: 60,
        rotate: 6,
        opacity: 0,
        duration: 0.9,
        ease: "back.out(1.6)",
        stagger: 0.09,
        scrollTrigger: { trigger: ref.current, start: "top 90%", once: true },
      });
      return () => split.revert();
    },
    { dependencies: [text, reduce], revertOnUpdate: true },
  );
  return (
    <h2 key={text} ref={ref} className={className}>
      {text}
    </h2>
  );
}

/** GSAP ScrollTrigger scrub: words light up as the reader scrolls through the paragraph. */
export function ScrubText({ text = "", className }: { text?: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion();
  useGSAP(
    () => {
      if (reduce || !ref.current) return;
      gsap.fromTo(
        ref.current.querySelectorAll(".w"),
        { opacity: 0.16 },
        { opacity: 1, ease: "none", stagger: 0.1, scrollTrigger: { trigger: ref.current, start: "top 85%", end: "bottom 55%", scrub: true } },
      );
    },
    { scope: ref, dependencies: [text, reduce], revertOnUpdate: true },
  );
  return (
    <p ref={ref} className={className}>
      {text.split(" ").map((w, i) => (
        <span key={i} className="w">
          {w}{" "}
        </span>
      ))}
    </p>
  );
}
