import { Fragment, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useInView, animate } from "framer-motion";
import Marquee from "react-fast-marquee";
import { Sparkle } from "lucide-react";
import { HERO } from "@/data/content";

export const WordReveal = ({ text, delay = 0, step = 0.04 }) => {
  const reduce = useReducedMotion();
  const words = text.split(" ");
  return words.map((w, i) => (
    <Fragment key={`${w}-${i}`}>
      <span className="inline-block overflow-hidden pb-[0.12em] align-bottom">
        <motion.span
          className="inline-block"
          initial={reduce ? false : { y: "110%", rotate: 4 }}
          whileInView={{ y: 0, rotate: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: delay + i * step, ease: [0.22, 1, 0.36, 1] }}
        >
          {w}
        </motion.span>
      </span>
      {i < words.length - 1 && " "}
    </Fragment>
  ));
};

export const ScrollProgress = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  return <motion.div data-testid="scroll-progress" className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-[#FCD800]" style={{ scaleX }} />;
};

export const CountUp = ({ to, prefix = "" }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [val, setVal] = useState(reduce ? to : 0);
  useEffect(() => {
    if (!inView || reduce) return;
    const c = animate(0, to, { duration: 1.6, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => setVal(Math.round(v)) });
    return () => c.stop();
  }, [inView, reduce, to]);
  return <span ref={ref}>{prefix}{val.toLocaleString("en-IN")}</span>;
};

export const useSpotlight = () => {
  useEffect(() => {
    const onMove = (e) => {
      const el = e.target.closest?.(".card-dark, .card-light");
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    document.addEventListener("mousemove", onMove, { passive: true });
    return () => document.removeEventListener("mousemove", onMove);
  }, []);
};

const BAND_ITEMS = [...HERO.highlights, "Mind Over Market"];

export const MarqueeBand = ({ items = BAND_ITEMS }) => {
  const reduce = useReducedMotion();
  return (
    <div className="relative z-10 -my-6 overflow-hidden py-6" aria-hidden="true" data-testid="marquee-band">
      <div className="-rotate-[1.5deg] scale-[1.03] border-y-2 border-[#0A0A0A] bg-[#FCD800] py-4">
        <Marquee speed={45} autoFill play={!reduce}>
          {items.map((t) => (
            <span key={t} className="mx-8 inline-flex items-center gap-8 font-poster text-2xl uppercase tracking-wide text-[#0A0A0A] sm:text-3xl">
              {t}
              <Sparkle className="h-5 w-5 fill-[#0A0A0A]" strokeWidth={0} />
            </span>
          ))}
        </Marquee>
      </div>
    </div>
  );
};

const DOTS = Array.from({ length: 22 }, (_, i) => ({
  left: `${(i * 47) % 100}%`,
  top: `${(i * 31 + 7) % 100}%`,
  size: 2 + (i % 3),
  delay: `${(i % 7) * 0.9}s`,
  dur: `${7 + (i % 5) * 2}s`,
}));

export const FloatingDots = () => (
  <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
    {DOTS.map((d, i) => (
      <span
        key={i}
        className="float-dot absolute rounded-full bg-[#FCD800]"
        style={{ left: d.left, top: d.top, width: d.size, height: d.size, animationDelay: d.delay, animationDuration: d.dur }}
      />
    ))}
  </div>
);
