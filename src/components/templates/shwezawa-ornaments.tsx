import { useId, type ReactNode } from "react";

export type ShweZawaTheme = "crimson" | "ivory";

function getGoldPalette(theme: ShweZawaTheme) {
  if (theme === "ivory") {
    return {
      hi: "#F5D372",
      mid: "#D4A034",
      rich: "#A97412",
      dark: "#6E4706",
      outline: "#3A060D",
      vein: "#4A0A14",
    };
  }
  return {
    hi: "#FFF7CC",
    mid: "#F5D372",
    rich: "#D4A034",
    dark: "#9E6E14",
    outline: "#2C050A",
    vein: "#3A060D",
  };
}

function KanoteArm({ gArm, p }: { gArm: string; p: ReturnType<typeof getGoldPalette> }) {
  return (
    <>
      <path
        d="M74 42 C78 58, 92 64, 99 56 C104 50, 99 42, 92 44 C88 45, 87 50, 91 52 C93 53, 95 51, 94 49"
        fill="none"
        stroke={`url(#${gArm})`}
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <path
        d="M74 42 C78 58, 92 64, 99 56 C104 50, 99 42, 92 44 C88 45, 87 50, 91 52"
        fill="none"
        stroke={p.outline}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M84 44 C96 54, 108 66, 118 82 C111 86, 102 82, 98 76 C95 81, 88 79, 86 72 C82 74, 76 69, 77 61 C76 54, 79 48, 84 44 Z"
        fill={`url(#${gArm})`}
        stroke={p.outline}
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path d="M84 49 C92 59, 101 68, 110 77" stroke={p.vein} strokeWidth="1.25" strokeLinecap="round" />
      <path d="M90 58 C92 64, 92 69, 90 73" stroke={p.vein} strokeWidth="1.0" strokeLinecap="round" />
      <path d="M97 65 C101 70, 103 74, 103 78" stroke={p.vein} strokeWidth="1.0" strokeLinecap="round" />
      <path
        d="M72 30 C88 18, 108 13, 126 16 C120 20, 116 23, 124 26 C114 28, 106 31, 98 37 C90 36, 80 35, 72 30 Z"
        fill={`url(#${gArm})`}
        stroke={p.outline}
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path d="M82 28 C95 22, 107 20, 118 21" stroke={p.hi} strokeWidth="1.05" strokeLinecap="round" opacity="0.85" />
      <path
        d="M78 36 C100 22, 128 16, 152 24 C173 31, 184 51, 178 70 C173 86, 154 94, 138 87 C125 81, 120 66, 127 55 C133 46, 145 44, 153 50 C160 55, 160 65, 153 70 C147 74, 139 71, 138 64 C138 59, 143 56, 147 59 C143 60, 143 65, 147 65 C151 65, 153 60, 150 56 C145 51, 136 53, 133 60 C129 68, 134 78, 144 80 C156 83, 167 75, 168 62 C169 47, 157 34, 140 31 C120 28, 98 34, 82 44 Z"
        fill={`url(#${gArm})`}
        stroke={p.outline}
        strokeWidth="2.0"
        strokeLinejoin="round"
      />
      <path
        d="M90 35 C112 24, 136 22, 154 30 C170 38, 176 54, 171 68 C166 80, 152 86, 140 82"
        fill="none"
        stroke={p.hi}
        strokeWidth="1.15"
        strokeLinecap="round"
        opacity="0.82"
      />
      <path
        d="M134 19 C142 11, 154 10, 163 16 C155 17, 149 20, 144 23 Z"
        fill={`url(#${gArm})`}
        stroke={p.outline}
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M161 24 C170 17, 181 18, 189 26 C181 27, 174 30, 168 34 Z"
        fill={`url(#${gArm})`}
        stroke={p.outline}
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M126 42 C118 48, 114 58, 118 68 C122 62, 125 56, 130 52 C127 49, 127 45, 126 42 Z"
        fill={`url(#${gArm})`}
        stroke={p.outline}
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      <path
        d="M174 34 C188 30, 202 36, 208 48 C213 58, 206 70, 196 68 C190 67, 188 60, 193 56 C196 54, 200 57, 198 60 C202 59, 203 52, 198 47 C192 41, 182 40, 174 44 Z"
        fill={`url(#${gArm})`}
        stroke={p.outline}
        strokeWidth="1.85"
        strokeLinejoin="round"
      />
      <path d="M180 37 C191 36, 200 41, 204 50" stroke={p.hi} strokeWidth="1.0" strokeLinecap="round" opacity="0.8" />
      <path
        d="M168 26 C182 14, 198 14, 208 23 C216 30, 224 29, 232 20 C238 13, 246 11, 254 8 C248 15, 241 21, 234 27 C224 36, 212 36, 202 28 C194 22, 183 23, 175 33 Z"
        fill={`url(#${gArm})`}
        stroke={p.outline}
        strokeWidth="1.85"
        strokeLinejoin="round"
      />
      <path
        d="M178 24 C190 17, 200 18, 208 25 C217 32, 226 30, 235 21 C240 16, 246 13, 251 10"
        fill="none"
        stroke={p.hi}
        strokeWidth="1.0"
        strokeLinecap="round"
        opacity="0.85"
      />
      <path
        d="M186 17 C194 9, 205 7, 214 11 C206 13, 200 16, 194 20 Z"
        fill={`url(#${gArm})`}
        stroke={p.outline}
        strokeWidth="1.55"
        strokeLinejoin="round"
      />
    </>
  );
}

