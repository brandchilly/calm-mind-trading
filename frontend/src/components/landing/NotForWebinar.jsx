import { motion, useReducedMotion } from "framer-motion";
import { X, Check } from "lucide-react";
import { WordReveal } from "./motion";
import { NOT_FOR, WEBINAR } from "@/data/content";
import { Reveal, CtaButton, Eyebrow, Arc } from "./shared";

export const NotFor = () => (
  <section id="not-for" data-testid="not-for-section" className="section bg-[#1A1A1A]">
    <div className="container-x">
      <Reveal className="mb-12 max-w-3xl">
        <Eyebrow>Who This Program Is Not For</Eyebrow>
        <h2 data-testid="not-for-heading" className="h2 font-poster uppercase tracking-wide text-white"><WordReveal text={NOT_FOR.h2} step={0.08} /></h2>
        <p className="mt-6 font-body text-base font-extrabold uppercase tracking-[0.12em] text-[#d4d4d4]">{NOT_FOR.bold}</p>
      </Reveal>
      <div className="grid gap-4 sm:grid-cols-2">
        {NOT_FOR.points.map((p, i) => (
          <Reveal key={p} delay={i * 0.08} data-testid={`not-for-item-${i}`} className="card-dark group flex items-start gap-4 p-6 sm:p-7">
            <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#A87F66]/40 bg-[#A87F66]/10 transition-transform duration-500 group-hover:rotate-90 group-hover:scale-110">
              <X className="h-4 w-4 text-[#C9A089]" strokeWidth={2} aria-hidden="true" />
            </span>
            <p className="font-body text-[17px] leading-[1.7] text-[#e5e5e5]">{p}</p>
          </Reveal>
        ))}
      </div>
      <Reveal delay={0.2} className="mt-8 rounded-2xl border border-[#FCD800]/40 border-l-4 border-l-[#FCD800] bg-[#FCD800]/[0.05] p-7 sm:p-9">
        <p data-testid="not-for-closing" className="font-display text-xl font-semibold leading-snug text-white sm:text-2xl">{NOT_FOR.closing}</p>
      </Reveal>
    </div>
  </section>
);

export const Webinar = ({ onRegister }) => {
  const reduce = useReducedMotion();
  return (
  <section id="webinar" data-testid="webinar-section" className="section relative overflow-hidden bg-[#0A0A0A]">
    <div className="container-x relative">
      <Reveal className="webinar-card relative overflow-hidden rounded-[28px] border border-[#FCD800]/25 p-8 sm:p-12 lg:p-16">
        <Arc className="-bottom-48 -right-32 h-[520px] w-[520px]" opacity={0.18} />
        <div className="relative grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <div>
            <span data-testid="webinar-eyebrow" className="eyebrow-pulse inline-flex rounded-full bg-[#FCD800] px-4 py-1.5 font-body text-xs font-extrabold tracking-[0.2em] text-[#0A0A0A]">{WEBINAR.eyebrow}</span>
            <h2 data-testid="webinar-heading" className="mt-6 font-poster text-5xl uppercase leading-[0.95] tracking-wide text-white sm:text-6xl lg:text-7xl"><WordReveal text={WEBINAR.h2} step={0.12} /></h2>
            <p className="mt-6 font-display text-xl font-semibold text-[#FCD800] sm:text-2xl">{WEBINAR.sub}</p>
            <p className="mt-5 max-w-lg font-body text-[17px] leading-[1.7] text-[#d4d4d4]">{WEBINAR.copy}</p>
            <div className="mt-10 hidden lg:block">
              <CtaButton cta="webinar" size="lg" onClick={onRegister} testId="webinar-register-btn">{WEBINAR.cta}</CtaButton>
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-7 backdrop-blur-xl sm:p-9">
            <h3 className="font-display text-xl font-semibold text-white sm:text-2xl">{WEBINAR.discoverTitle}</h3>
            <ul className="mt-6 space-y-4">
              {WEBINAR.discover.map((d, i) => (
                <li key={d} data-testid={`webinar-point-${i}`} className="flex items-start gap-3.5 font-body text-[17px] leading-[1.6] text-[#e5e5e5]">
                  <motion.span
                    initial={reduce ? false : { scale: 0, rotate: -90 }}
                    whileInView={{ scale: 1, rotate: 0 }}
                    viewport={{ once: true }}
                    transition={{ type: "spring", stiffness: 300, damping: 16, delay: 0.3 + i * 0.12 }}
                    className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#FCD800]"
                  >
                    <Check className="h-3.5 w-3.5 text-[#0A0A0A]" strokeWidth={3} aria-hidden="true" />
                  </motion.span>
                  <motion.span
                    initial={reduce ? false : { opacity: 0, x: 24 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.35 + i * 0.12 }}
                  >
                    {d}
                  </motion.span>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:hidden">
            <CtaButton cta="webinar" size="lg" className="w-full" onClick={onRegister} testId="webinar-register-btn-mobile">{WEBINAR.cta}</CtaButton>
          </div>
        </div>
      </Reveal>
    </div>
  </section>
);
};
