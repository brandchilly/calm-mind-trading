import { useEffect, useState } from "react";
import { MessageCircle } from "lucide-react";
import { CtaButton } from "./shared";

const WA_MSG = "Hi, I'd like to know more about the Trading Psychology Coaching program.";

export const useScrolledPastHero = () => {
  const [past, setPast] = useState(false);
  useEffect(() => {
    const onScroll = () => setPast(window.scrollY > window.innerHeight * 0.85);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return past;
};

export const MobileBar = ({ visible, onBook, label = "Book Diagnostic Call" }) => (
  <div
    data-testid="mobile-sticky-bar"
    aria-hidden={!visible}
    className={`fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#0A0A0A]/95 p-3 backdrop-blur-lg transition-transform duration-300 md:hidden ${visible ? "translate-y-0" : "translate-y-full"}`}
  >
    <CtaButton cta="mobile-bar" className="w-full" onClick={onBook} testId="mobile-bar-book-call-btn">{label}</CtaButton>
  </div>
);

export const WhatsAppButton = ({ number, raised }) => {
  if (!number) return null;
  const digits = number.replace(/\D/g, "");
  const href = `https://wa.me/${digits}?text=${encodeURIComponent(WA_MSG)}`;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      data-testid="whatsapp-float-btn"
      data-cta="whatsapp"
      className={`fixed right-5 z-40 grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-2xl transition-[transform,bottom] duration-300 hover:scale-105 md:bottom-6 ${raised ? "bottom-24" : "bottom-6"}`}
    >
      <MessageCircle className="h-6 w-6" strokeWidth={2} aria-hidden="true" />
    </a>
  );
};
