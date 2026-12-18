import { motion, useReducedMotion } from "framer-motion";
import { Calendar, User, Activity } from "lucide-react";
import { HERO } from "@/data/content";
import { CtaButton, Arc } from "./shared";
import { HeroVisual } from "./HeroVisual";
import { WordReveal, FloatingDots } from "./motion";

const ICONS = [Calendar, User, Activity];

export const Hero = ({ onBook }) => {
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
          <motion.h1 {...fade(0)} data-testid="hero-heading" className="h1 font-display text-white">
            <WordReveal text={HERO.h1} delay={0.1} step={0.06} />
          </motion.h1>
          <motion.p {...fade(0.6)} className="mt-6 max-w-xl font-body text-lg font-bold text-[#FCD800] sm:text-xl">
            {HERO.sub}
          </motion.p>
          <motion.div {...fade(0.75)} className="mt-5 max-w-xl space-y-2 font-body text-[17px] leading-[1.7] text-[#d4d4d4] sm:text-lg">
            {HERO.copy.map((c) => <p key={c}>{c}</p>)}
          </motion.div>
          <motion.ul {...fade(0.9)} className="mt-8 flex flex-wrap gap-3" aria-label="Key highlights">
            {HERO.highlights.map((h, i) => {
              const Icon = ICONS[i];
              return (
                <motion.li
                  key={h}
                  initial={reduce ? false : { opacity: 0, scale: 0.8, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ delay: 1 + i * 0.12, type: "spring", stiffness: 260, damping: 18 }}
                  whileHover={{ y: -3 }}
                  data-testid={`hero-highlight-${i}`}
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 font-body text-sm font-semibold text-white backdrop-blur transition-colors hover:border-[#FCD800]/50"
                >
                  <Icon className="h-4 w-4 text-[#FCD800]" strokeWidth={1.75} aria-hidden="true" />
                  {h}
                </motion.li>
              );
            })}
          </motion.ul>
          <motion.div {...fade(1.3)} className="mt-10">
            <CtaButton cta="hero" size="lg" className="cta-pulse" onClick={onBook} testId="hero-book-call-btn">{HERO.cta}</CtaButton>
          </motion.div>
        </div>
        <motion.div {...fade(0.3)}>
          <HeroVisual />
        </motion.div>
      </div>
    </section>
  );
};
