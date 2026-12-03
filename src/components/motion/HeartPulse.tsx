import { Lottie } from "lottie-react";

const ease = { x: [0.4, 0.4, 0.4], y: [1, 1, 1] };
const easeOut = { x: [0.6, 0.6, 0.6], y: [0, 0, 0] };
const teal = [0, 0.459, 0.42, 1];
const still = { p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } };

// A small hand-written Lottie: two rings pulsing out from a dot.
const circle = (ind: number, size: number, from: number, to: number, opacity: number) => ({
  ddd: 0,
  ind,
  ty: 4,
  nm: `c${ind}`,
  sr: 1,
  ks: {
    o: { a: 0, k: opacity },
    r: { a: 0, k: 0 },
    p: { a: 0, k: [50, 50, 0] },
    a: { a: 0, k: [0, 0, 0] },
    s: {
      a: 1,
      k: [
        { t: 0, s: [from, from, 100], i: ease, o: easeOut },
        { t: 30, s: [to, to, 100], i: ease, o: easeOut },
        { t: 60, s: [from, from, 100] },
      ],
    },
  },
  ao: 0,
  shapes: [
    {
      ty: "gr",
      it: [
        { ty: "el", d: 1, s: { a: 0, k: [size, size] }, p: { a: 0, k: [0, 0] } },
        { ty: "fl", c: { a: 0, k: teal }, o: { a: 0, k: 100 } },
        { ty: "tr", ...still },
      ],
    },
  ],
  ip: 0,
  op: 60,
  st: 0,
  bm: 0,
});

const pulse = {
  v: "5.7.0",
  fr: 30,
  ip: 0,
  op: 60,
  w: 100,
  h: 100,
  nm: "pulse",
  ddd: 0,
  assets: [],
  layers: [circle(1, 34, 85, 115, 100), circle(2, 64, 75, 140, 22)],
};

export function HeartPulse({ className = "h-9 w-9" }: { className?: string }) {
  return <Lottie src={pulse} loop autoplay className={className} aria-hidden />;
}
