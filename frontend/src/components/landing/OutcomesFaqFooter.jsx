import { Target, HeartPulse, Eye, Layers, Info, Plus, Minus } from "lucide-react";
import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { OUTCOMES, FAQ, FINAL, FOOTER, NAV_LINKS } from "@/data/content";
import { motion, useReducedMotion } from "framer-motion";
import { Reveal, SectionHead, CtaButton } from "./shared";
import { WordReveal } from "./motion";

const O_ICONS = [Target, HeartPulse, Eye, Layers];

export const Outcomes = () => (
  <section id="outcomes" data-testid="outcomes-section" className="section bg-[#FFFDE8]">
    <div className="container-x">
      <SectionHead light eyebrow="Expected Outcomes" title={OUTCOMES.h2} sub={OUTCOMES.sub} testId="outcomes-heading" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {OUTCOMES.items.map((o, i) => {
          const Icon = O_ICONS[i];
          return (
            <Reveal key={o.title} delay={i * 0.08} data-testid={`outcome-card-${i}`} className="card-light group relative overflow-hidden rounded-2xl border border-[#0A0A0A]/10 bg-white p-7 transition-[transform,box-shadow] duration-500 hover:-translate-y-2 hover:shadow-[0_24px_50px_-20px_rgba(10,10,10,0.3)]">
              <div className="flex items-center justify-between">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-[#FCD800] transition-transform duration-500 group-hover:rotate-[360deg]">
                  <Icon className="h-5 w-5 text-[#0A0A0A]" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <span className="font-poster text-3xl text-[#0A0A0A]/15 transition-colors duration-300 group-hover:text-[#0A0A0A]/60" aria-hidden="true">{i + 1}</span>
              </div>
              <h3 className="mt-7 font-display text-xl font-bold leading-snug text-[#0A0A0A]">{o.title}</h3>
              <p className="mt-3 font-body text-base leading-[1.7] text-[#4D4D4D]">{o.desc}</p>
            </Reveal>
          );
        })}
      </div>
      <p data-testid="outcomes-disclaimer" className="mt-8 flex items-start gap-2.5 font-body text-[15px] italic leading-relaxed text-[#433C29]">
        <Info className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
        {OUTCOMES.disclaimer}
      </p>
    </div>
  </section>
);

export const Faq = () => (
  <section id="faq" data-testid="faq-section" className="section bg-[#0A0A0A]">
    <div className="container-x">
      <SectionHead center eyebrow="FAQ" title={FAQ.h2} sub={FAQ.sub} testId="faq-heading" />
      <AccordionPrimitive.Root type="single" collapsible className="mx-auto max-w-[800px] space-y-3" data-testid="faq-accordion">
        {FAQ.items.map((f, i) => (
          <AccordionPrimitive.Item key={f.q} value={`q${i}`} className="faq-item overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] transition-colors data-[state=open]:border-[#FCD800]/40 data-[state=open]:bg-white/[0.05]">
            <AccordionPrimitive.Header>
              <AccordionPrimitive.Trigger data-testid={`faq-trigger-${i}`} className="group flex w-full items-center justify-between gap-6 px-6 py-5 text-left font-display text-lg font-semibold text-white sm:px-7 sm:text-xl">
                <span><span className="mr-2 text-[#FCD800]">Q{i + 1}.</span>{f.q}</span>
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/15 text-[#FCD800]">
                  <Plus className="h-4 w-4 group-data-[state=open]:hidden" aria-hidden="true" />
                  <Minus className="hidden h-4 w-4 group-data-[state=open]:block" aria-hidden="true" />
                </span>
              </AccordionPrimitive.Trigger>
            </AccordionPrimitive.Header>
            <AccordionPrimitive.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
              <p data-testid={`faq-answer-${i}`} className="px-6 pb-6 font-body text-[17px] leading-[1.7] text-[#d4d4d4] sm:px-7">{f.a}</p>
            </AccordionPrimitive.Content>
          </AccordionPrimitive.Item>
        ))}
      </AccordionPrimitive.Root>
    </div>
  </section>
);

const CALM = "M0 80 C 120 20, 200 140, 300 70 S 450 95, 600 80 S 1000 79, 1200 80";

export const FinalCta = ({ onBook }) => {
  const reduce = useReducedMotion();
  return (
  <section id="final-cta" data-testid="final-cta-section" className="final-band relative overflow-hidden">
    <svg className="pointer-events-none absolute inset-x-0 bottom-0 h-32 w-full" viewBox="0 0 1200 160" preserveAspectRatio="none" aria-hidden="true">
      <motion.path d={CALM} stroke="#FCD800" strokeOpacity="0.45" strokeWidth="2" fill="none"
        initial={reduce ? false : { pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 2.4, ease: "easeInOut" }} />
      <path d="M0 110 C 300 108, 900 112, 1200 110" stroke="#FCD800" strokeOpacity="0.12" strokeWidth="1" fill="none" className="dash-move" strokeDasharray="8 10" />
      {!reduce && (
        <circle r="5" fill="#FCD800">
          <animateMotion dur="7s" repeatCount="indefinite" path={CALM} />
        </circle>
      )}
    </svg>
    <div className="container-x relative py-24 text-center sm:py-32 lg:py-36">
      <Reveal className="mx-auto max-w-4xl">
        <h2 data-testid="final-heading" className="h2 font-display text-white"><WordReveal text={FINAL.h2} /></h2>
        <p className="mt-6 font-body text-lg font-semibold text-[#FCD800] sm:text-xl">{FINAL.sub}</p>
        <p className="mx-auto mt-5 max-w-2xl font-body text-[17px] leading-[1.7] text-[#d4d4d4]">{FINAL.copy}</p>
        <div className="mt-12">
          <CtaButton cta="final" size="lg" className="cta-glow cta-pulse" onClick={onBook} testId="final-book-call-btn">{FINAL.cta}</CtaButton>
        </div>
      </Reveal>
    </div>
  </section>
  );
};

export const Footer = ({ links = NAV_LINKS }) => (
  <footer data-testid="site-footer" className="bg-[#070707] pb-28 pt-20 md:pb-16">
    <div className="container-x">
      <div className={`grid gap-10 ${links.length ? "md:grid-cols-[1.5fr_1fr_1fr]" : "md:grid-cols-[2fr_1fr]"}`}>
        <div>
          <p className="flex items-center gap-2.5 font-display text-2xl font-bold tracking-tight text-white">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-[#FCD800] text-base font-extrabold text-[#0A0A0A]" aria-hidden="true">0</span>
            <span>Zero to <span className="text-[#FCD800]">Consistency</span></span>
          </p>
          <p className="mt-4 max-w-sm font-body text-base text-[#b5b5b5]">Trading Psychology Coaching</p>
        </div>
        {links.length > 0 && <nav aria-label="Footer">
          <ul className="space-y-3">
            {links.map((l) => (
              <li key={l.href}><a href={l.href} data-testid={`footer-link-${l.label.toLowerCase()}`} className="font-body text-base text-[#d4d4d4] hover:text-[#FCD800]">{l.label}</a></li>
            ))}
          </ul>
        </nav>}
        <ul className="space-y-3">
          <li><a href="#privacy" data-testid="footer-privacy-link" className="font-body text-base text-[#d4d4d4] hover:text-[#FCD800]">Privacy Policy</a></li>
          <li><a href="#terms" data-testid="footer-terms-link" className="font-body text-base text-[#d4d4d4] hover:text-[#FCD800]">Terms & Conditions</a></li>
        </ul>
      </div>
      <div data-testid="footer-disclaimer" className="mt-14 rounded-2xl border border-white/15 bg-white/[0.03] p-6 sm:p-8">
        <p className="font-body text-xs font-bold uppercase tracking-[0.18em] text-[#FCD800]">Disclaimer</p>
        <p className="mt-3 font-body text-[15px] leading-[1.75] text-[#d4d4d4]">{FOOTER.disclaimer}</p>
      </div>
      <p data-testid="footer-copyright" className="mt-10 font-body text-sm text-[#a3a3a3]">{FOOTER.copyright}</p>
    </div>
  </footer>
);
