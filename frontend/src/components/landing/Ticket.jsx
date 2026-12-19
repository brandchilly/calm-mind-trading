import { motion, useReducedMotion } from "framer-motion";
import { WEBINAR } from "@/data/content";

const BARS = [3, 1, 2, 1, 3, 2, 1, 1, 3, 1, 2, 3, 1, 2, 1, 3, 1, 2, 2, 1, 3, 1];

const Meta = ({ label, value }) => (
  <div className="min-w-0">
    <p className="font-body text-[9px] font-bold uppercase tracking-[0.08em] text-[#0A0A0A]/60 sm:text-[11px] sm:tracking-[0.18em]">{label}</p>
    <p className="mt-1 whitespace-nowrap font-display text-[13px] font-extrabold leading-tight text-[#0A0A0A] sm:text-base">{value}</p>
  </div>
);

export const Ticket = () => {
  const reduce = useReducedMotion();
  return (
    <div className="relative mx-auto w-[94%] max-w-[560px] [perspective:1200px] sm:w-full" data-testid="event-ticket">
      <motion.div
        initial={reduce ? false : { opacity: 0, rotateX: 25, rotate: -10, y: 60 }}
        animate={{ opacity: 1, rotateX: 0, rotate: -4, y: 0 }}
        whileHover={reduce ? undefined : { rotate: 0, scale: 1.03 }}
        transition={{ type: "spring", stiffness: 120, damping: 16, delay: 0.5 }}
        className="ticket-float relative"
      >
        <div className="ticket-shine relative flex overflow-hidden rounded-[22px] bg-[#FCD800] shadow-[0_40px_80px_-30px_rgba(252,216,0,0.55)]">
          <div className="relative min-w-0 flex-1 p-5 sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <span className="whitespace-nowrap rounded-full bg-[#0A0A0A] px-3 py-1 font-body text-[10px] font-extrabold tracking-[0.2em] text-[#FCD800] sm:text-[11px]">ADMIT ONE</span>
              <span className="hidden whitespace-nowrap font-body text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#0A0A0A]/70 min-[420px]:inline">{WEBINAR.eyebrow}</span>
            </div>
            <p className="mt-4 font-poster text-[2.1rem] uppercase leading-[0.9] tracking-wide text-[#0A0A0A] sm:mt-5 sm:text-5xl">
              Mind Over<br />Market
            </p>
            <p className="mt-1 font-poster text-lg uppercase tracking-[0.12em] text-[#0A0A0A]/80 sm:text-2xl">Masterclass</p>
            <p className="mt-3 font-body text-xs font-bold leading-snug text-[#0A0A0A]/80 sm:text-sm">{WEBINAR.tagline}</p>
            <div className="mt-4 grid grid-cols-[1.2fr_1fr_0.8fr] gap-2 sm:gap-3 border-t-2 border-dashed border-[#0A0A0A]/25 pt-4 sm:mt-5">
              <Meta label="Date" value={WEBINAR.dateShort} />
              <Meta label="Duration" value="2 Hours" />
              <Meta label="Entry" value="Free" />
            </div>
          </div>
          <div className="relative flex w-[78px] shrink-0 flex-col items-center justify-between border-l-2 border-dashed border-[#0A0A0A]/40 bg-[#0A0A0A] py-5 sm:w-[110px] sm:py-7">
            <span className="absolute -left-[13px] -top-3 h-6 w-6 rounded-full bg-[#0A0A0A]" aria-hidden="true" />
            <span className="absolute -bottom-3 -left-[13px] h-6 w-6 rounded-full bg-[#0A0A0A]" aria-hidden="true" />
            <span className="font-poster text-2xl leading-none text-[#FCD800] sm:text-3xl">FREE</span>
            <span className="font-body text-[10px] font-extrabold tracking-[0.3em] text-[#FCD800]/80 [writing-mode:vertical-rl] sm:text-xs">ADMIT ONE</span>
            <div className="flex h-10 items-end gap-[2px] sm:h-12" aria-hidden="true">
              {BARS.slice(0, 12).map((w, i) => (
                <span key={i} className="h-full bg-[#FCD800]" style={{ width: w }} />
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