/** Traditional Burmese Shwe-Zawa Kanote corner ornament. */
export function KanoteCornerSvg({ theme = "crimson" }: { theme?: ShweZawaTheme }) {
  const uid = useId().replace(/:/g, "");
  const gDiag = `${uid}_d`;
  const gArm = `${uid}_a`;
  const gPetal = `${uid}_p`;
  const p = getGoldPalette(theme);

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 260" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={gDiag} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={p.hi} />
          <stop offset="32%" stopColor={p.mid} />
          <stop offset="70%" stopColor={p.rich} />
          <stop offset="100%" stopColor={p.dark} />
        </linearGradient>
        <linearGradient id={gArm} x1="0%" y1="0%" x2="100%" y2="25%">
          <stop offset="0%" stopColor={p.hi} />
          <stop offset="34%" stopColor={p.mid} />
          <stop offset="72%" stopColor={p.rich} />
          <stop offset="100%" stopColor={p.dark} />
        </linearGradient>
        <radialGradient id={gPetal} cx="35%" cy="32%" r="72%">
          <stop offset="0%" stopColor={p.hi} />
          <stop offset="45%" stopColor={p.mid} />
          <stop offset="82%" stopColor={p.rich} />
          <stop offset="100%" stopColor={p.dark} />
        </radialGradient>
      </defs>
      <g>
        <KanoteArm gArm={gArm} p={p} />
      </g>
      <g transform="matrix(0 1 1 0 0 0)">
        <KanoteArm gArm={gArm} p={p} />
      </g>
      <g>
        <path d="M40 34 C46 16, 64 10, 76 18 C82 22, 82 32, 74 38 C64 42, 50 40, 40 34 Z" fill={`url(#${gPetal})`} stroke={p.outline} strokeWidth="2.0" strokeLinejoin="round" />
        <path d="M34 40 C16 46, 10 64, 18 76 C22 82, 32 82, 38 74 C42 64, 40 50, 34 40 Z" fill={`url(#${gPetal})`} stroke={p.outline} strokeWidth="2.0" strokeLinejoin="round" />
        <path d="M38 38 C20 34, 10 22, 16 14 C22 8, 36 16, 40 32 Z" fill={`url(#${gPetal})`} stroke={p.outline} strokeWidth="2.0" strokeLinejoin="round" />
        <path d="M52 46 C68 38, 86 42, 92 56 C95 64, 88 74, 78 76 C66 74, 56 62, 52 46 Z" fill={`url(#${gPetal})`} stroke={p.outline} strokeWidth="2.0" strokeLinejoin="round" />
        <path d="M46 52 C38 68, 42 86, 56 92 C64 95, 74 88, 76 78 C74 66, 62 56, 46 52 Z" fill={`url(#${gPetal})`} stroke={p.outline} strokeWidth="2.0" strokeLinejoin="round" />
        <path d="M58 58 C74 60, 88 72, 88 86 C86 92, 74 92, 64 84 C58 76, 56 66, 58 58 Z" fill={`url(#${gPetal})`} stroke={p.outline} strokeWidth="2.0" strokeLinejoin="round" />
        <path d="M48 30 C56 23, 64 21, 70 23" stroke={p.vein} strokeWidth="1.1" strokeLinecap="round" />
        <path d="M30 48 C23 56, 21 64, 23 70" stroke={p.vein} strokeWidth="1.1" strokeLinecap="round" />
        <path d="M62 52 C71 51, 79 54, 83 60" stroke={p.vein} strokeWidth="1.1" strokeLinecap="round" />
        <path d="M52 62 C51 71, 54 79, 60 83" stroke={p.vein} strokeWidth="1.1" strokeLinecap="round" />
        <path d="M44 38 C56 28, 72 30, 76 42 C78 50, 68 58, 56 56 C48 52, 44 45, 44 38 Z" fill={`url(#${gDiag})`} stroke={p.outline} strokeWidth="2.0" strokeLinejoin="round" />
        <path d="M38 44 C28 56, 30 72, 42 76 C50 78, 58 68, 56 56 C52 48, 45 44, 38 44 Z" fill={`url(#${gDiag})`} stroke={p.outline} strokeWidth="2.0" strokeLinejoin="round" />
        <path d="M46 46 C60 44, 72 54, 72 68 C70 76, 56 76, 48 66 C44 60, 44 52, 46 46 Z" fill={`url(#${gPetal})`} stroke={p.outline} strokeWidth="2.0" strokeLinejoin="round" />
        <path d="M30 30 C38 22, 52 24, 56 34 C60 42, 54 54, 44 56 C34 58, 24 50, 24 40 C24 35, 27 32, 30 30 Z" fill={`url(#${gPetal})`} stroke={p.outline} strokeWidth="2.1" strokeLinejoin="round" />
        <path d="M32 34 C38 30, 46 32, 48 39 C49 44, 44 49, 38 48 C33 47, 30 40, 32 34 Z" fill={`url(#${gDiag})`} stroke={p.outline} strokeWidth="1.65" />
        <path d="M35 37 C38 35, 42 36, 43 40" stroke={p.hi} strokeWidth="1.2" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/** Mid-edge filigree crest centered on top & bottom borders. */
export function EdgeCrestSvg({ theme = "crimson" }: { theme?: ShweZawaTheme }) {
  const gId = useId().replace(/:/g, "");
  const p = getGoldPalette(theme);
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 26" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={gId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={p.dark} stopOpacity="0.3" />
          <stop offset="22%" stopColor={p.mid} />
          <stop offset="50%" stopColor={p.hi} />
          <stop offset="78%" stopColor={p.mid} />
          <stop offset="100%" stopColor={p.dark} stopOpacity="0.3" />
        </linearGradient>
      </defs>
      <path d="M6 6 C22 6, 36 16, 52 12 C42 18, 26 18, 12 10 Z" fill={`url(#${gId})`} />
      <path d="M134 6 C118 6, 104 16, 88 12 C98 18, 114 18, 128 10 Z" fill={`url(#${gId})`} />
      <path d="M28 12 C36 20, 48 21, 56 14" stroke={p.mid} strokeWidth="1.05" strokeLinecap="round" />
      <path d="M112 12 C104 20, 92 21, 84 14" stroke={p.mid} strokeWidth="1.05" strokeLinecap="round" />
      <path d="M70 3 L78 13 L70 23 L62 13 Z" fill={p.hi} stroke={p.dark} strokeWidth="0.65" />
      <path d="M70 7 L74 13 L70 19 L66 13 Z" fill={p.vein} />
      <circle cx="70" cy="13" r="1.8" fill={p.hi} />
      <circle cx="57" cy="13" r="1.7" fill={p.hi} />
      <circle cx="83" cy="13" r="1.7" fill={p.hi} />
      <circle cx="6" cy="8" r="1.4" fill={p.mid} />
      <circle cx="134" cy="8" r="1.4" fill={p.mid} />
    </svg>
  );
}

