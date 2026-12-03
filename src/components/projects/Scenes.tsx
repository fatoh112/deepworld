import { useRef, type ReactNode } from "react";
import { motion, useInView, useReducedMotion, type Transition } from "motion/react";

/*
 * Motion graphics drawn on top of the six sample illustrations. Every scene uses
 * the artwork's own 1200x675 space and "slice", so it lines up with object-cover.
 */

const TEAL = "#0f8f8a";
const NAVY = "#0f2a44";
const WARM = "#f2a93b";

const loop = (duration: number, delay = 0, ease: Transition["ease"] = "easeInOut"): Transition => ({ duration, delay, ease, repeat: Infinity });
const centre = { transformBox: "fill-box", transformOrigin: "center" } as const;

function Pulse({ cx, cy, r, color = TEAL, delay = 0, duration = 2.6, width = 4 }: { cx: number; cy: number; r: number; color?: string; delay?: number; duration?: number; width?: number }) {
  return (
    <motion.circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={width} style={centre} initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: [0.4, 1.7], opacity: [0.8, 0] }} transition={loop(duration, delay, "easeOut")} />
  );
}

/** A small shape that drifts upward, turning, and fades away. */
function Riser({ x, y, delay, travel = 140, duration = 3.6, children }: { x: number; y: number; delay: number; travel?: number; duration?: number; children: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <motion.g initial={{ opacity: 0 }} animate={{ y: [0, -travel], x: [0, 18, -12, 6], opacity: [0, 1, 1, 0], rotate: [-12, 14] }} transition={loop(duration, delay, "linear")}>
        {children}
      </motion.g>
    </g>
  );
}

function Twinkle({ x, y, delay, size = 14, color = TEAL }: { x: number; y: number; delay: number; size?: number; color?: string }) {
  const s = size;
  return (
    <g transform={`translate(${x} ${y})`}>
      <motion.path d={`M0 ${-s} Q0 0 ${s} 0 Q0 0 0 ${s} Q0 0 ${-s} 0 Q0 0 0 ${-s}Z`} fill={color} style={centre} initial={{ scale: 0 }} animate={{ scale: [0, 1, 0], rotate: [0, 90] }} transition={{ ...loop(2.4, delay), repeatDelay: 0.8 }} />
    </g>
  );
}

function Sun({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <motion.g animate={{ rotate: 360 }} transition={loop(18, 0, "linear")}>
        <circle r="62" fill="none" stroke={WARM} strokeWidth="5" strokeDasharray="4 20" strokeLinecap="round" />
      </motion.g>
      <motion.circle r="36" fill={WARM} animate={{ scale: [1, 1.12, 1] }} transition={loop(3)} />
    </g>
  );
}

function Water() {
  const stream = "M688 232 C718 238 730 300 752 376";
  return (
    <>
      <Sun x={180} y={135} />
      <motion.path d={stream} fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeDasharray="14 22" animate={{ strokeDashoffset: [0, -72] }} transition={loop(0.7, 0, "linear")} />
      {[0, 0.35, 0.7, 1.05].map((d) => (
        <motion.circle key={d} r="7" fill={TEAL} initial={{ opacity: 0 }} animate={{ cx: [690, 722, 740, 750], cy: [232, 258, 310, 372], opacity: [0, 1, 1, 0] }} transition={loop(1.4, d, "easeIn")} />
      ))}
      {[0, 0.5, 1].map((d) => (
        <motion.ellipse key={d} cx="758" cy="380" rx="62" ry="12" fill="none" stroke="#fff" strokeWidth="3" style={centre} initial={{ opacity: 0 }} animate={{ scale: [0.15, 1.05], opacity: [1, 0] }} transition={loop(1.5, d, "easeOut")} />
      ))}
      {[-1, 1].map((side) =>
        [0, 0.45, 0.9].map((d) => (
          <motion.circle key={`${side}${d}`} r="6" fill={TEAL} initial={{ opacity: 0 }} animate={{ cx: [758, 758 + side * 55, 758 + side * 92], cy: [372, 296 - d * 30, 380], opacity: [1, 1, 0] }} transition={loop(1.35, d, "easeOut")} />
        )),
      )}
      <Pulse cx={325} cy={586} r={42} color="#fff" delay={0.2} />
      <Pulse cx={898} cy={578} r={36} color="#fff" delay={1.3} />
      {[180, 470, 640, 1010].map((x, i) => (
        <Riser key={x} x={x} y={650} delay={i * 0.8} travel={110}>
          <path d="M0 -16 C10 -2 13 4 13 9 a13 13 0 0 1 -26 0 C-13 4 -10 -2 0 -16Z" fill={TEAL} />
        </Riser>
      ))}
    </>
  );
}

