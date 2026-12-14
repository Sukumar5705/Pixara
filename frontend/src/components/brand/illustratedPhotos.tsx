import React from "react";

/**
 * Six flat, colourful "photographs" used inside the homepage workflow previews.
 * Original SVG drawings in the Pixara palette, so nothing ships as an image asset.
 */

const W = 300;
const H = 200;

const Frame: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-full w-full" role="img" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
        {children}
    </svg>
);

const Cloud: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="#fff" opacity=".92">
        <ellipse cx="0" cy="0" rx="22" ry="9" />
        <ellipse cx="-12" cy="-6" rx="12" ry="9" />
        <ellipse cx="8" cy="-8" rx="14" ry="10" />
    </g>
);

const scenes: React.ReactNode[] = [
    // 0 — sunset mountains
    <Frame key={0}>
        <rect width={W} height={H} fill="#F8D9B0" />
        <circle cx="205" cy="82" r="30" fill="#F4C95D" />
        <Cloud x={70} y={46} />
        <path d="M0 150 L70 70 L120 125 L170 60 L240 140 L300 100 L300 200 L0 200Z" fill="#155E75" />
        <path d="M0 175 Q80 140 160 168 T300 160 L300 200 L0 200Z" fill="#0E3F50" />
        <path d="M110 125 L120 112 L130 125Z M160 72 L170 60 L180 72Z" fill="#ECFEFF" />
    </Frame>,
    // 1 — city at dusk
    <Frame key={1}>
        <rect width={W} height={H} fill="#1B5568" />
        <circle cx="238" cy="48" r="16" fill="#FBF3DC" />
        {[[20, 70, 34], [56, 40, 40], [100, 84, 30], [134, 54, 44], [182, 78, 34], [220, 62, 40], [262, 90, 30]].map(([x, y, w], i) => (
            <g key={i}>
                <rect x={x} y={y} width={w} height={H - y} fill={i % 2 ? "#0E3F50" : "#0A2F3D"} />
                {[0, 1, 2, 3, 4].map((r) => (
                    <rect key={r} x={x + 6} y={y + 10 + r * 20} width="5" height="7" fill={(r + i) % 3 ? "#F4C95D" : "#A5D8E3"} opacity=".9" />
                ))}
            </g>
        ))}
    </Frame>,
    // 2 — meadow and tree
    <Frame key={2}>
        <rect width={W} height={H} fill="#A5D8E3" />
        <Cloud x={70} y={44} s={1.2} />
        <Cloud x={230} y={64} />
        <path d="M0 140 Q90 100 170 135 T300 120 L300 200 L0 200Z" fill="#7CC4A8" />
        <path d="M0 170 Q100 140 200 165 T300 158 L300 200 L0 200Z" fill="#3E9C80" />
        <rect x="146" y="92" width="9" height="60" fill="#8A5A3B" />
        <circle cx="150" cy="84" r="30" fill="#2F8F72" />
        <circle cx="132" cy="96" r="18" fill="#2F8F72" />
        <circle cx="170" cy="94" r="20" fill="#2F8F72" />
        <circle cx="158" cy="76" r="5" fill="#F4C95D" />
        <circle cx="140" cy="90" r="4" fill="#F4C95D" />
    </Frame>,
    // 3 — sea and sailboat
    <Frame key={3}>
        <rect width={W} height={110} fill="#CDEFF6" />
        <circle cx="70" cy="50" r="22" fill="#F4C95D" />
        <Cloud x={200} y={40} s={1.1} />
        <rect y="110" width={W} height="90" fill="#4FA3B8" />
        <path d="M0 140 Q30 132 60 140 T120 140 T180 140 T240 140 T300 140" stroke="#CDEFF6" strokeWidth="3" fill="none" opacity=".7" />
        <path d="M0 165 Q30 157 60 165 T120 165 T180 165 T240 165 T300 165" stroke="#CDEFF6" strokeWidth="3" fill="none" opacity=".5" />
        <path d="M150 112 L150 62 L192 108Z" fill="#fff" />
        <path d="M146 112 L146 74 L118 108Z" fill="#F4C95D" />
        <path d="M122 114 H196 L186 128 H134Z" fill="#155E75" />
    </Frame>,
    // 4 — balloons
    <Frame key={4}>
        <rect width={W} height={H} fill="#ECFEFF" />
        <Cloud x={60} y={150} s={1.3} />
        <Cloud x={240} y={168} s={1.1} />
        {[[80, 80, "#F4C95D"], [150, 60, "#155E75"], [220, 88, "#EF8A6B"], [118, 120, "#A5D8E3"], [190, 130, "#F4C95D"]].map(([cx, cy, f], i) => (
            <g key={i}>
                <path d={`M${cx} ${(cy as number) + 28} L${(cx as number) - 3} ${(cy as number) + 36} H${(cx as number) + 3}Z`} fill={f as string} />
                <ellipse cx={cx as number} cy={cy as number} rx="22" ry="27" fill={f as string} />
                <ellipse cx={(cx as number) - 7} cy={(cy as number) - 9} rx="5" ry="8" fill="#fff" opacity=".35" />
                <path d={`M${cx} ${(cy as number) + 36} Q${(cx as number) + 6} ${(cy as number) + 60} ${cx} ${(cy as number) + 80}`} stroke="#27272A" strokeWidth="1" fill="none" opacity=".5" />
            </g>
        ))}
    </Frame>,
    // 5 — flowers
    <Frame key={5}>
        <rect width={W} height={H} fill="#FBF3DC" />
        {[[70, 95, "#F4C95D"], [150, 70, "#EF8A6B"], [230, 100, "#A5D8E3"]].map(([cx, cy, f], i) => (
            <g key={i}>
                <path d={`M${cx} ${cy} Q${(cx as number) + 6} ${(cy as number) + 50} ${cx} ${H}`} stroke="#3E9C80" strokeWidth="5" fill="none" />
                <path d={`M${cx} ${(cy as number) + 60} q-24 -6 -26 -26 q20 2 26 26Z`} fill="#3E9C80" />
                {[0, 1, 2, 3, 4, 5].map((k) => (
                    <ellipse key={k} cx={cx as number} cy={(cy as number) - 20} rx="9" ry="16" fill={f as string} transform={`rotate(${k * 60} ${cx} ${cy})`} />
                ))}
                <circle cx={cx as number} cy={cy as number} r="9" fill="#155E75" />
            </g>
        ))}
    </Frame>,
];

const COUNT = scenes.length;

/** Renders photograph `index` (0-based, wraps) filling its parent. */
export const IllustratedPhoto: React.FC<{ index: number }> = ({ index }) => (
    <>{scenes[((index % COUNT) + COUNT) % COUNT]}</>
);