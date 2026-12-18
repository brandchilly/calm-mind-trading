import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { initAnalytics } from "@/lib/analytics";
import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { NotFor, Webinar } from "@/components/landing/NotForWebinar";
import { Problem, RootCause } from "@/components/landing/ProblemRoot";
import { Struggle, Approach } from "@/components/landing/StruggleApproach";
import { Program, WhoFor } from "@/components/landing/ProgramWhoFor";
import { Outcomes, Faq, FinalCta, Footer } from "@/components/landing/OutcomesFaqFooter";
import { MobileBar, WhatsAppButton, useScrolledPastHero } from "@/components/landing/Floating";
import { ScrollProgress, MarqueeBand, useSpotlight } from "@/components/landing/motion";
import { DiagnosticFunnel } from "@/components/modals/DiagnosticFunnel";
import { WebinarModal } from "@/components/modals/WebinarModal";

export default function Landing() {
  const [diag, setDiag] = useState({ open: false, source: "" });
  const [webinarOpen, setWebinarOpen] = useState(false);
  const [config, setConfig] = useState({ calendly_url: "", whatsapp_number: "" });
  const pastHero = useScrolledPastHero();
  useSpotlight();

  useEffect(() => {
    initAnalytics();
    api.get("/config").then((r) => setConfig(r.data)).catch(() => {});
  }, []);

  const book = (source) => () => setDiag({ open: true, source });

  return (
    <div className="landing bg-[#0A0A0A]" data-testid="landing-page">
      <a href="#main" className="skip-link">Skip to content</a>
      <ScrollProgress />
      <Navbar onBook={book("nav")} />
      <main id="main">
        <Hero onBook={book("hero")} />
        <MarqueeBand />
        <NotFor />
        <Webinar onRegister={() => setWebinarOpen(true)} />
        <Problem />
        <RootCause />
        <Struggle />
        <Approach />
        <Program onBook={book("offer")} />
        <WhoFor />
        <Outcomes />
        <Faq />
        <FinalCta onBook={book("final")} />
      </main>
      <Footer />
      <MobileBar visible={pastHero} onBook={book("mobile-bar")} />
      <WhatsAppButton number={config.whatsapp_number} raised={pastHero} />
      <DiagnosticFunnel open={diag.open} source={diag.source} calendlyUrl={config.calendly_url} onOpenChange={(o) => setDiag((d) => ({ ...d, open: o }))} />
      <WebinarModal open={webinarOpen} onOpenChange={setWebinarOpen} />
    </div>
  );
}