function Health() {
  const beat = "M110 80 H330 l22 -34 28 70 26 -92 28 56 H620 l20 -24 22 24 H900";
  return (
    <>
      <motion.path d={beat} fill="none" stroke={TEAL} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: [0, 1, 1], pathOffset: [0, 0, 1] }} transition={{ ...loop(3.2, 0, "linear"), times: [0, 0.65, 1] }} />
      <Pulse cx={548} cy={290} r={92} delay={0} />
      <Pulse cx={548} cy={290} r={92} delay={1.3} />
      <motion.circle cx="798" cy="137" r="26" fill="#e5484d" animate={{ opacity: [0, 0.85, 0, 0.85, 0], scale: [0.6, 1.5, 0.6, 1.5, 0.6] }} transition={loop(1.1)} />
      {[337, 926].map((x) => (
        <motion.circle key={x} cx={x} cy="455" r="47" fill="none" stroke="#fff" strokeWidth="5" strokeDasharray="18 31" style={centre} animate={{ rotate: 360 }} transition={loop(1.1, 0, "linear")} />
      ))}
      <motion.path d="M20 548 H1180" stroke={NAVY} strokeWidth="6" strokeDasharray="46 38" strokeLinecap="round" animate={{ strokeDashoffset: [0, 168] }} transition={loop(0.55, 0, "linear")} />
      {[230, 305, 385].map((y, i) => (
        <motion.path key={y} d={`M30 ${y} h95`} stroke={TEAL} strokeWidth="7" strokeLinecap="round" initial={{ opacity: 0 }} animate={{ x: [60, -30], opacity: [0, 1, 0] }} transition={loop(0.8, i * 0.22, "linear")} />
      ))}
    </>
  );
}

function Food() {
  return (
    <>
      <g transform="translate(600 350)">
        <motion.g animate={{ rotate: 360 }} transition={loop(40, 0, "linear")}>
          <circle r="318" fill="none" stroke={TEAL} strokeOpacity="0.35" strokeWidth="14" strokeDasharray="3 46" strokeLinecap="round" />
        </motion.g>
      </g>
      {[430, 520].map((x, i) => (
        <motion.path key={x} d={`M${x} 225 c-28 -32 28 -54 0 -88 c-22 -28 18 -48 4 -76`} fill="none" stroke={NAVY} strokeOpacity="0.45" strokeWidth="7" strokeLinecap="round" initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: [0, 1], opacity: [0, 1, 0], y: [20, -30] }} transition={loop(2.8, i * 1.1)} />
      ))}
      <Twinkle x={708} y={244} delay={0} color={WARM} size={22} />
      <Twinkle x={150} y={300} delay={0.9} size={18} />
      <Twinkle x={1060} y={140} delay={1.7} size={24} color={WARM} />
      {[120, 235, 975, 1085].map((x, i) => (
        <Riser key={x} x={x} y={600} delay={i * 0.9} travel={330} duration={4.8}>
          <path d="M0 -22 C18 -10 18 12 0 22 C-18 12 -18 -10 0 -22Z M0 -22 V22" fill={i % 2 ? NAVY : TEAL} stroke="#fff" strokeWidth="2" />
        </Riser>
      ))}
    </>
  );
}

function Education() {
  return (
    <>
      <motion.polygon points="684,163 840,228 756,442 524,386" fill={WARM} animate={{ opacity: [0.06, 0.3, 0.12, 0.26, 0.06] }} transition={loop(3.4)} />
      {["أ", "ب", "ج", "د", "هـ"].map((letter, i) => (
        <Riser key={letter} x={330 + i * 88} y={390} delay={i * 0.7} travel={290} duration={4.2}>
          <text fontSize={62 + (i % 2) * 18} fontFamily="Amiri, serif" fontWeight="700" fill={i % 2 ? NAVY : TEAL} textAnchor="middle">
            {letter}
          </text>
        </Riser>
      ))}
      {[0, 1, 2].map((i) => (
        <motion.path key={i} d={`M530 ${420 + i * 26} q24 -14 48 -2 t48 -4 t48 -2`} fill="none" stroke={NAVY} strokeWidth="5" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: [0, 1, 1, 0] }} transition={{ ...loop(4, i * 0.45), times: [0, 0.35, 0.85, 1] }} />
      ))}
      {[600, 655, 700, 740].map((x, i) => (
        <motion.circle key={x} cx={x} r="5" fill={WARM} initial={{ opacity: 0 }} animate={{ cy: [380, 230], opacity: [0, 1, 0], x: [0, 26] }} transition={loop(2.6, i * 0.6, "linear")} />
      ))}
      <Twinkle x={180} y={170} delay={0.4} size={20} />
      <Twinkle x={1075} y={110} delay={1.5} size={26} color={WARM} />
    </>
  );
}

