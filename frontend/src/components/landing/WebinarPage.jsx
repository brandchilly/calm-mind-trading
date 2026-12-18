import { motion, useReducedMotion } from "framer-motion";
import { CalendarDays, Check, Flame, HeartPulse, Repeat, Brain, ShieldCheck } from "lucide-react";
import { WEBINAR } from "@/data/content";
import { CtaButton, Arc, Reveal, Eyebrow } from "./shared";
import { HeroVisual } from "./HeroVisual";
import { WordReveal, FloatingDots } from "./motion";

const daysToGo = () => {
  const ist = new Date(Date.now() + (330 + new Date().getTimezoneOffset()) * 60000);
  const today = new Date(ist.getFullYear(), ist.getMonth(), ist.getDate());
  const [y, m, d] = WEBINAR.dateISO.split("-").map(Number);
  return Math.round((new Date(y, m - 1, d) - today) / 86400000);
};

const DateBadge = ({ center = false }) => {
  const n = daysToGo();
  const note = n > 1 ? `${n} days to go` : n === 1 ? "Tomorrow" : n === 0 ? "Today" : "";
  return (
    <div className={`flex flex-col gap-4 ${center ? "items-center" : "items-center lg:items-start"}`}>
      <span data-testid="webinar-eyebrow" className="eyebrow-pulse inline-flex rounded-full bg-[#FCD800] px-4 py-1.5 font-body text-xs font-extrabold tracking-[0.2em] text-[#0A0A0A]">{WEBINAR.eyebrow}</span>
      <div data-testid="webinar-date" className="date-glow inline-flex items-center gap-4 rounded-2xl border-2 border-[#FCD800] bg-[#FCD800]/10 px-5 py-3.5 backdrop-blur sm:gap-5 sm:px-6 sm:py-4">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#FCD800] sm:h-14 sm:w-14">
          <CalendarDays className="h-6 w-6 text-[#0A0A0A] sm:h-7 sm:w-7" strokeWidth={2} aria-hidden="true" />
        </span>
        <span className="text-left">
          <span className="block font-display text-2xl font-extrabold leading-none text-white sm:text-3xl">{WEBINAR.date}</span>
          {note && <span className="mt-1.5 block font-body text-sm font-bold uppercase tracking-[0.14em] text-[#FCD800]" data-testid="webinar-days-to-go">{note}</span>}
        </span>
      </div>
    </div>
  );
};

export const WebinarHero = ({ onRegister }) => {
  const reduce = useReducedMotion();
  const fade = (d) => ({
    initial: reduce ? false : { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, delay: d, ease: [0.22, 1, 0.36, 1] },
  });
  return (
    <section id="top" data-testid="hero-section" className="hero-grid relative flex min-h-screen items-center overflow-hidden bg-[#0A0A0A] pb-20 pt-32">
      <Arc className="-right-40 -top-40 h-[520px] w-[520px]" />
      <Arc className="-bottom-60 -left-60 h-[480px] w-[480px]" opacity={0.08} />
      <FloatingDots />
      <div className="container-x relative grid items-center gap-14 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <motion.div {...fade(0)}><DateBadge /></motion.div>
          <h1 data-testid="hero-heading" className="mt-8 text-center font-poster text-5xl uppercase leading-[0.95] tracking-wide text-white sm:text-6xl lg:text-left lg:text-7xl xl:text-8xl">
            <WordReveal text={WEBINAR.h1} delay={0.15} step={0.12} />
          </h1>
          <motion.p {...fade(0.6)} className="mt-6 max-w-xl font-display text-xl font-semibold text-[#FCD800] sm:text-2xl">{WEBINAR.sub}</motion.p>
          <motion.p {...fade(0.75)} className="mt-5 max-w-xl font-body text-[17px] leading-[1.7] text-[#d4d4d4] sm:text-lg">{WEBINAR.copy}</motion.p>
          <motion.div {...fade(1)} className="mt-10">
            <CtaButton cta="webinar" size="lg" className="cta-pulse" onClick={onRegister} testId="hero-register-btn">{WEBINAR.cta}</CtaButton>
          </motion.div>
        </div>
        <motion.div {...fade(0.3)}><HeroVisual /></motion.div>
      </div>
    </section>
  );
};

const ICONS = [Flame, HeartPulse, Repeat, Brain, ShieldCheck];

