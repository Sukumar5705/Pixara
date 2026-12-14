import React from "react";

/**
 * Original flat illustrations for the sign-in panel: one per workflow step.
 * Drawn in SVG (no image assets), in the Pixara petrol palette with a warm amber accent.
 */

const INK = "#18181B";
const PETROL = "#155E75";
const DEEP = "#0E3F50";
const MIST = "#A5D8E3";
const SOFT = "#ECFEFF";
const AMBER = "#F4C95D";
const SKIN = "#F1C6A0";
const WHITE = "#FFFFFF";

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <svg viewBox="0 0 200 200" className="block h-full w-full" aria-hidden="true" focusable="false">
        {children}
    </svg>
);

const Sparkle: React.FC<{ x: number; y: number; s?: number; fill?: string }> = ({ x, y, s = 7, fill = MIST }) => (
    <path
        d={`M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s}Z`}
        fill={fill}
    />
);

/** A small photo: sky, sun and two hills. */
const MiniPhoto: React.FC<{ x: number; y: number; w: number; h: number; hue?: "day" | "dusk" }> = ({ x, y, w, h, hue = "day" }) => (
    <g>
        <rect x={x} y={y} width={w} height={h} fill={hue === "day" ? MIST : "#F7D9A8"} />
        <circle cx={x + w * 0.72} cy={y + h * 0.3} r={h * 0.13} fill={hue === "day" ? AMBER : WHITE} />
        <path d={`M${x} ${y + h} L${x} ${y + h * 0.68} Q${x + w * 0.3} ${y + h * 0.42} ${x + w * 0.55} ${y + h * 0.7} L${x + w * 0.75} ${y + h * 0.58} L${x + w} ${y + h * 0.72} L${x + w} ${y + h}Z`} fill={PETROL} />
        <path d={`M${x} ${y + h} L${x} ${y + h * 0.85} Q${x + w * 0.4} ${y + h * 0.7} ${x + w} ${y + h * 0.88} L${x + w} ${y + h}Z`} fill={DEEP} />
    </g>
);

/** 01 — Upload: camera, film strip and a fresh print. */
export const UploadArt: React.FC = () => (
    <Svg>
        <ellipse cx="100" cy="112" rx="82" ry="76" fill={AMBER} opacity=".35" />
        <ellipse cx="100" cy="176" rx="62" ry="6" fill={INK} opacity=".12" />
        {/* strap */}
        <path d="M52 80 Q30 40 62 32" stroke={DEEP} strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M148 80 Q170 40 138 32" stroke={DEEP} strokeWidth="5" fill="none" strokeLinecap="round" />
        {/* body */}
        <rect x="68" y="52" width="46" height="22" rx="6" fill="#27272A" />
        <rect x="40" y="66" width="120" height="82" rx="12" fill={INK} />
        <rect x="40" y="86" width="120" height="14" fill="#27272A" />
        <rect x="48" y="74" width="22" height="9" rx="3" fill={WHITE} opacity=".9" />
        <circle cx="140" cy="62" r="7" fill={AMBER} />
        {/* lens */}
        <circle cx="100" cy="110" r="34" fill="#3F3F46" />
        <circle cx="100" cy="110" r="26" fill={PETROL} />
        <circle cx="100" cy="110" r="15" fill={DEEP} />
        <circle cx="92" cy="102" r="5" fill={WHITE} opacity=".85" />
        <circle cx="108" cy="119" r="2.5" fill={MIST} />
        {/* film strip */}
        <g transform="rotate(-16 56 160)">
            <rect x="14" y="146" width="84" height="28" rx="2" fill={DEEP} />
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                <g key={i}>
                    <rect x={20 + i * 10} y="149" width="5" height="4" fill={WHITE} opacity=".9" />
                    <rect x={20 + i * 10} y="167" width="5" height="4" fill={WHITE} opacity=".9" />
                </g>
            ))}
            {[0, 1, 2].map((i) => (
                <rect key={i} x={19 + i * 26} y="156" width="22" height="10" fill={i === 1 ? AMBER : MIST} />
            ))}
        </g>
        {/* print */}
        <g transform="rotate(9 150 150)">
            <rect x="120" y="120" width="56" height="62" rx="2" fill={WHITE} />
            <MiniPhoto x={125} y={125} w={46} h={40} hue="dusk" />
        </g>
        <Sparkle x={26} y={56} />
        <Sparkle x={176} y={96} s={9} fill={AMBER} />
        <Sparkle x={168} y={34} s={5} />
    </Svg>
);

