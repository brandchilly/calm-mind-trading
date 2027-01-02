import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2, MessageCircle } from "lucide-react";
import { THANK_YOU } from "@/data/content";
import { track } from "@/lib/analytics";
import { DateBadge } from "@/components/landing/WebinarPage";
import { Footer } from "@/components/landing/OutcomesFaqFooter";
import { Arc, LogoMark, Reveal } from "@/components/landing/shared";
import { WordReveal } from "@/components/landing/motion";

const GROUP_URL = process.env.REACT_APP_WHATSAPP_GROUP_URL;

export default function ThankYou() {
  const heading = useRef(null);

  useEffect(() => {
    const landingTitle = document.title;
    document.title = "Thank You | Zero to Discipline";
    // Visitors come from a popup that can be open halfway down the landing page.
    window.scrollTo({ top: 0, behavior: "instant" });
    heading.current.focus({ preventScroll: true });
    return () => { document.title = landingTitle; };
  }, []);

  return (
    <div className="landing bg-[#0A0A0A]" data-testid="thank-you-page">
      <header className="border-b border-white/10">
        <div className="container-x flex h-[72px] items-center">
          <Link to="/" reloadDocument data-testid="thank-you-logo" className="flex items-center gap-2 whitespace-nowrap font-display text-lg font-bold tracking-tight text-white sm:gap-2.5 sm:text-xl">
            <LogoMark className="h-10 w-10 sm:h-14 sm:w-14" />
            <span>Zero to <span className="text-[#FCD800]">Discipline</span></span>
          </Link>
        </div>
      </header>
      <main className="hero-grid relative overflow-hidden">
        <Arc className="-right-40 -top-40 h-[520px] w-[520px]" />
        <div className="container-x relative pb-14 pt-7 text-center sm:pt-10">
          <p className="flex items-center justify-center gap-2 font-display text-base font-semibold text-[#FCD800] sm:text-xl">
            <CheckCircle2 className="h-7 w-7 shrink-0 fill-[#FCD800] text-[#0A0A0A]" aria-hidden="true" />
            {THANK_YOU.sub}
          </p>
          <h1 ref={heading} tabIndex={-1} data-testid="thank-you-heading" className="mt-4 font-poster text-[2.75rem] uppercase leading-[0.95] tracking-wide text-white !outline-none min-[400px]:text-5xl sm:text-6xl lg:text-7xl">
            {THANK_YOU.h1.map((line, i) => (
              <span key={line} className="block lg:inline"><WordReveal text={line} delay={i * 0.3} step={0.1} />{" "}</span>
            ))}
          </h1>
          {GROUP_URL && (
            <>
              <p data-testid="thank-you-last-step" className="mt-4 text-balance font-body text-lg leading-[1.55] text-[#F5F5F5] sm:mt-5 sm:text-xl">{THANK_YOU.lastStep}</p>
              <a href={GROUP_URL} target="_blank" rel="noopener noreferrer" data-cta="whatsapp-group" data-testid="thank-you-whatsapp"
                onClick={() => track("cta_click", { cta: "whatsapp-group" })}
                className="btn-shine relative mt-6 inline-flex w-full items-center justify-center gap-2.5 overflow-hidden rounded-full bg-[#25D366] px-5 py-4 font-body text-[15px] max-[359px]:px-3 max-[359px]:text-[13px] font-extrabold uppercase tracking-[0.05em] text-[#0A0A0A] shadow-[0_10px_40px_-8px_rgba(37,211,102,0.55)] transition-transform duration-300 hover:-translate-y-0.5 sm:w-auto sm:px-10 sm:py-5 sm:text-lg">
                <MessageCircle className="h-6 w-6 shrink-0" strokeWidth={2.25} aria-hidden="true" />
                {THANK_YOU.whatsapp}
              </a>
            </>
          )}
          <div className="mt-10"><DateBadge center /></div>
          <h2 className="h2 mt-14 font-display text-white sm:mt-20">{THANK_YOU.nextTitle}</h2>
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {THANK_YOU.next.map((s, i) => (
              <Reveal as="li" key={s.title} delay={i * 0.1} data-testid={`thank-you-step-${i}`} className="card-dark p-6 sm:p-7">
                <span className="font-poster text-4xl text-[#FCD800]" aria-hidden="true">0{i + 1}</span>
                <h3 className="mt-4 font-display text-xl font-semibold text-white">{s.title}</h3>
                <p className="mt-2 font-body text-base leading-[1.7] text-[#d4d4d4]">{s.desc}</p>
              </Reveal>
            ))}
          </ol>
          <Link to="/" reloadDocument data-testid="thank-you-home" className="mt-10 inline-flex items-center gap-2 py-3 font-body text-base font-semibold text-[#FCD800] hover:underline">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to home
          </Link>
        </div>
      </main>
      <Footer links={[]} />
    </div>
  );
}
