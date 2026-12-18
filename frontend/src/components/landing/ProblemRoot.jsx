import { useState } from "react";
import { motion } from "framer-motion";
import { TrendingDown, ShieldOff, LogOut, Zap, RotateCcw, Repeat, Check } from "lucide-react";
import { PROBLEM, ROOT } from "@/data/content";
import { Reveal, SectionHead } from "./shared";

const P_ICONS = [TrendingDown, ShieldOff, LogOut, Zap, RotateCcw, Repeat];

export const Problem = () => {
  const [checked, setChecked] = useState([]);
  const toggle = (i) => setChecked((c) => (c.includes(i) ? c.filter((x) => x !== i) : [...c, i]));
  return (
    <section id="problem" data-testid="problem-section" className="section bg-[#FFFDE8]">
      <div className="container-x">
        <SectionHead light eyebrow="Identify the Problem" title={PROBLEM.h2} sub={PROBLEM.sub} testId="problem-heading" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PROBLEM.points.map((p, i) => {
            const Icon = P_ICONS[i];
            const on = checked.includes(i);
            return (
              <Reveal key={p} delay={i * 0.06}>
                <button
                  type="button"
                  aria-pressed={on}
                  data-testid={`problem-card-${i}`}
                  onClick={() => toggle(i)}
                  className={`card-light group relative flex h-full w-full flex-col overflow-hidden justify-between rounded-2xl border p-7 text-left transition-[transform,background-color,border-color,box-shadow] duration-300 hover:-translate-y-1 ${
                    on ? "border-[#0A0A0A] bg-[#0A0A0A] text-white shadow-[0_18px_40px_-16px_rgba(10,10,10,0.5)]" : "border-[#0A0A0A]/10 bg-white text-[#0A0A0A] hover:border-[#0A0A0A]/30 hover:shadow-[0_18px_40px_-20px_rgba(10,10,10,0.25)]"
                  }`}
                >
                  <Icon className={`h-7 w-7 transition-transform duration-500 group-hover:-rotate-12 group-hover:scale-110 ${on ? "text-[#FCD800]" : "text-[#0A0A0A]"}`} strokeWidth={1.5} aria-hidden="true" />
                  <p className="mt-8 font-display text-xl font-semibold leading-snug">{p}</p>
                  <span className={`mt-6 inline-flex items-center gap-2 self-start rounded-full px-3 py-1.5 font-body text-xs font-bold uppercase tracking-[0.12em] ${on ? "bg-[#FCD800] text-[#0A0A0A]" : "border border-[#0A0A0A]/15 text-[#4D4D4D]"}`}>
                    {on && <motion.span initial={{ scale: 0, rotate: -120 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 400, damping: 14 }}><Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" /></motion.span>}
                    That's me
                  </span>
                </button>
              </Reveal>
            );
          })}
        </div>
        <Reveal className="mt-16 max-w-4xl">
          <p data-testid="problem-closing" className="font-display text-2xl font-medium italic leading-snug text-[#0A0A0A] sm:text-3xl lg:text-4xl">
            <span className="marker">{PROBLEM.closing}</span>
          </p>
        </Reveal>
      </div>
    </section>
  );
};

const Iceberg = () => (
  <svg viewBox="0 0 600 240" className="mx-auto mb-14 h-auto w-full max-w-2xl" role="img" aria-label="Iceberg: trading mistakes above the surface, deeper roots below">
    <g className="bob"><path d="M250 110 L300 40 L345 80 L370 110 Z" fill="#FFFDE8" />
    <text x="310" y="28" textAnchor="middle" fill="#FFFFFF" fontFamily="Manrope" fontWeight="700" fontSize="13" letterSpacing="2">TRADING MISTAKES</text></g>
    <line x1="0" x2="600" y1="110" y2="110" stroke="#FCD800" strokeWidth="2" strokeDasharray="6 6" className="dash-move" />
    <g className="bob-deep"><path d="M250 110 L370 110 L470 170 L420 225 L190 230 L130 175 Z" fill="#FFFDE8" fillOpacity="0.1" stroke="#FFFDE8" strokeOpacity="0.35" />
    {["01", "02", "03"].map((n, i) => (
      <text key={n} x={220 + i * 85} y="185" textAnchor="middle" fill="#FCD800" fontFamily="Anton" fontSize="26">{n}</text>
    ))}</g>
  </svg>
);

export const RootCause = () => (
  <section id="root-cause" data-testid="root-cause-section" className="section bg-[#0A0A0A]">
    <div className="container-x">
      <SectionHead eyebrow="Understand the Root Cause" title={ROOT.h2} sub={ROOT.sub} testId="root-heading" />
      <Reveal><Iceberg /></Reveal>
      <div className="grid gap-5 md:grid-cols-3">
        {ROOT.areas.map((a, i) => (
          <Reveal key={a.title} delay={i * 0.1} data-testid={`root-card-${i}`} className="card-dark group relative overflow-hidden p-8 sm:p-10 transition-transform duration-500 hover:-translate-y-2">
            <span className="inline-block font-poster text-7xl leading-none text-[#FCD800] transition-transform duration-500 group-hover:-translate-y-1 group-hover:scale-110 sm:text-8xl" aria-hidden="true">0{i + 1}</span>
            <h3 className="mt-8 font-display text-2xl font-semibold text-white">{a.title}</h3>
            <p className="mt-3 font-body text-[17px] leading-[1.7] text-[#d4d4d4]">{a.desc}</p>
          </Reveal>
        ))}
      </div>
      <Reveal className="mt-14">
        <p data-testid="root-closing" className="font-display text-xl font-semibold text-white sm:text-2xl">
          <span className="arrow-nudge mr-2 inline-block text-[#FCD800]" aria-hidden="true">→</span>{ROOT.closing}
        </p>
      </Reveal>
    </div>
  </section>
);