/** 02 — Curate: photographer working under softbox lights. */
export const CurateArt: React.FC = () => (
    <Svg>
        <ellipse cx="100" cy="112" rx="82" ry="76" fill={MIST} opacity=".4" />
        <rect x="38" y="30" width="124" height="138" rx="3" fill={WHITE} />
        <ellipse cx="100" cy="170" rx="70" ry="6" fill={INK} opacity=".14" />
        {/* softbox left */}
        <g>
            <path d="M26 150 L44 112 L62 150" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
            <rect x="20" y="66" width="38" height="46" rx="3" fill={INK} transform="rotate(-8 39 89)" />
            <rect x="24" y="70" width="30" height="38" rx="2" fill={SOFT} transform="rotate(-8 39 89)" />
        </g>
        {/* softbox right */}
        <g>
            <path d="M138 150 L156 112 L174 150" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
            <rect x="142" y="66" width="38" height="46" rx="3" fill={INK} transform="rotate(8 161 89)" />
            <rect x="146" y="70" width="30" height="38" rx="2" fill={SOFT} transform="rotate(8 161 89)" />
        </g>
        {/* person */}
        <rect x="88" y="124" width="10" height="38" rx="3" fill={MIST} />
        <rect x="102" y="124" width="10" height="38" rx="3" fill={MIST} />
        <rect x="85" y="158" width="15" height="7" rx="3" fill={INK} />
        <rect x="100" y="158" width="15" height="7" rx="3" fill={INK} />
        <rect x="84" y="82" width="32" height="48" rx="9" fill={PETROL} />
        <path d="M86 90 L70 100 L84 104" fill={PETROL} />
        <circle cx="100" cy="68" r="12" fill={SKIN} />
        <path d="M88 66 Q90 52 102 54 Q114 54 112 66 Q104 58 88 66Z" fill={INK} />
        {/* camera held up */}
        <rect x="88" y="62" width="26" height="15" rx="3" fill={INK} />
        <circle cx="101" cy="70" r="5" fill={PETROL} />
        <circle cx="99.5" cy="68.5" r="1.5" fill={WHITE} />
        <path d="M114 96 L110 82" stroke={SKIN} strokeWidth="6" strokeLinecap="round" />
        <path d="M86 96 L90 80" stroke={SKIN} strokeWidth="6" strokeLinecap="round" />
        <Sparkle x={140} y={44} s={10} fill={AMBER} />
        <Sparkle x={60} y={40} s={6} />
        <Sparkle x={176} y={70} s={5} fill={AMBER} />
    </Svg>
);

/** 03 — Select: a stack of prints, the keeper checked. */
export const SelectArt: React.FC = () => (
    <Svg>
        <ellipse cx="100" cy="112" rx="82" ry="76" fill={AMBER} opacity=".3" />
        <ellipse cx="100" cy="178" rx="64" ry="6" fill={INK} opacity=".12" />
        <g transform="rotate(-12 70 110)">
            <rect x="28" y="52" width="82" height="96" rx="3" fill={WHITE} />
            <MiniPhoto x={34} y={58} w={70} h={64} hue="dusk" />
        </g>
        <g transform="rotate(10 140 110)">
            <rect x="92" y="54" width="82" height="96" rx="3" fill={WHITE} />
            <MiniPhoto x={98} y={60} w={70} h={64} />
            <rect x="98" y="130" width="40" height="5" rx="2" fill={MIST} />
            <rect x="98" y="139" width="24" height="4" rx="2" fill={SOFT} />
        </g>
        <g>
            <rect x="62" y="74" width="82" height="96" rx="3" fill={WHITE} stroke={PETROL} strokeWidth="3" />
            <MiniPhoto x={68} y={80} w={70} h={64} />
            <rect x="68" y="152" width="40" height="5" rx="2" fill={PETROL} />
            <rect x="68" y="161" width="24" height="4" rx="2" fill={MIST} />
            <circle cx="138" cy="80" r="14" fill={PETROL} />
            <path d="M131 80 L136 85 L145 75" stroke={WHITE} strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <Sparkle x={30} y={40} s={9} fill={AMBER} />
        <Sparkle x={174} y={36} s={6} />
        <Sparkle x={176} y={176} s={7} fill={AMBER} />
    </Svg>
);

export const PublishArt: React.FC = () => (
    <Svg>
        <ellipse cx="100" cy="112" rx="82" ry="76" fill={MIST} opacity=".4" />
        <ellipse cx="100" cy="176" rx="66" ry="6" fill={INK} opacity=".12" />
        <rect x="22" y="38" width="144" height="108" rx="6" fill={WHITE} stroke={INK} strokeWidth="2.5" />
        <rect x="22" y="38" width="144" height="18" rx="6" fill={INK} />
        <circle cx="34" cy="47" r="3" fill={AMBER} />
        <circle cx="44" cy="47" r="3" fill={MIST} />
        <circle cx="54" cy="47" r="3" fill={WHITE} opacity=".6" />
        <rect x="70" y="42" width="84" height="10" rx="5" fill="#3F3F46" />
        {[0, 1, 2].map((c) =>
            [0, 1].map((r) => (
                <g key={`${c}-${r}`}>
                    <rect x={30 + c * 44} y={64 + r * 38} width="38" height="32" fill={SOFT} />
                    <MiniPhoto x={30 + c * 44} y={64 + r * 38} w={38} h={32} hue={(c + r) % 2 ? "dusk" : "day"} />
                </g>
            ))
        )}
        <g>
            <rect x="84" y="112" width="96" height="58" rx="6" fill={WHITE} stroke={PETROL} strokeWidth="3" />
            <rect x="84" y="112" width="96" height="58" rx="6" fill={WHITE} />
            <rect x="84" y="112" width="96" height="58" rx="6" fill="none" stroke={PETROL} strokeWidth="3" />
            {[0, 1, 2, 3, 4, 5].map((i) => (
                <g key={i}>
                    <rect x={92 + i * 14} y="124" width="11" height="15" rx="2" fill={SOFT} stroke={MIST} strokeWidth="1.5" />
                    {i < 4 && <circle cx={97.5 + i * 14} cy="131.5" r="2.4" fill={PETROL} />}
                </g>
            ))}
            <rect x="92" y="146" width="80" height="14" rx="3" fill={PETROL} />
            <rect x="116" y="151" width="32" height="4" rx="2" fill={WHITE} opacity=".9" />
        </g>
        <g>
            <path d="M24 130 V120 a11 11 0 0 1 22 0 V130" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />
            <rect x="18" y="128" width="34" height="28" rx="5" fill={AMBER} stroke={INK} strokeWidth="2.5" />
            <circle cx="35" cy="140" r="3.5" fill={INK} />
            <rect x="33.5" y="141" width="3" height="8" rx="1.5" fill={INK} />
        </g>
        <Sparkle x={176} y={30} s={9} fill={AMBER} />
        <Sparkle x={14} y={28} s={5} />
    </Svg>
);