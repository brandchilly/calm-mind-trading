import { useRef } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { BookOpen, FlaskConical, ListChecks, Waves, ClipboardList, ScanEye, TrendingUp } from "lucide-react";
import { STRUGGLE, APPROACH } from "@/data/content";
import { Reveal, SectionHead } from "./shared";

const S_ICONS = [BookOpen, FlaskConical, ListChecks, Waves, ClipboardList, ScanEye, TrendingUp];
const SPANS = ["lg:col-span-2", "", "", "", "lg:col-span-2", "", "lg:col-span-2"];

export const Struggle = () => (
  <section id="struggle" data-testid="struggle-section" className="section bg-[#1A1A1A]">
    <div className="container-x">
      <SectionHead eyebrow="Why Traders Struggle With Consistency" title={STRUGGLE.h2} sub={STRUGGLE.sub} testId="struggle-heading" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STRUGGLE.reasons.map((r, i) => {
          const Icon = S_ICONS[i];
          return (
            <Reveal key={r.title} delay={(i % 4) * 0.07} data-testid={`struggle-card-${i}`} className={`card-dark group relative overflow-hidden p-7 transition-transform duration-500 hover:-translate-y-1.5 ${SPANS[i]}`}>
              <span className="grid h-11 w-11 transition-[transform,background-color] duration-500 group-hover:rotate-[10deg] group-hover:scale-110 group-hover:bg-[#FCD800]/25 place-items-center rounded-xl border border-[#FCD800]/30 bg-[#FCD800]/10">
                <Icon className="h-5 w-5 text-[#FCD800]" strokeWidth={1.5} aria-hidden="true" />
              </span>
              <h3 className="mt-6 font-display text-xl font-semibold text-white">{r.title}</h3>
              <p className="mt-2 font-body text-base leading-[1.7] text-[#cfcfcf]">{r.desc}</p>
            </Reveal>
          );
        })}
      </div>
    </div>
  </section>
);

export const Approach = () => {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 60%"] });
  const fill = useTransform(scrollYProgress, [0, 1], [0, 1]);
  return (
    <section id="approach" data-testid="approach-section" className="section bg-[#FFFDE8]">
      <div className="container-x">
        <SectionHead light eyebrow="Our Approach" title={APPROACH.h2} sub={APPROACH.sub} testId="approach-heading" />
        <div ref={ref} className="relative">
          <div className="absolute left-[23px] top-6 bottom-6 w-[3px] bg-[#0A0A0A]/10 lg:left-6 lg:right-6 lg:top-[23px] lg:bottom-auto lg:h-[3px] lg:w-auto" aria-hidden="true">
            <motion.div
              className="h-full w-full origin-top bg-[#0A0A0A] lg:hidden"
              style={{ scaleY: reduce ? 1 : fill }}
            />
            <motion.div
              className="hidden h-full w-full origin-left bg-[#0A0A0A] lg:block"
              style={{ scaleX: reduce ? 1 : fill }}
            />
          </div>
          <ol className="relative grid gap-10 lg:grid-cols-4 lg:gap-8">
            {APPROACH.steps.map((s, i) => (
              <Reveal as="li" key={s.title} delay={i * 0.12} data-testid={`approach-step-${i}`} className="flex gap-6 lg:block">
                <motion.span
                  initial={reduce ? false : { scale: 0, rotate: -180 }}
                  whileInView={{ scale: 1, rotate: 0 }}
                  viewport={{ once: true, margin: "-80px" }}
                  transition={{ type: "spring", stiffness: 220, damping: 15, delay: 0.2 + i * 0.25 }}
                  whileHover={{ scale: 1.15 }}
                  className="relative z-10 grid h-12 w-12 shrink-0 place-items-center rounded-full border-[3px] border-[#0A0A0A] bg-[#FCD800] font-poster text-lg text-[#0A0A0A] shadow-[0_0_0_6px_#FFFDE8]"
                >
                  {i + 1}
                </motion.span>
                <div className="lg:mt-8">
                  <p className="font-body text-xs font-bold uppercase tracking-[0.18em] text-[#433C29]">{s.label}</p>
                  <h3 className="mt-2 font-display text-xl font-bold leading-snug text-[#0A0A0A]">{s.title}</h3>
                  <p className="mt-3 font-body text-base leading-[1.7] text-[#4D4D4D]">{s.desc}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};
