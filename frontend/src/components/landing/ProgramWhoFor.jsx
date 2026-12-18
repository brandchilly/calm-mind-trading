import { Check, X, Clock, Users } from "lucide-react";
import { PROGRAM, WHO_FOR } from "@/data/content";
import { Reveal, SectionHead, CtaButton, Eyebrow, Arc } from "./shared";
import { WordReveal, CountUp } from "./motion";

const DETAIL_ICONS = [Clock, Users];

export const Program = ({ onBook }) => (
  <section id="program" data-testid="program-section" className="section relative overflow-hidden bg-[#0A0A0A]">
    <Arc className="-left-48 top-20 h-[560px] w-[560px]" opacity={0.1} />
    <div className="container-x relative">
      <div className="grid gap-14 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <div>
          <Reveal>
            <Eyebrow>Program Details & Offer</Eyebrow>
            <h2 data-testid="program-heading" className="h2 font-display text-white"><WordReveal text={PROGRAM.h2} /></h2>
            <p className="mt-5 font-body text-lg font-semibold text-[#FCD800] sm:text-xl">{PROGRAM.sub}</p>
            <p className="mt-5 max-w-xl font-body text-[17px] leading-[1.7] text-[#d4d4d4]">{PROGRAM.copy}</p>
          </Reveal>
          <Reveal delay={0.1} className="mt-10">
            <h3 className="font-display text-xl font-semibold text-white sm:text-2xl">{PROGRAM.includedTitle}</h3>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {PROGRAM.included.map((x, i) => (
                <li key={x} data-testid={`program-included-${i}`} className="group flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4 font-body text-base font-medium text-[#e5e5e5] transition-[transform,border-color,background-color] duration-300 hover:translate-x-1 hover:border-[#FCD800]/40 hover:bg-[#FCD800]/[0.06]">
                  <Check className="mt-0.5 h-5 w-5 shrink-0 text-[#FCD800] transition-transform duration-300 group-hover:scale-125" strokeWidth={2.25} aria-hidden="true" />
                  {x}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
        <Reveal delay={0.15} className="lg:pt-10">
          <div className="pricing-card relative overflow-hidden rounded-[30px] p-[2px] transition-transform duration-500 hover:-translate-y-1">
            <span className="conic-spin" aria-hidden="true" />
          <div data-testid="pricing-card" className="relative rounded-[28px] bg-[#141414] p-8 sm:p-10">
            <h3 className="font-body text-xs font-bold uppercase tracking-[0.18em] text-[#FCD800]">{PROGRAM.detailsTitle}</h3>
            <dl className="mt-6 space-y-5">
              {PROGRAM.details.map((d, i) => {
                const Icon = DETAIL_ICONS[i];
                return (
                  <div key={d.k} className="flex items-start gap-4 border-b border-white/10 pb-5">
                    <Icon className="mt-1 h-5 w-5 text-[#969696]" strokeWidth={1.5} aria-hidden="true" />
                    <div>
                      <dt className="font-body text-sm font-semibold text-[#b5b5b5]">{d.k}:</dt>
                      <dd className="mt-1 font-display text-lg font-semibold text-white">{d.v}</dd>
                    </div>
                  </div>
                );
              })}
              <div>
                <dt className="font-body text-sm font-semibold text-[#b5b5b5]">{PROGRAM.investment.k}:</dt>
                <dd data-testid="pricing-amount" className="mt-2 font-poster text-6xl leading-none tracking-wide text-[#FCD800] sm:text-7xl" aria-label={PROGRAM.investment.v}><CountUp to={25000} prefix="₹" /></dd>
              </div>
            </dl>
            <CtaButton cta="offer" size="lg" className="mt-9 w-full" onClick={onBook} testId="offer-book-call-btn">{PROGRAM.cta}</CtaButton>
          </div>
          </div>
        </Reveal>
      </div>
      <Reveal className="mx-auto mt-24 max-w-4xl text-center">
        <p data-testid="program-closing" className="font-display text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-5xl"><WordReveal text={PROGRAM.closing} step={0.07} /></p>
      </Reveal>
    </div>
  </section>
);

const ListCard = ({ title, items, positive, testId }) => (
  <div data-testid={testId} className={`card-dark relative h-full overflow-hidden border-t-4 p-8 transition-transform duration-500 hover:-translate-y-1.5 sm:p-10 ${positive ? "border-t-[#FCD800]" : "border-t-[#A87F66]"}`}>
    <h3 className="font-display text-2xl font-semibold text-white">{title}</h3>
    <ul className="mt-7 space-y-4">
      {items.map((x) => (
        <li key={x} className="flex items-start gap-3.5 font-body text-[17px] leading-[1.6] text-[#e5e5e5] transition-transform duration-300 hover:translate-x-1">
          <span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full ${positive ? "bg-[#FCD800]" : "border border-[#A87F66]/50 bg-[#A87F66]/15"}`}>
            {positive ? <Check className="h-3.5 w-3.5 text-[#0A0A0A]" strokeWidth={3} aria-hidden="true" /> : <X className="h-3.5 w-3.5 text-[#C9A089]" strokeWidth={2.5} aria-hidden="true" />}
          </span>
          {x}
        </li>
      ))}
    </ul>
  </div>
);

export const WhoFor = () => (
  <section id="who-for" data-testid="who-for-section" className="section bg-[#1A1A1A]">
    <div className="container-x">
      <SectionHead eyebrow="Who Is This Program For?" title={WHO_FOR.h2} sub={WHO_FOR.sub} testId="who-for-heading" />
      <div className="grid gap-5 md:grid-cols-2">
        <Reveal><ListCard positive title={WHO_FOR.forTitle} items={WHO_FOR.forList} testId="who-for-card" /></Reveal>
        <Reveal delay={0.1}><ListCard title={WHO_FOR.notTitle} items={WHO_FOR.notList} testId="who-not-for-card" /></Reveal>
      </div>
    </div>
  </section>
);