/** Vertical side-edge accent flourish. */
export function SideFlourishSvg({ theme = "crimson" }: { theme?: ShweZawaTheme }) {
  const gId = useId().replace(/:/g, "");
  const p = getGoldPalette(theme);
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 120" width="18" height="92" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={gId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={p.dark} stopOpacity="0.3" />
          <stop offset="50%" stopColor={p.hi} />
          <stop offset="100%" stopColor={p.dark} stopOpacity="0.3" />
        </linearGradient>
      </defs>
      <path d="M5 10 C13 24, 15 40, 7 52 C16 44, 18 28, 10 14 Z" fill={`url(#${gId})`} />
      <path d="M5 110 C13 96, 15 80, 7 68 C16 76, 18 92, 10 106 Z" fill={`url(#${gId})`} />
      <path d="M4 60 L12 53 L20 60 L12 67 Z" fill={p.hi} stroke={p.dark} strokeWidth="0.65" />
      <circle cx="12" cy="60" r="1.8" fill={p.vein} />
    </svg>
  );
}

/** Royal Burmese Pyatthat & Blooming Lotus filigree crest. */
export function RoyalCrestSvg({ className = "w-56 sm:w-72 mx-auto mb-2 sz-arch-glow" }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const gVert = `${uid}_v`;
  const gHoriz = `${uid}_h`;

  const wing = (
    <>
      <path
        d="M114 66 C96 52, 72 52, 54 64 C40 73, 24 73, 12 66"
        stroke={`url(#${gHoriz})`}
        strokeWidth="1.9"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M112 60 C96 42, 74 38, 56 49 C70 48, 84 52, 96 60 C90 52, 84 48, 76 46 C88 46, 100 52, 112 60 Z"
        fill={`url(#${gVert})`}
        stroke="#7E5108"
        strokeWidth="0.45"
      />
      <path
        d="M74 56 C58 46, 38 48, 22 60 C36 58, 48 60, 59 64 C53 59, 46 56, 39 55 C50 54, 62 55, 74 56 Z"
        fill={`url(#${gHoriz})`}
        stroke="#7E5108"
        strokeWidth="0.4"
      />
      <path
        d="M98 67 C86 78, 70 78, 64 70 C60 65, 65 59, 71 61 C75 62, 75 67, 72 68"
        stroke={`url(#${gHoriz})`}
        strokeWidth="1.3"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M44 69 C32 76, 20 75, 10 69" stroke="#EBC15A" strokeWidth="1.05" strokeLinecap="round" fill="none" />
      <circle cx="8" cy="66" r="2.1" fill="#FFF7CC" />
      <circle cx="48" cy="52" r="1.6" fill="#FFF7CC" />
      <circle cx="84" cy="45" r="1.75" fill="#EBC15A" />
    </>
  );

  return (
    <div className={className}>
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 92" className="block h-auto w-full" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id={gVert} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFF7CC" />
            <stop offset="42%" stopColor="#EBC15A" />
            <stop offset="78%" stopColor="#C89222" />
            <stop offset="100%" stopColor="#7E5108" />
          </linearGradient>
          <linearGradient id={gHoriz} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#C89222" />
            <stop offset="25%" stopColor="#EBC15A" />
            <stop offset="50%" stopColor="#FFF7CC" />
            <stop offset="75%" stopColor="#EBC15A" />
            <stop offset="100%" stopColor="#C89222" />
          </linearGradient>
        </defs>
        <g>{wing}</g>
        <g transform="translate(280, 0) scale(-1, 1)">{wing}</g>
        <path d="M140 3 L142.2 14 L140 18 L137.8 14 Z" fill="#FFF7CC" />
        <path d="M140 16 C144 21, 148 23, 152 22 C148 26, 144 27, 140 27 C136 27, 132 26, 128 22 C132 23, 136 21, 140 16 Z" fill={`url(#${gVert})`} stroke="#7E5108" strokeWidth="0.5" />
        <path d="M140 25 C146 31, 153 33, 159 31 C154 36, 148 38, 140 38 C132 38, 126 36, 121 31 C127 33, 134 31, 140 25 Z" fill={`url(#${gVert})`} stroke="#7E5108" strokeWidth="0.5" />
        <path d="M140 36 C148 43, 158 45, 166 43 C160 49, 151 51, 140 51 C129 51, 120 49, 114 43 C122 45, 132 43, 140 36 Z" fill={`url(#${gVert})`} stroke="#7E5108" strokeWidth="0.55" />
        <path d="M140 29 L142.5 34 L140 37 L137.5 34 Z" fill="#2B040A" />
        <path d="M140 41 L143.5 46 L140 49.5 L136.5 46 Z" fill="#2B040A" />
        <circle cx="140" cy="45.5" r="1.5" fill="#FFF7CC" />
        <path d="M140 74 C122 71, 108 62, 105 51 C116 55, 128 62, 140 74 Z" fill={`url(#${gVert})`} stroke="#7E5108" strokeWidth="0.5" />
        <path d="M140 74 C158 71, 172 62, 175 51 C164 55, 152 62, 140 74 Z" fill={`url(#${gVert})`} stroke="#7E5108" strokeWidth="0.5" />
        <path d="M140 74 C126 66, 118 56, 118 47 C127 52, 134 61, 140 74 Z" fill={`url(#${gVert})`} stroke="#7E5108" strokeWidth="0.5" />
        <path d="M140 74 C154 66, 162 56, 162 47 C153 52, 146 61, 140 74 Z" fill={`url(#${gVert})`} stroke="#7E5108" strokeWidth="0.5" />
        <path d="M140 48 C147 56, 148 66, 140 75 C132 66, 133 56, 140 48 Z" fill={`url(#${gVert})`} stroke="#7E5108" strokeWidth="0.6" />
        <path d="M140 53 L140 70" stroke="#2B040A" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M114 76 Q140 86 166 76 Q140 72 114 76 Z" fill={`url(#${gHoriz})`} stroke="#7E5108" strokeWidth="0.5" />
        <path d="M126 83 Q140 89 154 83" stroke="#FFF7CC" strokeWidth="1.1" strokeLinecap="round" />
        <circle cx="140" cy="89" r="1.8" fill="#FFF7CC" />
      </svg>
    </div>
  );
}

