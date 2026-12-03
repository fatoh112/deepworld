import { useRef, type ReactNode } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";

/** Motion: a photo uncovers from the bottom and settles as it scrolls into view. */
export function RevealImage({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.2 });
  const reduce = useReducedMotion();
  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      {reduce ? (
        children
      ) : (
        <motion.div
          className="h-full w-full"
          initial={{ clipPath: "inset(100% 0% 0% 0%)", scale: 1.18 }}
          animate={inView ? { clipPath: "inset(0% 0% 0% 0%)", scale: 1 } : undefined}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        >
          {children}
        </motion.div>
      )}
    </div>
  );
}
