import { motion, useScroll, useSpring } from "motion/react";
import { useLang } from "../../i18n/LangProvider";

/** Motion: thin reading-progress bar that grows from the start side. */
export function ScrollProgress() {
  const { dir } = useLang();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 26, mass: 0.3 });
  return (
    <motion.div
      aria-hidden
      className="absolute inset-x-0 -bottom-px h-[3px] bg-brand"
      style={{ scaleX, transformOrigin: dir === "rtl" ? "100% 50%" : "0% 50%" }}
    />
  );
}