/** Delicate golden lotus crest for section headers. */
export function LotusCrestSvg({ className = "w-44 sm:w-56 mx-auto mb-2" }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const g1 = `${uid}_1`;
  const g2 = `${uid}_2`;
  return (
    <div className={className}>
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 54" className="block h-auto w-full" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id={g1} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFF7CC" />
            <stop offset="52%" stopColor="#EBC15A" />
            <stop offset="100%" stopColor="#7E5108" />
          </linearGradient>
          <linearGradient id={g2} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#7E5108" stopOpacity="0.3" />
            <stop offset="50%" stopColor="#FFF7CC" />
            <stop offset="100%" stopColor="#7E5108" stopOpacity="0.3" />
          </linearGradient>
        </defs>
        <path d="M16 32 C38 22, 64 22, 86 32 C68 35, 50 37, 32 34 Z" fill={`url(#${g2})`} />
        <path d="M224 32 C202 22, 176 22, 154 32 C172 35, 190 37, 208 34 Z" fill={`url(#${g2})`} />
        <path d="M46 34 C58 41, 72 41, 80 34" stroke="#C89222" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M194 34 C182 41, 168 41, 160 34" stroke="#C89222" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M120 6 C128 16, 129 29, 120 39 C111 29, 112 16, 120 6 Z" fill={`url(#${g1})`} stroke="#7E5108" strokeWidth="0.6" />
        <path d="M120 38 C132 31, 141 22, 144 13 C134 19, 127 27, 120 38 Z" fill={`url(#${g1})`} stroke="#7E5108" strokeWidth="0.5" />
        <path d="M120 38 C108 31, 99 22, 96 13 C106 19, 113 27, 120 38 Z" fill={`url(#${g1})`} stroke="#7E5108" strokeWidth="0.5" />
        <path d="M120 13 L120 33" stroke="#2B040A" strokeWidth="1" strokeLinecap="round" />
        <path d="M92 41 Q120 51 148 41 Q120 37 92 41 Z" fill={`url(#${g2})`} />
        <circle cx="10" cy="32" r="2" fill="#FFF7CC" />
        <circle cx="230" cy="32" r="2" fill="#FFF7CC" />
      </svg>
    </div>
  );
}

