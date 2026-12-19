import { motion, useReducedMotion } from "framer-motion";

const W = 640;
const H = 420;
const MID = 250;

const buildPath = () => {
  const pts = [];
  const n = 64;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = 20 + t * (W - 40);
    const calm = Math.min(1, Math.max(0, (t - 0.2) / 0.55));
    const amp = (1 - calm) ** 1.6 * 130;
    const noise = Math.sin(i * 2.7) * 0.6 + Math.sin(i * 5.3 + 1) * 0.4 + (i % 2 ? 0.55 : -0.55);
    const drift = (1 - calm) * Math.sin(i * 0.9) * 30;
    pts.push([x, MID - 40 * calm + noise * amp + drift]);
  }
  return pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
};

const PATH = buildPath();

const Candles = () => (
  <g opacity="0.22">
    {Array.from({ length: 14 }).map((_, i) => {
      const x = 30 + i * 18;
      const h = 30 + ((i * 37) % 70);
      const y = 150 + ((i * 53) % 110);
      return (
        <g key={i}>
          <line x1={x} x2={x} y1={y - 18} y2={y + h + 18} stroke="#A87F66" strokeWidth="1" />
          <rect x={x - 4} y={y} width="8" height={h} fill="none" stroke="#A87F66" strokeWidth="1" />
        </g>
      );
    })}
  </g>
);

export const HeroVisual = () => {
  const reduce = useReducedMotion();
  return (
    <div className="relative lg:scale-110 xl:scale-125" data-testid="hero-visual">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="A chaotic, jagged price line that gradually smooths into a calm, steady line">
        <defs>
          <linearGradient id="lineGrad" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="#A87F66" />
            <stop offset="35%" stopColor="#d9c4a8" />
            <stop offset="65%" stopColor="#FCD800" />
            <stop offset="100%" stopColor="#FCD800" />
          </linearGradient>
          <radialGradient id="glow" cx="0.85" cy="0.5" r="0.4">
            <stop offset="0%" stopColor="#FCD800" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#FCD800" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#glow)" />
        <Candles />
        {[90, 170, 250, 330].map((y) => (
          <line key={y} x1="0" x2={W} y1={y} y2={y} stroke="#fff" strokeOpacity="0.05" strokeDasharray="3 6" />
        ))}
        <motion.path
          d={PATH}
          fill="none"
          stroke="url(#lineGrad)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2.6, ease: [0.65, 0, 0.35, 1], delay: 0.3 }}
        />
        <motion.circle
          cx={W - 20}
          cy={MID - 40}
          r="7"
          fill="#FCD800"
          initial={reduce ? false : { opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 2.8, duration: 0.5 }}
        />
        {!reduce && (
          <circle cx={W - 20} cy={MID - 40} r="7" fill="none" stroke="#FCD800" className="pulse-ring" />
        )}
        {!reduce && (
          <circle r="4" fill="#FFFFFF" opacity="0">
            <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.85;1" dur="5s" begin="3s" repeatCount="indefinite" />
            <animateMotion dur="5s" begin="3s" repeatCount="indefinite" path={PATH} />
          </circle>
        )}
        {!reduce && (
          <path d={PATH} fill="none" stroke="#FCD800" strokeOpacity="0.5" strokeWidth="6" strokeLinecap="round" className="trace-glow" pathLength="1" />
        )}
        <text x="24" y="40" fill="#A87F66" fontSize="12" fontFamily="Manrope" fontWeight="700" letterSpacing="3">NOISE</text>
        <text x={W - 24} y="40" fill="#FCD800" fontSize="12" fontFamily="Manrope" fontWeight="700" letterSpacing="3" textAnchor="end">CLARITY</text>
      </svg>
    </div>
  );
};