export const Discover = () => {
  const reduce = useReducedMotion();
  return (
    <section id="discover" data-testid="discover-section" className="section relative overflow-hidden bg-[#1A1A1A]">
      <Arc className="-right-48 bottom-0 h-[520px] w-[520px]" opacity={0.1} />
      <div className="container-x relative">
        <Reveal className="mb-14 max-w-3xl">
          <Eyebrow>{WEBINAR.h2}</Eyebrow>
          <h2 data-testid="discover-heading" className="h2 font-display text-white"><WordReveal text={WEBINAR.discoverTitle} step={0.08} /></h2>
        </Reveal>
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {WEBINAR.discover.map((d, i) => {
            const Icon = ICONS[i];
            return (
              <Reveal as="li" key={d} delay={i * 0.1} data-testid={`webinar-point-${i}`}
                className={`card-dark group overflow-hidden p-7 transition-transform duration-500 hover:-translate-y-2 lg:col-span-2 ${i === 3 ? "lg:col-start-2" : ""}`}>
                <div className="flex items-center justify-between">
                  <motion.span
                    initial={reduce ? false : { scale: 0, rotate: -90 }}
                    whileInView={{ scale: 1, rotate: 0 }}
                    viewport={{ once: true }}
                    transition={{ type: "spring", stiffness: 260, damping: 15, delay: 0.2 + i * 0.1 }}
                    className="grid h-12 w-12 place-items-center rounded-xl border border-[#FCD800]/30 bg-[#FCD800]/10 transition-colors duration-500 group-hover:bg-[#FCD800]"
                  >
                    <Icon className="h-5 w-5 text-[#FCD800] transition-colors duration-500 group-hover:text-[#0A0A0A]" strokeWidth={1.6} aria-hidden="true" />
                  </motion.span>
                  <span className="font-poster text-4xl text-white/10 transition-colors duration-500 group-hover:text-[#FCD800]/70" aria-hidden="true">0{i + 1}</span>
                </div>
                <p className="mt-8 flex items-start gap-2.5 font-display text-xl font-semibold leading-snug text-white">
                  <Check className="mt-1 h-5 w-5 shrink-0 text-[#FCD800]" strokeWidth={2.5} aria-hidden="true" />
                  {d}
                </p>
              </Reveal>
            );
          })}
        </ol>
      </div>
    </section>
  );
};

const CALM = "M0 80 C 120 20, 200 140, 300 70 S 450 95, 600 80 S 1000 79, 1200 80";

export const WebinarClosing = ({ onRegister }) => {
  const reduce = useReducedMotion();
  return (
    <section id="register" data-testid="final-cta-section" className="final-band relative overflow-hidden">
      <svg className="pointer-events-none absolute inset-x-0 bottom-0 h-32 w-full" viewBox="0 0 1200 160" preserveAspectRatio="none" aria-hidden="true">
        <motion.path d={CALM} stroke="#FCD800" strokeOpacity="0.45" strokeWidth="2" fill="none"
          initial={reduce ? false : { pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 2.4, ease: "easeInOut" }} />
        {!reduce && (
          <circle r="5" fill="#FCD800"><animateMotion dur="7s" repeatCount="indefinite" path={CALM} /></circle>
        )}
      </svg>
      <div className="container-x relative py-24 text-center sm:py-32">
        <Reveal className="mx-auto max-w-3xl">
          <DateBadge center />
          <h2 data-testid="final-heading" className="mt-8 font-poster text-5xl uppercase leading-[0.95] tracking-wide text-white sm:text-6xl lg:text-7xl">
            <WordReveal text={WEBINAR.h2} step={0.12} />
          </h2>
          <p className="mt-6 font-display text-xl font-semibold text-[#FCD800] sm:text-2xl">{WEBINAR.sub}</p>
          <div className="mt-12">
            <CtaButton cta="final" size="lg" className="cta-glow cta-pulse" onClick={onRegister} testId="final-register-btn">{WEBINAR.cta}</CtaButton>
          </div>
        </Reveal>
      </div>
    </section>
  );
};

export const WebinarNav = ({ onRegister }) => (
  <header data-testid="site-navbar" className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[#0A0A0A]/80 backdrop-blur-xl">
    <nav className="container-x flex h-[72px] items-center justify-between gap-4" aria-label="Primary">
      <a href="#top" data-testid="nav-logo" className="group flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-white sm:text-xl">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-[#FCD800] font-display text-base font-extrabold text-[#0A0A0A] transition-transform duration-500 group-hover:rotate-[360deg]" aria-hidden="true">0</span>
        <span>Zero to <span className="text-[#FCD800]">Consistency</span></span>
      </a>
      <div className="hidden sm:block">
        <CtaButton cta="nav" size="sm" onClick={onRegister} testId="nav-register-btn">{WEBINAR.cta}</CtaButton>
      </div>
    </nav>
  </header>
);
