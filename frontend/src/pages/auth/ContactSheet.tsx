import React from "react";

/**
 * A contact sheet: six toned frames, one circled in grease pencil.
 * The circle is the product in one image — you pick the keepers.
 * Frames are drawn in SVG so the sheet ships with no image assets.
 */

const W = 300;
const H = 200;

const Grain: React.FC<{ id: string }> = ({ id }) => (
  <>
    <filter id={id} x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" />
      <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .55 0" />
    </filter>
    <rect width={W} height={H} filter={`url(#${id})`} opacity="0.22" style={{ mixBlendMode: "multiply" }} />
  </>
);

const Frame: React.FC<{ n: number; children: React.ReactNode }> = ({ n, children }) => (
  <svg viewBox={`0 0 ${W} ${H}`} className="block h-full w-full" role="img" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
    {children}
    <Grain id={`grain-${n}`} />
  </svg>
);

const windows: Array<[number, number]> = [];
for (let i = 0; i < 46; i++) {
  windows.push([14 + ((i * 37) % 270), 110 + ((i * 53) % 70)]);
}

const scenes: React.ReactNode[] = [
  // 1 — horizon
  <Frame key={1} n={1}>
    <defs>
      <linearGradient id="s1a" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#9d9096" /><stop offset="1" stopColor="#efe2d6" />
      </linearGradient>
      <linearGradient id="s1b" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#5b4d55" /><stop offset="1" stopColor="#1d171e" />
      </linearGradient>
      <radialGradient id="s1g"><stop offset="0" stopColor="#fff6e6" stopOpacity="0.95" /><stop offset="1" stopColor="#fff6e6" stopOpacity="0" /></radialGradient>
    </defs>
    <rect width={W} height="112" fill="url(#s1a)" />
    <circle cx="190" cy="104" r="46" fill="url(#s1g)" />
    <circle cx="190" cy="104" r="12" fill="#fff8ec" />
    <rect y="112" width={W} height="88" fill="url(#s1b)" />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
      <rect key={i} x={190 - 30 + i * 3 - (i % 2) * 10} y={118 + i * 9} width={60 - i * 5} height="1.6" fill="#f3dfc6" opacity={0.75 - i * 0.09} />
    ))}
  </Frame>,
  // 2 — arch
  <Frame key={2} n={2}>
    <rect width={W} height={H} fill="#2c2429" />
    <rect x="70" y="30" width="160" height="170" fill="#3b3138" />
    <path d="M92 200V92a58 58 0 0 1 116 0v108z" fill="#e9dfd3" />
    <path d="M108 200V96a42 42 0 0 1 84 0v104z" fill="#c9b9a8" />
    <path d="M150 128c-7 0-12 6-12 13 0 5 3 9 7 11l-9 48h28l-9-48c4-2 7-6 7-11 0-7-5-13-12-13z" fill="#1d171e" />
    <rect y="188" width={W} height="12" fill="#1d171e" />
  </Frame>,
  // 3 — ridges
  <Frame key={3} n={3}>
    <defs>
      <linearGradient id="s3a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b9aeb1" /><stop offset="1" stopColor="#ebdfd3" /></linearGradient>
    </defs>
    <rect width={W} height={H} fill="url(#s3a)" />
    <path d="M0 120l45-34 30 22 48-48 52 52 38-30 87 56v62H0z" fill="#a89aa0" />
    <path d="M0 140l60-40 40 30 56-52 64 64 80-40v98H0z" fill="#75666f" />
    <path d="M0 168l80-38 60 28 70-34 90 34v42H0z" fill="#443a42" />
    <path d="M0 190l100-22 90 14 110-16v34H0z" fill="#1d171e" />
  </Frame>,
  // 4 — skyline (the keeper)
  <Frame key={4} n={4}>
    <defs>
      <linearGradient id="s4a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a2230" /><stop offset=".7" stopColor="#8a5f62" /><stop offset="1" stopColor="#e2b48f" /></linearGradient>
    </defs>
    <rect width={W} height={H} fill="url(#s4a)" />
    {[
      [0, 120, 34], [30, 96, 28], [56, 134, 30], [84, 84, 36], [118, 112, 26], [142, 70, 32], [172, 124, 34], [204, 98, 30], [232, 128, 30], [258, 88, 42],
    ].map(([x, y, w], i) => (
      <rect key={i} x={x} y={y} width={w} height={H - y} fill="#17121a" />
    ))}
    {windows.map(([x, y], i) => (i % 3 === 0 ? <rect key={i} x={x} y={y} width="2.5" height="3.5" fill="#f4dba9" opacity=".85" /> : null))}
  </Frame>,
  // 5 — tree
  <Frame key={5} n={5}>
    <defs>
      <linearGradient id="s5a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d7cbc4" /><stop offset="1" stopColor="#f2e9df" /></linearGradient>
    </defs>
    <rect width={W} height={H} fill="url(#s5a)" />
    <circle cx="228" cy="76" r="28" fill="#fffaf0" opacity=".9" />
    <path d="M0 160c60-26 120-26 180-8s90 8 120-4v52H0z" fill="#8f8087" />
    <path d="M0 182c80-16 160-12 300 0v18H0z" fill="#2b2229" />
    <rect x="86" y="92" width="6" height="90" fill="#1d171e" />
    <g fill="#1d171e">
      <circle cx="89" cy="82" r="30" /><circle cx="68" cy="98" r="20" /><circle cx="112" cy="98" r="22" /><circle cx="90" cy="60" r="16" />
    </g>
  </Frame>,
  // 6 — bokeh
  <Frame key={6} n={6}>
    <rect width={W} height={H} fill="#1b151c" />
    <g style={{ filter: "blur(2.2px)" }}>
      {[
        [60, 70, 34, "#e7c9a0", 0.55], [130, 120, 44, "#f3e6d4", 0.4], [200, 60, 28, "#d8526a", 0.7], [236, 132, 38, "#e7c9a0", 0.45],
        [30, 150, 24, "#f3e6d4", 0.5], [170, 168, 22, "#d8526a", 0.4], [104, 36, 20, "#f3e6d4", 0.35], [270, 40, 18, "#e7c9a0", 0.5],
      ].map(([cx, cy, r, f, o], i) => (
        <circle key={i} cx={cx as number} cy={cy as number} r={r as number} fill={f as string} opacity={o as number} />
      ))}
    </g>
  </Frame>,
];

const KEEPER = 3;

/** Photo index: six frames in grayscale, one marked as selected. */
const ContactSheet: React.FC = () => (
  <div className="w-full max-w-[640px]" aria-hidden="true">
    <div className="grid grid-cols-3 gap-3">
      {scenes.map((scene, i) => {
        const selected = i === KEEPER;
        return (
          <figure key={i} className="m-0">
            <div
              className={`relative aspect-[3/2] overflow-hidden bg-gridcell ${
                selected ? "outline outline-2 outline-offset-2 outline-primary" : "border border-line"
              }`}
            >
              <div className="h-full w-full grayscale">{scene}</div>
              <span className="absolute left-1.5 top-1.5 bg-ink px-1.5 py-0.5 font-mono text-[10px] text-white">
                FRM_{String(i + 1).padStart(2, "0")}
              </span>
              {selected && (
                <span className="absolute right-1.5 top-1.5 border border-primary/30 bg-primary-soft px-1.5 py-0.5 font-mono text-[10px] text-primary">
                  SELECTED
                </span>
              )}
            </div>
          </figure>
        );
      })}
    </div>
  </div>
);

export default ContactSheet;
