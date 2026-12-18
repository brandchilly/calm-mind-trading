import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { NAV_LINKS } from "@/data/content";
import { CtaButton } from "./shared";

export const Navbar = ({ onBook }) => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      data-testid="site-navbar"
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300 ${
        scrolled || open ? "border-b border-white/10 bg-[#0A0A0A]/85 backdrop-blur-xl" : "border-b border-transparent bg-[#0A0A0A]/40"
      }`}
    >
      <nav className="container-x flex h-[72px] items-center justify-between" aria-label="Primary">
        <a href="#top" data-testid="nav-logo" className="group flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-white sm:text-xl">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-[#FCD800] font-display text-base font-extrabold text-[#0A0A0A] transition-transform duration-500 group-hover:rotate-[360deg]" aria-hidden="true">0</span>
          <span>Zero to <span className="text-[#FCD800]">Consistency</span></span>
        </a>
        <ul className="hidden items-center gap-9 md:flex">
          {NAV_LINKS.map((l) => (
            <li key={l.href}>
              <a href={l.href} data-testid={`nav-link-${l.label.toLowerCase()}`} className="nav-link font-body text-sm font-semibold text-[#d4d4d4] transition-colors hover:text-white">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="hidden md:block">
          <CtaButton cta="nav" size="sm" onClick={onBook} testId="nav-book-call-btn">Book Diagnostic Call</CtaButton>
        </div>
        <button
          type="button"
          className="grid h-11 w-11 place-items-center rounded-full border border-white/15 text-white md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          data-testid="nav-mobile-toggle"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>
      {open && (
        <div className="border-t border-white/10 px-5 pb-6 pt-2 md:hidden" data-testid="nav-mobile-menu">
          <ul className="flex flex-col">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} onClick={() => setOpen(false)} data-testid={`mobile-nav-link-${l.label.toLowerCase()}`} className="block border-b border-white/5 py-4 font-display text-xl font-semibold text-white">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <CtaButton cta="nav-mobile" className="mt-6 w-full" onClick={() => { setOpen(false); onBook(); }} testId="mobile-nav-book-call-btn">
            Book Diagnostic Call
          </CtaButton>
        </div>
      )}
    </header>
  );
};
