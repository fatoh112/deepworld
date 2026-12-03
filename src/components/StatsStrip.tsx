import { useRef } from "react";
import { useInView } from "motion/react";
import { useSpring, animated } from "react-spring";

function AnimatedNumber({ value, run, suffix = "" }: { value: number; run: boolean; suffix?: string }) {
  const { n } = useSpring({ n: run ? value : 0, config: { tension: 70, friction: 20 } });
  return <animated.span>{n.to((v) => `${Math.round(v).toLocaleString("en")}${suffix}`)}</animated.span>;
}

interface Props {
  totalProjects: number;
  totalRaised: number;
  avgProgress: number;
}

export function StatsStrip({ totalProjects, totalRaised, avgProgress }: Props) {
  const ref = useRef<HTMLDListElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  const items = [
    { label: "مشروع قائم", value: totalProjects, suffix: "" },
    { label: "إجمالي المبالغ المجموعة", value: totalRaised, suffix: "" },
    { label: "متوسط الإنجاز", value: avgProgress, suffix: "%" },
  ];

  return (
    <dl ref={ref} className="grid grid-cols-3 divide-x divide-x-reverse divide-slate-200 border-b border-slate-200 py-8">
      {items.map((it) => (
        <div key={it.label} className="flex flex-col-reverse px-3 first:ps-0 sm:px-8">
          <dt className="mt-1 text-sm text-slate-600 sm:text-base">{it.label}</dt>
          <dd className="text-2xl font-bold tabular-nums text-brand-navy sm:text-4xl"><span dir="ltr" className="inline-block">
            <AnimatedNumber value={it.value} run={inView} suffix={it.suffix} /></span>
          </dd>
        </div>
      ))}
    </dl>
  );
}


