import { useState } from "react";
import { Drawer } from "vaul";
import { toast } from "sonner";
import { HeartPulse } from "./motion/HeartPulse";
import confetti from "canvas-confetti";
import NumberFlow from "@number-flow/react";
import { Button } from "@heroui/react";

const amounts = [10, 25, 50, 100];

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectTitle?: string;
}

export function DonateDrawer({ open, onOpenChange, projectTitle }: Props) {
  const [amount, setAmount] = useState(25);

  const confirm = () => {
    onOpenChange(false);
    // canvas-confetti: a short celebration in the brand colours.
    const burst = { particleCount: 90, spread: 75, colors: ["#00756b", "#0f2a44", "#7fc8bf", "#ffffff"], zIndex: 200, disableForReducedMotion: true };
    void confetti({ ...burst, origin: { x: 0.25, y: 0.75 }, angle: 60 });
    void confetti({ ...burst, origin: { x: 0.75, y: 0.75 }, angle: 120 });
    toast.success("شكرًا لدعمك!", {
      description: "هذه نسخة معاينة، لم تتم أي عملية دفع.",
    });
  };

  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-40 bg-black/40" />
        <Drawer.Content
          dir="rtl"
          className="fixed inset-x-0 bottom-0 z-50 mx-auto max-w-lg rounded-t-3xl bg-white p-6 outline-none"
        >
          <div className="mx-auto mb-5 h-1.5 w-12 rounded-full bg-stone-300" />
          <Drawer.Title className="flex items-center gap-2 text-xl font-bold text-brand-navy">
            <HeartPulse />
            {projectTitle ? `ادعم: ${projectTitle}` : "تبرع الآن"}
          </Drawer.Title>
          <Drawer.Description className="mt-2 text-sm text-stone-600">
            اختر مبلغ التبرع. لن يتم تنفيذ أي دفع حقيقي في هذه النسخة.
          </Drawer.Description>

          <div className="mt-5 grid grid-cols-4 gap-2" role="radiogroup" aria-label="مبلغ التبرع">
            {amounts.map((a) => (
              <button
                key={a}
                type="button"
                role="radio"
                aria-checked={amount === a}
                onClick={() => setAmount(a)}
                className={`rounded-xl py-3 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-brand-teal ${
                  amount === a
                    ? "bg-brand-teal text-white shadow-sm"
                    : "bg-stone-100 text-stone-700 hover:bg-brand-teal-100"
                }`}
              >
                {a}
              </button>
            ))}
          </div>

          <Button variant="primary" className="mt-6 w-full" onPress={confirm}>
            تأكيد التبرع بمبلغ <NumberFlow value={amount} locales="en" />
          </Button>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
