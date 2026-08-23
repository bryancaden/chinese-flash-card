import React from "react";

export type LegoRankType = "recruit" | "soldier" | "commander" | "regiment" | "corps" | "emperor";

interface LegoMinifigureProps {
  type: LegoRankType;
  className?: string;
  width?: number;
  height?: number;
}

export const LegoMinifigure: React.FC<LegoMinifigureProps> = ({
  type,
  className = "",
  width = 160,
  height = 200,
}) => {
  // Common theme colors
  const skinColor = "#FFD54F"; // Vibrant yellow
  const outlineColor = "#2c3e50"; // Dark blue-gray for borders

  return (
    <svg
      id={`lego-minifig-${type}`}
      viewBox="0 0 200 240"
      width={width}
      height={height}
      className={`select-none ${className}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Dynamic Background Circle Accent */}
      {type === "recruit" && (
        <circle cx="100" cy="120" r="90" fill="#f0f9ff" stroke="#e0f2fe" strokeWidth="2" strokeDasharray="4 4" />
      )}
      {type === "soldier" && (
        <circle cx="100" cy="120" r="90" fill="#f0fdf4" stroke="#dcfce7" strokeWidth="2" strokeDasharray="4 4" />
      )}
      {type === "commander" && (
        <circle cx="100" cy="120" r="90" fill="#eff6ff" stroke="#dbeafe" strokeWidth="2" strokeDasharray="6 3" />
      )}
      {type === "regiment" && (
        <circle cx="100" cy="120" r="90" fill="#faf5ff" stroke="#f3e8ff" strokeWidth="2" strokeDasharray="6 3" />
      )}
      {type === "corps" && (
        <circle cx="100" cy="120" r="90" fill="#f5f3ff" stroke="#ddd6fe" strokeWidth="3" />
      )}
      {type === "emperor" && (
        <g>
          <circle cx="100" cy="120" r="90" fill="#fffbef" stroke="#fef08a" strokeWidth="3" />
          <circle cx="100" cy="120" r="82" fill="none" stroke="#fef08a" strokeWidth="1" strokeDasharray="6 6" className="animate-[spin_40s_linear_infinite]" />
          {/* Imperial golden rays */}
          <path d="M100 10 L100 25 M100 215 L100 230 M10 120 L25 120 M215 120 L230 120" stroke="#fde047" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}

      {/* 2. LEGS & HIPS */}
      <g id="legs-group">
        {/* Hips block */}
        <path
          d="M60 185 H140 V202 H60 Z"
          fill={
            type === "emperor" ? "#880e4f" :
            type === "corps" ? "#1e1b4b" :
            type === "regiment" ? "#334155" :
            type === "commander" ? "#1e3a8a" :
            type === "soldier" ? "#14532d" : "#7c2d12"
          }
          stroke={outlineColor}
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
        {/* Hip belt line divider */}
        <line x1="100" y1="185" x2="100" y2="202" stroke={outlineColor} strokeWidth="3" />

        {/* Left Leg */}
        <path
          d="M60 202 H97 V236 H60 Z"
          fill={
            type === "emperor" ? "#e11d48" :
            type === "corps" ? "#312e81" :
            type === "regiment" ? "#475569" :
            type === "commander" ? "#2563eb" :
            type === "soldier" ? "#166534" : "#9a3412"
          }
          stroke={outlineColor}
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
        {/* Left leg boot trim */}
        <path
          d="M60 224 H97 V236 H60 Z"
          fill={type === "emperor" ? "#fbbf24" : "#1e293b"}
          stroke={outlineColor}
          strokeWidth="3.5"
          strokeLinejoin="round"
        />

        {/* Right Leg */}
        <path
          d="M103 202 H140 V236 H103 Z"
          fill={
            type === "emperor" ? "#e11d48" :
            type === "corps" ? "#312e81" :
            type === "regiment" ? "#475569" :
            type === "commander" ? "#2563eb" :
            type === "soldier" ? "#166534" : "#9a3412"
          }
          stroke={outlineColor}
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
        {/* Right leg boot trim */}
        <path
          d="M103 224 H140 V236 H103 Z"
          fill={type === "emperor" ? "#fbbf24" : "#1e293b"}
          stroke={outlineColor}
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
      </g>

      {/* 3. ARMS & HANDS */}
      <g id="arms-group">
        {/* Left Arm */}
        <path
          d="M58 116 Q40 125 42 152 Q43 162 48 165"
          fill="none"
          stroke={
            type === "emperor" ? "#e11d48" :
            type === "corps" ? "#4c1d95" :
            type === "regiment" ? "#64748b" :
            type === "commander" ? "#3b82f6" :
            type === "soldier" ? "#22c55e" : "#ea580c"
          }
          strokeWidth="15"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M58 116 Q40 125 42 152 Q43 162 48 165"
          fill="none"
          stroke={outlineColor}
          strokeWidth="22"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="-z-10 bg-blend-difference"
          style={{ opacity: 0.15 }}
        />

        {/* Right Arm */}
        <path
          d="M142 116 Q160 125 158 152 Q157 162 152 165"
          fill="none"
          stroke={
            type === "emperor" ? "#e11d48" :
            type === "corps" ? "#4c1d95" :
            type === "regiment" ? "#64748b" :
            type === "commander" ? "#3b82f6" :
            type === "soldier" ? "#22c55e" : "#ea580c"
          }
          strokeWidth="15"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Left Hand (Lego Claw) */}
        <path
          d="M48 165 Q45 174 42 181"
          fill="none"
          stroke={skinColor}
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M 34 186 C 30 180, 31 172, 38 170 C 44 168, 50 174, 49 181"
          fill="none"
          stroke={outlineColor}
          strokeWidth="4"
          strokeLinecap="round"
        />

        {/* Right Hand (Lego Claw) */}
        <path
          d="M152 165 Q155 174 158 181"
          fill="none"
          stroke={skinColor}
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M 166 186 C 170 180, 169 172, 162 170 C 156 168, 150 174, 151 181"
          fill="none"
          stroke={outlineColor}
          strokeWidth="4"
          strokeLinecap="round"
        />
      </g>

      {/* 4. TORSO (MAIN BODY BRICK) */}
      <g id="torso-group">
        <path
          d="M 64 110 L 136 110 L 144 185 L 56 185 Z"
          fill={
            type === "emperor" ? "#f59e0b" :
            type === "corps" ? "#5b21b6" :
            type === "regiment" ? "#1e293b" :
            type === "commander" ? "#1d4ed8" :
            type === "soldier" ? "#15803d" : "#c2410c"
          }
          stroke={outlineColor}
          strokeWidth="5"
          strokeLinejoin="round"
        />

        {/* Torso Prints & Badges */}
        {type === "recruit" && (
          <g>
            {/* Simple suspender stripes */}
            <path d="M78 110 V185 M122 110 V185" stroke="#ea580c" strokeWidth="4.5" opacity="0.3" />
            <circle cx="100" cy="148" r="10" fill="#ff7849" opacity="0.3" />
            <text x="100" y="152" fontSize="10" fontWeight="900" fill="#fff" textAnchor="middle" opacity="0.8">T</text>
          </g>
        )}

        {type === "soldier" && (
          <g>
            {/* Belt strap and combat pockets */}
            <path d="M 58 165 H 142" stroke="#451a03" strokeWidth="6" />
            <rect x="74" y="124" width="14" height="18" rx="2" fill="#14532d" stroke={outlineColor} strokeWidth="2.5" />
            <rect x="112" y="124" width="14" height="18" rx="2" fill="#14532d" stroke={outlineColor} strokeWidth="2.5" />
            {/* Dogtag / cross strap */}
            <line x1="68" y1="110" x2="108" y2="165" stroke="#cbd5e1" strokeWidth="3" />
            <circle cx="103" cy="155" r="3.5" fill="#94a3b8" />
          </g>
        )}

        {type === "commander" && (
          <g>
            {/* Commander lapels, gold tie buttons and epaulet pads */}
            <path d="M 58 162 H 142" stroke="#1e293b" strokeWidth="7" />
            {/* Golden buckle */}
            <rect x="91" y="158" width="18" height="9" fill="#f59e0b" stroke={outlineColor} strokeWidth="2" />
            {/* Ribbons / medals */}
            <rect x="72" y="122" width="18" height="6" fill="#ef4444" />
            <rect x="72" y="130" width="18" height="6" fill="#10b981" />
            {/* Tie outline */}
            <path d="M100 110 L94 135 L100 145 L106 135 Z" fill="#1e293b" />
          </g>
        )}

        {type === "regiment" && (
          <g>
            {/* Modern composite carbon armor print */}
            <path d="M 64 110 L 136 110 L 126 150 L 74 150 Z" fill="#475569" stroke={outlineColor} strokeWidth="2.5" />
            <line x1="100" y1="110" x2="100" y2="185" stroke="#f1f5f9" strokeWidth="2.5" strokeDasharray="3 3" />
            {/* Red tactical shoulder strap */}
            <path d="M 64 110 L 90 145" stroke="#b91c1c" strokeWidth="6.5" strokeLinecap="round" />
            {/* Golden badges */}
            <polygon points="118,124 124,128 122,135 114,135 112,128" fill="#fbbf24" stroke={outlineColor} strokeWidth="1.5" />
            <path d="M 58 168 H 142" stroke="#0f172a" strokeWidth="6.5" />
          </g>
        )}

        {type === "corps" && (
          <g>
            {/* Heavy silver lion chestplate */}
            <path d="M 66 110 L 134 110 L 122 175 L 78 175 Z" fill="#cbd5e1" stroke={outlineColor} strokeWidth="3" />
            {/* Shield emblem in the middle */}
            <path d="M 90 128 L 110 128 L 110 142 Q100 155 90 142 Z" fill="#b91c1c" stroke={outlineColor} strokeWidth="2" />
            {/* Golden crown print on shield */}
            <path d="M 94 139 L 96 132 L 100 136 L 104 132 L 106 139 Z" fill="#fbbf24" />
            {/* Waist sash */}
            <path d="M57 165 L143 172" stroke="#7c3aed" strokeWidth="9" />
          </g>
        )}

        {type === "emperor" && (
          <g>
            {/* Imperial Golden Dragon robe patterns */}
            <path d="M 68 110 L 100 185 M 132 110 L 100 185" stroke="#dc2626" strokeWidth="4.5" />
            {/* Golden Dragon Center Medallion */}
            <circle cx="100" cy="145" r="15" fill="#fde047" stroke="#b91c1c" strokeWidth="2.5" />
            {/* Chinese Character '皇' */}
            <text x="100" y="150" fontSize="13" fontWeight="900" fill="#b91c1c" textAnchor="middle" fontFamily="Serif, sans-serif">皇</text>
            {/* Imperial Jade Belt */}
            <path d="M 57 172 H 143" stroke="#059669" strokeWidth="10" />
            {/* Red tassel ribbon hanging */}
            <path d="M100 180 V198" stroke="#dc2626" strokeWidth="4" strokeLinecap="round" />
          </g>
        )}
      </g>

      {/* 5. NECK PIECE / CAPE BAR */}
      {type === "emperor" && (
        <g id="emperor-cape">
          {/* Symmetrical majestic red-flowing velvet cloak padding */}
          <path d="M60 110 C20 110 5 190 25 240 L50 240 C35 190 55 130 65 110 Z" fill="#b91c1c" stroke={outlineColor} strokeWidth="3" />
          <path d="M140 110 C180 110 195 190 175 240 L150 240 C165 190 145 130 135 110 Z" fill="#b91c1c" stroke={outlineColor} strokeWidth="3" />
          {/* Golden shoulder pauldrons */}
          <ellipse cx="62" cy="112" rx="14" ry="7" fill="#fbbf24" stroke={outlineColor} strokeWidth="3" />
          <ellipse cx="138" cy="112" rx="14" ry="7" fill="#fbbf24" stroke={outlineColor} strokeWidth="3" />
        </g>
      )}

      {type === "corps" && (
        <g id="corps-cape">
          {/* Purple cape behind shoulders */}
          <path d="M62 112 C 40 130 35 190 40 220 H 58 Z" fill="#6d28d9" stroke={outlineColor} strokeWidth="2.5" />
          <path d="M138 112 C 160 130 165 190 160 220 H 142 Z" fill="#6d28d9" stroke={outlineColor} strokeWidth="2.5" />
          {/* Heavy metal epaulets */}
          <rect x="52" y="106" width="18" height="8" rx="2" fill="#94a3b8" stroke={outlineColor} strokeWidth="2.5" />
          <rect x="130" y="106" width="18" height="8" rx="2" fill="#94a3b8" stroke={outlineColor} strokeWidth="2.5" />
        </g>
      )}

      {/* 6. HEAD & FACE EXPRESSION */}
      <g id="head-group">
        {/* Lego cylindrical neck */}
        <rect x="88" y="70" width="24" height="14" fill={skinColor} stroke={outlineColor} strokeWidth="4.5" />

        {/* Lego cylindrical head */}
        <rect x="74" y="24" width="52" height="50" rx="12" fill={skinColor} stroke={outlineColor} strokeWidth="4.5" />

        {/* Stud on top of head */}
        <rect x="88" y="15" width="24" height="10" rx="2" fill={skinColor} stroke={outlineColor} strokeWidth="4.5" />

        {/* Eyes & Smile Expressions */}
        {type === "recruit" && (
          <g>
            {/* Big amazed eyes */}
            <circle cx="88" cy="44" r="3.5" fill="#1e293b" />
            <circle cx="112" cy="44" r="3.5" fill="#1e293b" />
            <circle cx="89.5" cy="42.5" r="1.2" fill="#fff" />
            <circle cx="113.5" cy="42.5" r="1.2" fill="#fff" />
            {/* High-arched curious eyebrows */}
            <path d="M82 37 Q88 34 94 37" fill="none" stroke={outlineColor} strokeWidth="2.5" strokeLinecap="round" />
            <path d="M106 37 Q112 34 118 37" fill="none" stroke={outlineColor} strokeWidth="2.5" strokeLinecap="round" />
            {/* Friendly wide tongue-out smile */}
            <path d="M92 56 Q100 68 108 56" fill="none" stroke={outlineColor} strokeWidth="3" strokeLinecap="round" />
          </g>
        )}

        {type === "soldier" && (
          <g>
            {/* Bold determined eyes */}
            <circle cx="89" cy="45" r="3" fill="#1e293b" />
            <circle cx="111" cy="45" r="3" fill="#1e293b" />
            {/* Fierce soldier eyebrows */}
            <path d="M83 40 L93 42" stroke={outlineColor} strokeWidth="3.2" strokeLinecap="round" />
            <path d="M117 40 L107 42" stroke={outlineColor} strokeWidth="3.2" strokeLinecap="round" />
            {/* Resolved simple mouth line */}
            <path d="M94 59 Q100 54 106 59" fill="none" stroke={outlineColor} strokeWidth="3.2" strokeLinecap="round" />
          </g>
        )}

        {type === "commander" && (
          <g>
            {/* Confident eyes with visual wink or smart monocle */}
            <circle cx="88" cy="44" r="3" fill="#1e293b" />
            <circle cx="112" cy="44" r="3" fill="#1e293b" />
            {/* Dapper curly moustache (Classic Commander Style!) */}
            <path d="M 88 56 Q100 59 100 52 Q100 59 112 56 C 117 56, 116 50, 112 52 Q100 48 100 52 Q100 48 88 52 C 84 50, 83 56, 88 56 Z" fill="#a16207" stroke={outlineColor} strokeWidth="1.5" />
            <path d="M93 59 Q100 66 107 59" fill="none" stroke={outlineColor} strokeWidth="3" strokeLinecap="round" />
          </g>
        )}

        {type === "regiment" && (
          <g>
            {/* Cool pilot sunglasses / goggles visor cover */}
            <path d="M 77 38 H 123 V 49 C 123 54, 115 56, 110 52 C 105 49, 95 49, 90 52 C 85 56, 77 54, 77 49 Z" fill="#1d4ed8" stroke={outlineColor} strokeWidth="3" />
            {/* Visor reflection highlight */}
            <path d="M 82 41 L 118 41" stroke="#93c5fd" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
            {/* Tough grit teeth mouth */}
            <rect x="91" y="58" width="18" height="6" rx="2" fill="#ffffff" stroke={outlineColor} strokeWidth="2.5" />
            <line x1="100" y1="58" x2="100" y2="64" stroke={outlineColor} strokeWidth="2" />
          </g>
        )}

        {type === "corps" && (
          <g>
            {/* Glowing brave commander eyes with double scars */}
            <circle cx="89" cy="45" r="3.5" fill="#1e293b" />
            <circle cx="111" cy="45" r="3.5" fill="#1e293b" />
            {/* Angry battlescars */}
            <path d="M82 36 L86 48 M84 36 L88 48" stroke="#ef4444" strokeWidth="2.2" strokeLinecap="round" />
            {/* Beard stubble dotted pattern */}
            <ellipse cx="100" cy="62" rx="18" ry="8" fill="#94a3b8" opacity="0.3" />
            <path d="M92 57 Q100 64 108 57" fill="none" stroke={outlineColor} strokeWidth="3.2" strokeLinecap="round" />
          </g>
        )}

        {type === "emperor" && (
          <g>
            {/* Kingly proud closed-eyes or wise gentle high-society eyes */}
            <circle cx="89" cy="46" r="3.5" fill="#1e293b" />
            <circle cx="111" cy="46" r="3.5" fill="#1e293b" />
            <circle cx="90.5" cy="44.5" r="1.2" fill="#fff" />
            <circle cx="112.5" cy="44.5" r="1.2" fill="#fff" />
            <path d="M82 39 Q89 36 96 41" fill="none" stroke={outlineColor} strokeWidth="2.5" strokeLinecap="round" />
            <path d="M118 39 Q111 36 104 41" fill="none" stroke={outlineColor} strokeWidth="2.5" strokeLinecap="round" />
            {/* Grand Imperial long white/grey beard! */}
            <path d="M 82 52 C 82 78, 118 78, 118 52 C 122 55, 122 75, 100 88 C 78 75, 78 55, 82 52 Z" fill="#f1f5f9" stroke={outlineColor} strokeWidth="2.5" />
            {/* Gentle smile showing wise age */}
            <path d="M94 56 Q100 60 106 56" fill="none" stroke="#10b981" strokeWidth="0" />
          </g>
        )}
      </g>

      {/* 7. HAIR / HELMETS (TOP LAYER OVER HEAD) */}
      <g id="helmets-group">
        {type === "recruit" && (
          <g id="hair-recruit">
            {/* Classic sweep brown LEGO wig */}
            <path
              d="M71 34 C68 22, 75 12, 100 12 C125 12, 132 22, 129 34 C132 28, 127 20, 118 20 C109 20, 105 25, 100 22 C95 25, 91 20, 82 20 C73 20, 68 28, 71 34 Z"
              fill="#7c2d12"
              stroke={outlineColor}
              strokeWidth="4"
              strokeLinejoin="round"
            />
            {/* Sideburns */}
            <path d="M 72 32 V 42" stroke={outlineColor} strokeWidth="4" strokeLinecap="round" />
            <path d="M 128 32 V 42" stroke={outlineColor} strokeWidth="4" strokeLinecap="round" />
          </g>
        )}

        {type === "soldier" && (
          <g id="helmet-soldier">
            {/* Sturdy olive combat helmet */}
            <path
              d="M 68 32 C 68 10, 132 10, 132 32 C 136 32, 136 38, 130 38 C 126 38, 126 36, 100 36 C 74 36, 74 38, 70 38 C 64 38, 64 32, 68 32 Z"
              fill="#166534"
              stroke={outlineColor}
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <path d="M 100 10 L 100 24" stroke="#15803d" strokeWidth="3" opacity="0.4" />
          </g>
        )}

        {type === "commander" && (
          <g id="hat-commander">
            {/* Elegant Blue Officer Cap with yellow rim & silver star badge */}
            <path
              d="M 65 30 L 135 30 L 140 16 L 60 16 Z"
              fill="#1e3a8a"
              stroke={outlineColor}
              strokeWidth="4"
              strokeLinejoin="round"
            />
            {/* Visual black shiny visor bill */}
            <path
              d="M 64 30 Q 100 37 136 30"
              fill="none"
              stroke={outlineColor}
              strokeWidth="6"
              strokeLinecap="round"
            />
            {/* Golden decorative band */}
            <path d="M 66 28 H 134" stroke="#eab308" strokeWidth="3.5" />
            {/* Silver commander medal */}
            <polygon points="100,16 104,23 100,28 96,23" fill="#e2e8f0" stroke={outlineColor} strokeWidth="1.5" />
          </g>
        )}

        {type === "regiment" && (
          <g id="helmet-regiment">
            {/* Armored charcoal metal helmet with heavy rivet bumps */}
            <path
              d="M 70 28 C 70 8, 130 8, 130 28 C 130 32, 126 35, 100 35 C 74 35, 70 32, 70 28 Z"
              fill="#334155"
              stroke={outlineColor}
              strokeWidth="4"
              strokeLinejoin="round"
            />
            {/* Metal cross reinforcement bars */}
            <path d="M100 8 V32" stroke="#475569" strokeWidth="4.5" />
            <path d="M80 18 H120" stroke="#475569" strokeWidth="4.5" />
            {/* Bolts */}
            <circle cx="100" cy="18" r="2.5" fill="#f1f5f9" />
            <circle cx="90" cy="18" r="1.5" fill="#cbd5e1" />
            <circle cx="110" cy="18" r="1.5" fill="#cbd5e1" />
          </g>
        )}

        {type === "corps" && (
          <g id="helmet-corps">
            {/* Silver Knight Plume Helmet */}
            <path
              d="M 70 30 C 70 10, 130 10, 130 30 C 130 34, 122 36, 100 36 C 78 36, 70 34, 70 30 Z"
              fill="#94a3b8"
              stroke={outlineColor}
              strokeWidth="4"
              strokeLinejoin="round"
            />
            {/* T-shaped face opening border */}
            <path d="M 84 34 L 84 45 L 116 45 L 116 34" fill="none" stroke={outlineColor} strokeWidth="3.5" strokeLinecap="round" />
            {/* Red plume mount fluff on top */}
            <path d="M 100 12 L 100 3" stroke={outlineColor} strokeWidth="4" />
            <path
              d="M 88 -8 C 72 0, 75 12, 100 12 C 125 12, 128 0, 112 -8 C 104 -12, 96 -12, 88 -8 Z"
              fill="#dc2626"
              stroke={outlineColor}
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
          </g>
        )}

        {type === "emperor" && (
          <g id="crown-emperor">
            {/* Traditional Golden Chinese/Lego Imperial Crown 👑 */}
            <path
              d="M 72 26 L 62 -2 L 86 16 L 100 -6 L 114 16 L 138 -2 L 128 26 Z"
              fill="#f59e0b"
              stroke={outlineColor}
              strokeWidth="4"
              strokeLinejoin="round"
            />
            {/* Imperial Velvet inner cushion */}
            <path d="M 76 26 C 76 18, 124 18, 124 26 Z" fill="#b91c1c" stroke={outlineColor} strokeWidth="2.5" />
            {/* Ruby Gem dots */}
            <circle cx="100" cy="14" r="3.5" fill="#ef4444" stroke={outlineColor} strokeWidth="1.5" />
            <circle cx="80" cy="18" r="3" fill="#10b981" stroke={outlineColor} strokeWidth="1.5" />
            <circle cx="120" cy="18" r="3" fill="#10b981" stroke={outlineColor} strokeWidth="1.5" />
            {/* Top crown orb jewel */}
            <circle cx="100" cy="-6" r="4.5" fill="#fde047" stroke={outlineColor} strokeWidth="2" />
            <circle cx="62" cy="-2" r="3.5" fill="#fde047" stroke={outlineColor} strokeWidth="1.5" />
            <circle cx="138" cy="-2" r="3.5" fill="#fde047" stroke={outlineColor} strokeWidth="1.5" />
            {/* Crown base velvet header */}
            <path d="M 70 24 H 130" stroke="#dc2626" strokeWidth="4" strokeLinecap="round" />
          </g>
        )}
      </g>
    </svg>
  );
};
