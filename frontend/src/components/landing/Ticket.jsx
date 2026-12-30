import { motion, useReducedMotion } from "framer-motion";
import { WEBINAR } from "@/data/content";

const N = 9;
const finder = (r, c) => {
  const inBox = (r0, c0) => r >= r0 && r < r0 + 3 && c >= c0 && c < c0 + 3;
  return inBox(0, 0) || inBox(0, N - 3) || inBox(N - 3, 0);
};
const CELLS = Array.from({ length: N * N }, (_, i) => {
  const r = Math.floor(i / N);
  const c = i % N;
  if (finder(r, c)) return !(r % (N - 3) === 1 && c % (N - 3) === 1) || true;
  return ((r * 7 + c * 13 + r * c) % 5) < 2;
});

const QR = ({ className = "" }) => (
  <div className={`grid grid-cols-9 gap-[1px] ${className}`} aria-hidden="true">
    {CELLS.map((on, i) => (
      <span key={i} className={`aspect-square ${on ? "bg-[#0A0A0A]" : "bg-transparent"}`} />
    ))}
  </div>
);

const Box = ({ label, value }) => (
  <div className="rounded-[3px] border-[1.5px] border-[#0A0A0A] px-1 py-0.5 text-center">
    <p className="font-body text-[6px] font-extrabold uppercase tracking-[0.1em] text-[#0A0A0A]/70">{label}</p>
    <p className="font-poster text-[11px] leading-none text-[#0A0A0A]">{value}</p>
  </div>
);

const TicketFace = () => (
  <div className="flex overflow-hidden rounded-lg shadow-[0_16px_28px_-14px_rgba(0,0,0,0.9)]">
    <div className="relative min-w-0 flex-1 bg-[#FCD800] p-1.5">
      <div className="h-full rounded-md border-2 border-[#0A0A0A] p-1.5">
        <div className="rounded-[4px] bg-[#0A0A0A] px-2 py-1">
          <p className="font-poster text-[17px] uppercase leading-none tracking-wide text-[#FCD800]">Mind Over Market</p>
          <p className="mt-0.5 font-body text-[7px] font-extrabold uppercase tracking-[0.3em] text-white">Free Masterclass</p>
        </div>
        <div className="mt-1.5 flex items-end justify-between gap-1.5">
          <div className="flex gap-1">
            <Box label="Date" value={WEBINAR.dateShort} />
            <Box label="Time" value="2 Hrs" />
            <Box label="Entry" value="Free" />
          </div>
          <QR className="w-7 shrink-0" />
        </div>
      </div>
    </div>
    <div className="relative flex w-[46px] shrink-0 items-center justify-center gap-1 border-l-2 border-dashed border-[#0A0A0A]/30 bg-white px-1">
      <span className="font-poster text-[9px] uppercase leading-none tracking-wider text-[#0A0A0A] [writing-mode:vertical-rl] rotate-180">Admit One</span>
      <QR className="w-5" />
    </div>
  </div>
);

// Phones only (tablets/desktop show the hero chart). zoom scales the fixed-px ticket as one piece.
export const Ticket = () => {
  const reduce = useReducedMotion();
  return (
    <div className="relative mx-auto w-full max-w-[240px] py-3 [zoom:1.3] md:hidden" data-testid="event-ticket">
      <div className="absolute inset-x-0 top-3 translate-x-3 translate-y-4 rotate-[-2deg] opacity-40" aria-hidden="true">
        <TicketFace />
      </div>
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 30, rotate: -14 }}
        whileInView={{ opacity: 1, y: 0, rotate: -6 }}
        viewport={{ once: true }}
        transition={{ type: "spring", stiffness: 110, damping: 15 }}
        className="ticket-float relative"
      >
        <div className="ticket-shine relative overflow-hidden rounded-lg">
          <TicketFace />
        </div>
      </motion.div>
    </div>
  );
};