/** Golden lotus & Kanote divider. */
export function KanoteDividerSvg({ className = "w-full max-w-xl mx-auto" }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const gH = `${uid}_h`;
  const gV = `${uid}_v`;
  return (
    <div className={className}>
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 44" className="block h-auto w-full" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id={gH} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#7E5108" stopOpacity="0.05" />
            <stop offset="22%" stopColor="#C89222" />
            <stop offset="50%" stopColor="#FFF7CC" />
            <stop offset="78%" stopColor="#C89222" />
            <stop offset="100%" stopColor="#7E5108" stopOpacity="0.05" />
          </linearGradient>
          <linearGradient id={gV} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFF7CC" />
            <stop offset="52%" stopColor="#EBC15A" />
            <stop offset="100%" stopColor="#7E5108" />
          </linearGradient>
        </defs>
        <line x1="8" y1="22" x2="124" y2="22" stroke={`url(#${gH})`} strokeWidth="1.15" />
        <line x1="216" y1="22" x2="332" y2="22" stroke={`url(#${gH})`} strokeWidth="1.15" />
        <path d="M68 22 C86 11, 108 11, 126 20 C112 21, 98 24, 84 26 Z" fill={`url(#${gH})`} />
        <path d="M272 22 C254 11, 232 11, 214 20 C228 21, 242 24, 256 26 Z" fill={`url(#${gH})`} />
        <path d="M98 24 C108 33, 122 33, 130 25" stroke="#EBC15A" strokeWidth="1.05" strokeLinecap="round" />
        <path d="M242 24 C232 33, 218 33, 210 25" stroke="#EBC15A" strokeWidth="1.05" strokeLinecap="round" />
        <path d="M170 4 C176 13, 177 23, 170 33 C163 23, 164 13, 170 4 Z" fill={`url(#${gV})`} stroke="#7E5108" strokeWidth="0.55" />
        <path d="M170 32 C180 26, 188 18, 190 10 C182 15, 176 22, 170 32 Z" fill={`url(#${gV})`} />
        <path d="M170 32 C160 26, 152 18, 150 10 C158 15, 164 22, 170 32 Z" fill={`url(#${gV})`} />
        <path d="M170 10 L170 28" stroke="#2B040A" strokeWidth="0.95" strokeLinecap="round" />
        <path d="M148 35 Q170 42 192 35 Q170 32 148 35 Z" fill={`url(#${gH})`} />
        <circle cx="58" cy="22" r="1.9" fill="#FFF7CC" />
        <circle cx="282" cy="22" r="1.9" fill="#FFF7CC" />
        <circle cx="136" cy="22" r="1.5" fill="#FFF7CC" />
        <circle cx="204" cy="22" r="1.5" fill="#FFF7CC" />
      </svg>
    </div>
  );
}

