import { useRef } from "react";
import { useInView, useReducedMotion } from "motion/react";
import { animated, useSpring } from "react-spring";

/** React Spring: counts up values such as "25,000+" or "500k" once they are visible. */
export function Counter({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const match = value.match(/^(\D*)([\d,.]+)(.*)$/);
  const target = match ? Number(match[2].replace(/,/g, "")) : 0;
  const { n } = useSpring({ n: inView ? target : 0, config: { mass: 1, tension: 45, friction: 22, clamp: true } });

  if (!match || reduce || !Number.isFinite(target)) return <span ref={ref}>{value}</span>;
  const [, prefix, digits, suffix] = match;
  const format = (v: number) => {
    const whole = Math.round(v);
    return `${prefix}${digits.includes(",") ? whole.toLocaleString("en") : whole}${suffix}`;
  };
  return (
    <span ref={ref} className="tabular-nums">
      <animated.span>{n.to(format)}</animated.span>
    </span>
  );
}