function Shelter() {
  return (
    <>
      <motion.circle cx="971" cy="413" r="92" fill={WARM} animate={{ opacity: [0.12, 0.38, 0.18, 0.34, 0.12], scale: [0.9, 1.12, 0.96, 1.08, 0.9] }} style={centre} transition={loop(2.2)} />
      <Pulse cx={971} cy={413} r={70} color={WARM} duration={2.2} />
      <motion.path d="M240 90 a52 52 0 1 0 52 78 a42 42 0 0 1 -52 -78Z" fill={NAVY} animate={{ rotate: [-8, 8, -8], y: [0, -10, 0] }} style={centre} transition={loop(6)} />
      {Array.from({ length: 16 }, (_, i) => (
        <motion.circle key={i} r={4 + (i % 3) * 2} fill={TEAL} initial={{ opacity: 0 }} animate={{ cx: [40 + i * 76, 5 + i * 76], cy: [-20, 560], opacity: [0, 0.9, 0.9, 0] }} transition={loop(4.5 + (i % 4), (i % 7) * 0.65, "linear")} />
      ))}
      {[525, 575].map((y, i) => (
        <motion.path key={y} d={`M120 ${y} C340 ${y - 34} 520 ${y + 30} 720 ${y} S1000 ${y - 26} 1100 ${y}`} fill="none" stroke={NAVY} strokeOpacity="0.5" strokeWidth="5" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: [0, 0.45, 0], pathOffset: [0, 0.3, 1] }} transition={loop(3.2, i * 1.2)} />
      ))}
      <Twinkle x={340} y={130} delay={0.2} size={18} color={WARM} />
      <Twinkle x={880} y={120} delay={1.1} size={22} color={WARM} />
      <Twinkle x={1090} y={230} delay={2} size={14} color={WARM} />
    </>
  );
}

function Orphans() {
  const heart = "M0 16 C-30 -4 -24 -30 -11 -30 C-5 -30 0 -24 0 -19 C0 -24 5 -30 11 -30 C24 -30 30 -4 0 16Z";
  return (
    <>
      <Pulse cx={598} cy={300} r={210} delay={0} width={5} />
      <Pulse cx={598} cy={300} r={210} delay={0.9} width={4} />
      <Pulse cx={598} cy={300} r={210} delay={1.8} width={3} />
      {[250, 395, 820, 945, 1060].map((x, i) => (
        <Riser key={x} x={x} y={i % 2 ? 235 : 285} delay={i * 0.65} travel={230} duration={3.8}>
          <path d={heart} fill={i % 2 ? NAVY : TEAL} transform={`scale(${0.9 + (i % 3) * 0.35})`} />
        </Riser>
      ))}
      <motion.path d="M70 622 C300 560 420 668 600 612 S920 560 1135 622" fill="none" stroke={TEAL} strokeWidth="6" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: [0, 1, 1, 0], pathOffset: [0, 0, 0, 1] }} transition={{ ...loop(5), times: [0, 0.4, 0.7, 1] }} />
      <Twinkle x={330} y={110} delay={0.5} size={22} color={WARM} />
      <Twinkle x={900} y={130} delay={1.6} size={18} color={WARM} />
    </>
  );
}

const scenes: Record<string, () => ReactNode> = { water: Water, health: Health, food: Food, education: Education, shelter: Shelter, orphans: Orphans };

export function Scene({ category }: { category: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.1 });
  const reduce = useReducedMotion();
  const Art = scenes[category];
  if (!Art || reduce) return null;
  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute inset-0">
      {/* Mounted only while visible, so off-screen scenes cost nothing. */}
      {inView && (
        <svg viewBox="0 0 1200 675" preserveAspectRatio="xMidYMid slice" className="h-full w-full" direction="rtl">
          <Art />
        </svg>
      )}
    </div>
  );
}
