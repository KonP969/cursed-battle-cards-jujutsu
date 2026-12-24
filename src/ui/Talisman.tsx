import { useId, useState } from "react";
import type { FighterDef } from "../game/types";

const GRADE_GLYPH: Record<string, string> = {
  Specjalny: "特", "Stopień 1": "一", "Stopień 2": "二", "Stopień 3": "三", "Poza skalą": "外",
};

/** Deterministic tiny jitter so each talisman's torn edge is unique but stable. */
function edge(seed: string, side: "l" | "r"): string {
  let h = 0;
  for (const ch of seed + side) h = (h * 31 + ch.charCodeAt(0)) | 0;
  const pts: string[] = [];
  for (let i = 0; i <= 10; i++) {
    h = (h * 1103515245 + 12345) | 0;
    const j = ((h >>> 16) % 100) / 100; // 0..1
    const x = side === "l" ? 2 + j * 2.2 : 118 - j * 2.2;
    pts.push(`${x.toFixed(1)},${(i * 20).toFixed(0)}`);
  }
  return pts.join(" L ");
}

interface Props {
  fighter: FighterDef;
  locked?: boolean;
  /** 0..1, intensifies the energy aura (e.g. cursed energy). */
  charge?: number;
  className?: string;
  title?: string;
}

export default function Talisman({ fighter, locked = false, charge = 0.3, className = "", title }: Props) {
  const uid = useId().replace(/:/g, "");
  const { kit } = fighter;
  const color = locked ? "#4a4452" : kit.color;
  const left = edge(fighter.id, "l");
  const right = edge(fighter.id, "r").split(" L ").reverse().join(" L ");
  const paperPath = `M ${left} L ${right} Z`;
  const glow = 0.25 + Math.max(0, Math.min(1, charge)) * 0.75;
  const [failed, setFailed] = useState(false);
  const showPortrait = !failed && !!fighter.portrait;

  return (
    <svg viewBox="0 0 120 200" className={className} role="img" aria-label={title ?? (locked ? "Zapieczętowana postać" : fighter.name)}>
      <defs>
        <filter id={`fiber-${uid}`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035 0.6" numOctaves="2" seed={Number(fighter.id)} result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.27  0 0 0 0 0.16  0 0 0 0.22 0" result="tint" />
          <feComposite in="tint" in2="SourceGraphic" operator="in" result="f" />
          <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="f" /></feMerge>
        </filter>
        <filter id={`bleed-${uid}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed={3} result="t" />
          <feDisplacementMap in="SourceGraphic" in2="t" scale="2.2" />
        </filter>
        <radialGradient id={`aura-${uid}`} cx="50%" cy="55%" r="60%">
          <stop offset="0%" stopColor={color} stopOpacity={0.55 * glow} />
          <stop offset="70%" stopColor={color} stopOpacity={0.12 * glow} />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`shade-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="55%" stopColor={color} stopOpacity="0" />
          <stop offset="100%" stopColor={color} stopOpacity={0.35 + 0.35 * glow} />
        </linearGradient>
        <linearGradient id={`paper-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={locked ? "#2a2431" : "#efe5cc"} />
          <stop offset="100%" stopColor={locked ? "#1c1822" : "#d8c9a6"} />
        </linearGradient>
      </defs>

      <path d={paperPath} fill={`url(#paper-${uid})`} filter={`url(#fiber-${uid})`} />
      <rect x="4" y="60" width="112" height="110" fill={`url(#aura-${uid})`} />

      {/* top ribbon in clan colour */}
      <rect x="3" y="0" width="114" height="16" fill={color} />
      <rect x="3" y="18" width="114" height="1.4" fill={color} opacity="0.8" />
      <rect x="3" y="182" width="114" height="1.4" fill={color} opacity="0.8" />
      <rect x="3" y="185" width="114" height="15" fill={color} />

      {showPortrait ? (
        <>
          {/* portrait window, framed like a mounted print on the talisman */}
          <clipPath id={`win-${uid}`}><rect x="9" y="23" width="102" height="146" rx="1.5" /></clipPath>
          <rect x="7.5" y="21.5" width="105" height="149" fill="#17110c" />
          <image
            href={fighter.portrait}
            x="9" y="23" width="102" height="146"
            preserveAspectRatio="xMidYMin slice"
            clipPath={`url(#win-${uid})`}
            onError={() => setFailed(true)}
            style={locked ? { filter: "grayscale(1) brightness(.55)" } : undefined}
          />
          <rect x="9" y="23" width="102" height="146" fill={`url(#shade-${uid})`} clipPath={`url(#win-${uid})`} />
          {locked && (
            <g transform="translate(60 96) rotate(-12)">
              <rect x="-24" y="-24" width="48" height="48" rx="3" fill="#efe5cc" fillOpacity=".9" stroke="#b8281f" strokeWidth="3" filter={`url(#bleed-${uid})`} />
              <text y="15" textAnchor="middle" fontFamily='"Yuji Syuku", serif' fontSize="40" fill="#b8281f">封</text>
            </g>
          )}
          {/* grade seal, top-left */}
          <g transform="translate(22 36)">
            <rect x="-10" y="-10" width="20" height="20" rx="2" fill="#efe5cc" stroke="#b8281f" strokeWidth="1.8" filter={`url(#bleed-${uid})`} />
            <text y="5.5" textAnchor="middle" fontFamily='"Yuji Syuku", serif' fontSize="14" fill="#b8281f">{GRADE_GLYPH[fighter.grade] ?? "呪"}</text>
          </g>
          {/* clan kanji stamp, bottom-right */}
          <g transform="translate(97 154)">
            <rect x="-13" y="-13" width="26" height="26" rx="2" fill="#efe5cc" />
            <text y="8" textAnchor="middle" fontFamily='"Yuji Syuku", serif' fontSize="21" fill="#17110c">{kit.kanji}</text>
          </g>
          <text x="60" y="179" textAnchor="middle" fontFamily='"Yuji Syuku", serif' fontSize="7" fill="#3a2d22" opacity="0.75" letterSpacing="2">急急如律令</text>
        </>
      ) : (
        <>
          <g transform="translate(60 37)">
            <rect x="-13" y="-13" width="26" height="26" rx="3" fill="none" stroke={locked ? "#6b6474" : "#b8281f"} strokeWidth="2.2" filter={`url(#bleed-${uid})`} />
            <text y="7.5" textAnchor="middle" fontFamily='"Yuji Syuku", serif' fontSize="19" fill={locked ? "#6b6474" : "#b8281f"}>
              {locked ? "封" : GRADE_GLYPH[fighter.grade] ?? "呪"}
            </text>
          </g>
          <g stroke={locked ? "#3d3644" : "#2a2018"} strokeWidth="0.8" opacity="0.55">
            <line x1="14" y1="58" x2="14" y2="172" />
            <line x1="106" y1="58" x2="106" y2="172" />
          </g>
          <text x="14" y="176" fontFamily='"Yuji Syuku", serif' fontSize="7.5" fill={locked ? "#544c5c" : "#3a2d22"} writingMode="vertical-rl" textAnchor="end" opacity="0.8">
            急急如律令
          </text>
          <text x="60" y="134" textAnchor="middle" fontFamily='"Yuji Syuku", serif' fontSize="70" fill={locked ? "#4a4452" : "#17110c"} filter={`url(#bleed-${uid})`}>
            {locked ? "封" : kit.kanji}
          </text>
        </>
      )}

      {locked && !showPortrait && (
        <g stroke="#6b6474" strokeWidth="2" opacity="0.7">
          <path d="M8 70 L112 160" />
          <path d="M112 70 L8 160" />
        </g>
      )}
    </svg>
  );
}
