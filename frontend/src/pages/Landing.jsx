import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { initAnalytics, track } from "@/lib/analytics";
import { WEBINAR } from "@/data/content";
import { WebinarNav, WebinarHero, Discover, WebinarClosing } from "@/components/landing/WebinarPage";
import { Footer } from "@/components/landing/OutcomesFaqFooter";
import { MobileBar, WhatsAppButton, useScrolledPastHero } from "@/components/landing/Floating";
import { ScrollProgress, MarqueeBand, useSpotlight } from "@/components/landing/motion";
import { WebinarModal } from "@/components/modals/WebinarModal";

export default function Landing() {
  const [webinarOpen, setWebinarOpen] = useState(false);
  const [config, setConfig] = useState({ calendly_url: "", whatsapp_number: "" });
  const pastHero = useScrolledPastHero();
  useSpotlight();

  useEffect(() => {
    initAnalytics();
    api.get("/config").then((r) => setConfig(r.data)).catch(() => {});
  }, []);

  const register = () => setWebinarOpen(true);

  return (
    <div className="landing bg-[#0A0A0A]" data-testid="landing-page">
      <a href="#main" className="skip-link">Skip to content</a>
      <ScrollProgress />
      <WebinarNav onRegister={register} />
      <main id="main">
        <WebinarHero onRegister={register} />
        <MarqueeBand items={WEBINAR.discover} />
        <Discover />
        <WebinarClosing onRegister={register} />
      </main>
      <Footer links={[]} />
      <MobileBar visible={pastHero} label={WEBINAR.cta} onBook={() => { track("cta_click", { cta: "mobile-bar" }); register(); }} />
      <WhatsAppButton number={config.whatsapp_number} raised={pastHero} />
      <WebinarModal open={webinarOpen} onOpenChange={setWebinarOpen} />
    </div>
  );
}
