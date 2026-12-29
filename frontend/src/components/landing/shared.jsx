import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { track } from "@/lib/analytics";
import logo from "@/assets/logo.png";
import { WordReveal } from "./motion";

// alt is empty because the brand name is always written next to it.
export const LogoMark = ({ className = "" }) => <img src={logo} alt="" width="192" height="192" className={`shrink-0 rounded-full ${className}`} />;

export const Reveal = ({ children, delay = 0, className = "", as = "div", ...rest }) => {
  const reduce = useReducedMotion();
  const Comp = motion[as];
  return (
    <Comp
      className={className}
      initial={reduce ? false : { opacity: 0, y: 36, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
      {...rest}
    >
      {children}
    </Comp>
  );
};

export const CtaButton = ({ children, cta, onClick, className = "", size = "md", testId, variant = "yellow" }) => {
  const sizes = { sm: "px-5 py-2.5 text-xs", md: "px-7 py-4 text-sm", lg: "px-6 py-4 text-[13px] sm:px-9 sm:py-5 sm:text-base" };
  const variants = {
    yellow: "bg-[#FCD800] text-[#0A0A0A] hover:bg-[#FFE433] shadow-[0_0_0_0_rgba(252,216,0,0)] hover:shadow-[0_10px_40px_-8px_rgba(252,216,0,0.55)]",
    dark: "bg-[#0A0A0A] text-[#FCD800] hover:bg-[#1A1A1A]",
  };
  return (
    <button
      type="button"
      data-cta={cta}
      data-testid={testId}
      onClick={() => { track("cta_click", { cta }); onClick?.(); }}
      className={`btn-shine group relative inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-full text-center font-body font-extrabold uppercase tracking-[0.05em] sm:tracking-[0.08em] transition-[transform,background-color,box-shadow] duration-300 hover:-translate-y-0.5 ${sizes[size]} ${variants[variant]} ${className}`}
    >
      <span className="relative z-10">{children}</span>
      <ArrowRight className="relative z-10 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={2.5} aria-hidden="true" />
    </button>
  );
};

export const Eyebrow = ({ children, light = false }) => (
  <p className={`mb-5 inline-flex items-center gap-3 font-body text-xs font-bold uppercase tracking-[0.18em] ${light ? "text-[#433C29]" : "text-[#FCD800]"}`}>
    <span className={`h-[2px] w-8 ${light ? "bg-[#0A0A0A]" : "bg-[#FCD800]"}`} aria-hidden="true" />
    {children}
  </p>
);

export const SectionHead = ({ eyebrow, title, sub, light = false, center = false, testId }) => (
  <Reveal className={`mb-14 max-w-3xl lg:mb-20 ${center ? "mx-auto text-center" : ""}`}>
    {eyebrow && <Eyebrow light={light}>{eyebrow}</Eyebrow>}
    <h2 data-testid={testId} className={`h2 font-display ${light ? "text-[#0A0A0A]" : "text-white"}`}><WordReveal text={title} /></h2>
    {sub && <p className={`mt-5 font-body text-lg font-semibold sm:text-xl ${light ? "text-[#4D4D4D]" : "text-[#d4d4d4]"}`}>{sub}</p>}
  </Reveal>
);

export const Arc = ({ className = "", color = "#FCD800", opacity = 0.14 }) => (
  <svg className={`spin-slow pointer-events-none absolute ${className}`} viewBox="0 0 400 400" fill="none" aria-hidden="true">
    <circle cx="200" cy="200" r="180" stroke={color} strokeOpacity={opacity} strokeWidth="2" strokeDasharray="4 10" />
    <circle cx="200" cy="200" r="130" stroke={color} strokeOpacity={opacity * 0.7} strokeWidth="2" />
    <circle cx="200" cy="20" r="5" fill={color} fillOpacity={opacity * 3} />
  </svg>
);