/** Ceremonial right-whorled Conch Shell & Kanote divider. */
export function ConchDividerSvg({ className = "w-64 sm:w-80 mx-auto mb-3 sz-arch-glow" }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const g1 = `${uid}_1`;
  const g2 = `${uid}_2`;
  return (
    <div className={className}>
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 44" className="block h-auto w-full" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id={g1} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#7E5108" stopOpacity="0.1" />
            <stop offset="26%" stopColor="#EBC15A" />
            <stop offset="50%" stopColor="#FFF7CC" />
            <stop offset="74%" stopColor="#EBC15A" />
            <stop offset="100%" stopColor="#7E5108" stopOpacity="0.1" />
          </linearGradient>
          <linearGradient id={g2} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFF7CC" />
            <stop offset="50%" stopColor="#EBC15A" />
            <stop offset="100%" stopColor="#7E5108" />
          </linearGradient>
        </defs>
        <line x1="8" y1="24" x2="122" y2="24" stroke={`url(#${g1})`} strokeWidth="1.2" />
        <line x1="218" y1="24" x2="332" y2="24" stroke={`url(#${g1})`} strokeWidth="1.2" />
        <path d="M58 24 C74 12, 98 11, 118 21 C104 22, 90 25, 76 27 Z" fill={`url(#${g1})`} />
        <path d="M282 24 C266 12, 242 11, 222 21 C236 22, 250 25, 264 27 Z" fill={`url(#${g1})`} />
        <path d="M88 26 C98 35, 112 35, 120 27" stroke="#EBC15A" strokeWidth="1.05" strokeLinecap="round" />
        <path d="M252 26 C242 35, 228 35, 220 27" stroke="#EBC15A" strokeWidth="1.05" strokeLinecap="round" />
        <path
          d="M151 22 C152 10, 164 4, 176 8 C186 12, 188 23, 180 29 C173 34, 162 33, 157 27 C153 23, 155 16, 161 14 C167 13, 173 16, 172 21 C172 25, 168 27, 165 24"
          stroke={`url(#${g2})`}
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <path d="M182 14 L199 8 L186 24 Z" fill={`url(#${g2})`} />
        <circle cx="170" cy="3.5" r="1.9" fill="#FFF7CC" />
        <path d="M148 34 Q170 42 192 34 L187 39 Q170 43 153 39 Z" fill={`url(#${g1})`} />
        <circle cx="48" cy="24" r="1.9" fill="#FFF7CC" />
        <circle cx="292" cy="24" r="1.9" fill="#FFF7CC" />
        <circle cx="132" cy="24" r="1.6" fill="#FFF7CC" />
        <circle cx="208" cy="24" r="1.6" fill="#FFF7CC" />
      </svg>
    </div>
  );
}

