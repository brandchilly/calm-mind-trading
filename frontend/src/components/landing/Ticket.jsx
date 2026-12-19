import { motion, useReducedMotion } from "framer-motion";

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
  <div className="rounded-[4px] border-[1.5px] border-[#0A0A0A] px-1.5 py-0.5 text-center">
    <p className="font-body text-[7px] font-extrabold uppercase tracking-[0.12em] text-[#0A0A0A]/70">{label}</p>
    <p className="font-poster text-[13px] leading-none text-[#0A0A0A]">{value}</p>
  </div>
);

const TicketFace = () => (
  <div className="flex overflow-hidden rounded-xl shadow-[0_24px_40px_-18px_rgba(0,0,0,0.9)]">
    <div className="relative min-w-0 flex-1 bg-[#FCD800] p-2">
      <div className="h-full rounded-lg border-2 border-[#0A0A0A] p-2">
        <div className="rounded-[5px] bg-[#0A0A0A] px-2.5 py-1.5">
          <p className="font-poster text-[22px] uppercase leading-none tracking-wide text-[#FCD800]">Mind Over Market</p>
          <p className="mt-0.5 font-body text-[8px] font-extrabold uppercase tracking-[0.3em] text-white">Free Masterclass</p>
        </div>
        <div className="mt-2 flex items-end justify-between gap-2">
          <div className="flex gap-1.5">
            <Box label="Date" value="26 Dec" />
            <Box label="Time" value="2 Hrs" />
            <Box label="Entry" value="Free" />
          </div>
          <QR className="w-9 shrink-0" />
        </div>
      </div>
    </div>
    <div className="relative flex w-[62px] shrink-0 items-center justify-center gap-1.5 border-l-2 border-dashed border-[#0A0A0A]/30 bg-white px-1.5">
      <span className="font-poster text-[11px] uppercase leading-none tracking-wider text-[#0A0A0A] [writing-mode:vertical-rl] rotate-180">Admit One</span>
      <QR className="w-7" />
    </div>
  </div>
);

export const Ticket = () => {
  const reduce = useReducedMotion();
  return (
    <div className="relative mx-auto w-full max-w-[300px] py-6 lg:hidden" data-testid="event-ticket">
      <div className="absolute inset-x-0 top-6 translate-x-5 translate-y-7 rotate-[-4deg] opacity-40" aria-hidden="true">
        <TicketFace />
      </div>
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 40, rotate: -18 }}
        whileInView={{ opacity: 1, y: 0, rotate: -9 }}
        viewport={{ once: true }}
        transition={{ type: "spring", stiffness: 110, damping: 15 }}
        className="ticket-float relative"
      >
        <div className="ticket-shine relative overflow-hidden rounded-xl">
          <TicketFace />
        </div>
      </motion.div>
    </div>
  );
};
