import { useEffect, useRef, useState, type ReactNode } from "react";
import { useLocation } from "react-router";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { BRAND } from "../../brand";

const ease = [0.76, 0, 0.24, 1] as const;

/** Opening curtain with the logo, shown once per browser session. */
export function Intro() {
  const reduce = useReducedMotion();
  const [show, setShow] = useState(() => {
    try {
      return !sessionStorage.getItem("dw-intro");
    } catch {
      return false;
    }
  });
  useEffect(() => {
    if (!show) return;
    const timer = window.setTimeout(() => {
      setShow(false);
      try {
        sessionStorage.setItem("dw-intro", "1");
      } catch {
        /* storage may be unavailable */
      }
    }, 1700);
    return () => window.clearTimeout(timer);
  }, [show]);
  if (reduce) return null;
  return (
    <AnimatePresence>
      {show && (
        <motion.div aria-hidden className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-6 bg-paper" exit={{ y: "-100%" }} transition={{ duration: 0.9, ease }}>
          <motion.img src={BRAND.logo} alt="" className="h-40 w-auto" initial={{ scale: 0.6, opacity: 0, rotate: -8 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} transition={{ duration: 0.8, ease }} />
          <div className="h-[3px] w-48 overflow-hidden bg-line">
            <motion.div className="h-full bg-brand" initial={{ width: "0%" }} animate={{ width: "100%" }} transition={{ duration: 1.4, ease }} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** A short, soft fade that eases the swap between pages. */
export function RouteWipe() {
  const { pathname } = useLocation();
  const reduce = useReducedMotion();
  const first = useRef(pathname);
  const [moved, setMoved] = useState(false);
  useEffect(() => {
    if (pathname !== first.current) setMoved(true);
  }, [pathname]);
  if (reduce || !moved) return null;
  return (
    // Starts below the header so the navigation never blinks.
    <motion.div
      key={pathname}
      aria-hidden
      className="pointer-events-none fixed inset-x-0 bottom-0 top-20 z-30 bg-paper"
      initial={{ opacity: 0.85 }}
      animate={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
    />
  );
}

/** A small, faint ring that follows the pointer and grows slightly over clickable things (mouse only). */
export function Cursor() {
  const reduce = useReducedMotion();
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  // Stiff, well-damped spring: it keeps up with the pointer without trailing or bouncing.
  const sx = useSpring(x, { stiffness: 1200, damping: 70, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 1200, damping: 70, mass: 0.4 });
  const [state, setState] = useState<"idle" | "link" | "media">("idle");
  const fine = typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches;

  useEffect(() => {
    if (!fine || reduce) return;
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const el = e.target as Element;
      setState(el.closest?.("[data-cursor]") ? "media" : el.closest?.("a,button,select,[role=tab]") ? "link" : "idle");
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [fine, reduce, x, y]);

  if (!fine || reduce) return null;
  const size = state === "media" ? 30 : state === "link" ? 24 : 16;
  return (
    <motion.div aria-hidden className="pointer-events-none fixed left-0 top-0 z-[80]" style={{ x: sx, y: sy }}>
      <motion.div
        className="-translate-x-1/2 -translate-y-1/2 rounded-full border border-brand"
        animate={{ width: size, height: size, opacity: state === "idle" ? 0.35 : 0.65 }}
        transition={{ duration: 0.18, ease: "easeOut" }}
      />
    </motion.div>
  );
}

/** Pulls its child slightly toward the pointer. */
export function Magnetic({ children, className = "inline-block" }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  const x = useSpring(0, { stiffness: 200, damping: 14 });
  const y = useSpring(0, { stiffness: 200, damping: 14 });
  return (
    <motion.div
      className={className}
      style={{ x, y }}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * 0.35);
        y.set((e.clientY - (r.top + r.height / 2)) * 0.45);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
      whileTap={reduce ? undefined : { scale: 0.95 }}
    >
      {children}
    </motion.div>
  );
}