/** Burmese Moat-Oo pointed-arch cartouche SVG background for the cover. */
export function MoatOoCartoucheSvg() {
  const uid = useId().replace(/:/g, "");
  const gGold = `${uid}_g`;
  const gBg = `${uid}_b`;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 360 360"
      preserveAspectRatio="none"
      className="sz-arch-glow pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gGold} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF7CC" />
          <stop offset="28%" stopColor="#EBC15A" />
          <stop offset="68%" stopColor="#C89222" />
          <stop offset="100%" stopColor="#7E5108" />
        </linearGradient>
        <radialGradient id={gBg} cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#480A16" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#220307" stopOpacity="0.96" />
        </radialGradient>
      </defs>
      <path
        d="M180 8 C210 26, 268 24, 308 50 C338 70, 350 108, 350 180 C350 256, 336 298, 302 322 C264 346, 214 348, 180 352 C146 348, 96 346, 58 322 C24 298, 10 256, 10 180 C10 108, 22 70, 52 50 C92 24, 150 26, 180 8 Z"
        fill={`url(#${gBg})`}
        stroke={`url(#${gGold})`}
        strokeWidth="2.2"
      />
      <path
        d="M180 18 C208 34, 262 33, 299 57 C327 76, 339 112, 339 180 C339 250, 326 290, 294 313 C258 336, 211 338, 180 342 C149 338, 102 336, 66 313 C34 290, 21 250, 21 180 C21 112, 33 76, 61 57 C98 33, 152 34, 180 18 Z"
        fill="none"
        stroke="#EBC15A"
        strokeWidth="1"
        strokeDasharray="3.5 3"
        opacity="0.78"
      />
      <path d="M180 2 L185.5 12 L180 20 L174.5 12 Z" fill="#FFF7CC" stroke="#7E5108" strokeWidth="0.6" />
      <circle cx="180" cy="350" r="3.6" fill="#FFF7CC" stroke="#7E5108" strokeWidth="0.8" />
      <circle cx="11" cy="180" r="2.6" fill="#EBC15A" />
      <circle cx="349" cy="180" r="2.6" fill="#EBC15A" />
    </svg>
  );
}

/** Framed Shwe-Zawa card with 4 Kanote corners and optional mid-edge flourishes. */
export function KanoteCard({
  theme = "crimson",
  cornerSize = "large",
  edgeFlourish = false,
  className = "",
  id,
  children,
}: {
  theme?: ShweZawaTheme;
  cornerSize?: "large" | "medium";
  edgeFlourish?: boolean;
  className?: string;
  id?: string;
  children: ReactNode;
}) {
  const cardClass = theme === "ivory" ? "sz-card-ivory" : "sz-card-crimson";
  const sizeClass = cornerSize === "medium" ? "sz-corner-md" : "sz-corner-lg";

  return (
    <div id={id} className={`${cardClass} ${className}`}>
      {(["sz-kc-tl", "sz-kc-tr", "sz-kc-bl", "sz-kc-br"] as const).map((pos) => (
        <div key={pos} className={`sz-corner ${pos} ${sizeClass}`}>
          <KanoteCornerSvg theme={theme} />
        </div>
      ))}
      {edgeFlourish && (
        <>
          <div className="sz-edge-top">
            <EdgeCrestSvg theme={theme} />
          </div>
          <div className="sz-edge-bottom">
            <EdgeCrestSvg theme={theme} />
          </div>
          <div className="sz-edge-left hidden sm:block">
            <SideFlourishSvg theme={theme} />
          </div>
          <div className="sz-edge-right hidden sm:block">
            <SideFlourishSvg theme={theme} />
          </div>
        </>
      )}
      {children}
    </div>
  );
}
