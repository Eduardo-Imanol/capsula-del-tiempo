import giftData from "../config/giftData";

export function CakeArt() {
  const initial = giftData.recipient.trim().charAt(0).toUpperCase() || "✦";

  return (
    <svg viewBox="0 0 320 300" className="block h-auto w-full" aria-hidden focusable="false">
      <defs>
        <linearGradient id="cake-cream" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFFCF4" />
          <stop offset="0.3" stopColor="#FBF0DD" />
          <stop offset="0.62" stopColor="#F3E3CA" />
          <stop offset="1" stopColor="#E6CDAA" />
        </linearGradient>
        <linearGradient id="cake-cream-top" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFDF8" />
          <stop offset="0.6" stopColor="#FAEEDC" />
          <stop offset="1" stopColor="#F1DEC4" />
        </linearGradient>
        <linearGradient id="cake-shade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0.36" stopColor="#A17C56" stopOpacity="0" />
          <stop offset="0.78" stopColor="#96714A" stopOpacity="0.12" />
          <stop offset="1" stopColor="#85603D" stopOpacity="0.28" />
        </linearGradient>
        <linearGradient id="cake-shade-left" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8E6A45" stopOpacity="0.14" />
          <stop offset="0.16" stopColor="#8E6A45" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="cake-blush" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#F0D5C7" />
          <stop offset="0.34" stopColor="#E5C2B0" />
          <stop offset="0.7" stopColor="#D6AC96" />
          <stop offset="1" stopColor="#BF9179" />
        </linearGradient>
        <linearGradient id="cake-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F9EAC0" />
          <stop offset="0.45" stopColor="#E8C979" />
          <stop offset="0.75" stopColor="#D3A958" />
          <stop offset="1" stopColor="#B0803F" />
        </linearGradient>
        <linearGradient id="cake-gold-deep" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#E6C77A" />
          <stop offset="0.5" stopColor="#C99A4C" />
          <stop offset="1" stopColor="#8D6230" />
        </linearGradient>
        <linearGradient id="cake-plate" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F9EFDC" />
          <stop offset="0.55" stopColor="#E7D0AD" />
          <stop offset="1" stopColor="#C49B66" />
        </linearGradient>
        <linearGradient id="cake-plate-top" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFF9EC" />
          <stop offset="0.7" stopColor="#F5E5CB" />
          <stop offset="1" stopColor="#E5CDA6" />
        </linearGradient>
        <radialGradient id="cake-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#FFDCA0" stopOpacity="0.16" />
          <stop offset="0.62" stopColor="#FFCF7E" stopOpacity="0.05" />
          <stop offset="1" stopColor="#FFCF7E" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="cake-under" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#160D08" stopOpacity="0.42" />
          <stop offset="0.62" stopColor="#2C1E16" stopOpacity="0.16" />
          <stop offset="1" stopColor="#2C1E16" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="cake-candlelight" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#FFE3A6" stopOpacity="0.7" />
          <stop offset="0.55" stopColor="#FFCF7E" stopOpacity="0.22" />
          <stop offset="1" stopColor="#FFCF7E" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="cake-rose-a" cx="36%" cy="30%" r="72%">
          <stop offset="0" stopColor="#F7E0D4" />
          <stop offset="0.58" stopColor="#E4BEAC" />
          <stop offset="1" stopColor="#C79980" />
        </radialGradient>
        <radialGradient id="cake-rose-b" cx="38%" cy="32%" r="70%">
          <stop offset="0" stopColor="#FFF9F1" />
          <stop offset="0.62" stopColor="#F4E5D4" />
          <stop offset="1" stopColor="#E2C9B2" />
        </radialGradient>
        <linearGradient id="cake-rose-c" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#EAC6B7" />
          <stop offset="0.55" stopColor="#D4A690" />
          <stop offset="1" stopColor="#B98772" />
        </linearGradient>
        <linearGradient id="cake-leaf" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#CBD4BB" />
          <stop offset="1" stopColor="#93A186" />
        </linearGradient>

        <g id="cake-rose-blush">
          <path
            d="M0-15C4-16 8-13 10-9 15-10 18-6 17-1 20 4 16 8 11 9 10 14 6 17 1 16-4 18-9 14-10 9-15 9-18 5-17 0-20-5-15-9-10-9-9-13-4-16 0-15Z"
            fill="url(#cake-rose-a)"
          />
          <path
            d="M-9-1C-9-7-4-11 2-9 7-7 9-2 7 3 5 8-1 10-6 7-9 5-10 2-9-1Z"
            fill="#F2D8CB"
          />
          <path
            d="M-4 1C-4-3-1-6 3-4 6-3 7 1 5 4 3 6-1 6-3 4-4 3-4 2-4 1Z"
            fill="#E7C2B0"
          />
          <path d="M-1 2C0 0 2-1 3 0" fill="none" stroke="#B98971" strokeWidth="0.7" strokeLinecap="round" />
          <path
            d="M-11 5C-7 10-1 11 4 9"
            fill="none"
            stroke="#FAE9DF"
            strokeWidth="0.8"
            strokeLinecap="round"
            opacity="0.7"
          />
        </g>

        <g id="cake-rose-cream">
          <path
            d="M0-13C4-14 7-11 9-8 13-9 16-5 15-1 17 3 14 7 10 8 9 12 5 15 1 14-3 16-8 12-9 8-13 8-16 4-15 0-17-4-13-8-9-8-8-11-4-14 0-13Z"
            fill="url(#cake-rose-b)"
          />
          <path
            d="M-8-1C-8-6-3-10 2-8 6-6 8-2 6 2 4 7-1 9-5 6-8 4-8 2-8-1Z"
            fill="#FBF1E4"
          />
          <path
            d="M-3 1C-3-2-1-5 3-3 5-2 6 1 4 4 2 5-1 5-2 3-3 3-3 2-3 1Z"
            fill="#EFDCC8"
          />
          <path d="M-1 2C0 0 2 0 3 1" fill="none" stroke="#C99B7B" strokeWidth="0.6" strokeLinecap="round" />
        </g>

        <g id="cake-bud">
          <path d="M0 6C-6 4-9-2-5-7-1-11 5-10 7-5 9 0 5 5 0 6Z" fill="url(#cake-rose-c)" />
          <path d="M-2 4C-6 1-5-4-1-6 3-8 6-4 5-1 4 2 1 4-2 4Z" fill="#EAC8B8" />
          <path
            d="M-6 7C-9 9-8 12-5 12-2 12-1 10-2 8"
            fill="none"
            stroke="#93A186"
            strokeWidth="0.9"
            strokeLinecap="round"
          />
        </g>

        <g id="cake-leaf-shape">
          <path d="M0 0C4-6 12-8 18-3 14 4 6 7 0 0Z" fill="url(#cake-leaf)" />
          <path
            d="M2 0.3C7-1.4 12-2.6 16-2"
            fill="none"
            stroke="#748669"
            strokeWidth="0.65"
            strokeLinecap="round"
            opacity="0.8"
          />
        </g>
      </defs>

      <ellipse cx="160" cy="196" rx="152" ry="142" fill="url(#cake-halo)" />
      <ellipse cx="160" cy="294" rx="88" ry="9" fill="url(#cake-under)" />

      <ellipse cx="160" cy="292" rx="40" ry="6.5" fill="url(#cake-plate-top)" />
      <ellipse
        cx="160"
        cy="292"
        rx="40"
        ry="6.5"
        fill="none"
        stroke="#C39A63"
        strokeOpacity="0.4"
        strokeWidth="0.6"
      />
      <path
        d="M151 276h18l7 12c1 2-1 3-3 3h-26c-2 0-4-1-3-3Z"
        fill="url(#cake-plate)"
        stroke="#B8894B"
        strokeOpacity="0.25"
        strokeWidth="0.5"
      />

      <ellipse cx="160" cy="279" rx="142" ry="12" fill="url(#cake-plate)" />
      <ellipse cx="160" cy="274" rx="142" ry="12" fill="url(#cake-plate-top)" />
      <path
        d="M18 274v5c0 7 64 12 142 12s142-5 142-12v-5"
        fill="none"
        stroke="#C39A63"
        strokeOpacity="0.45"
        strokeWidth="1"
      />
      <ellipse cx="160" cy="271.5" rx="132" ry="8.8" fill="#FBF2E2" />
      <ellipse
        cx="160"
        cy="271.5"
        rx="132"
        ry="8.8"
        fill="none"
        stroke="#E5C158"
        strokeOpacity="0.45"
        strokeWidth="0.8"
      />
      <ellipse
        cx="160"
        cy="271.5"
        rx="116"
        ry="6.8"
        fill="none"
        stroke="#C9A26C"
        strokeOpacity="0.2"
        strokeWidth="0.6"
      />
      <path
        d="M42 272c28 5 68 8 118 8"
        fill="none"
        stroke="#FFF9EA"
        strokeWidth="1"
        strokeLinecap="round"
        opacity="0.55"
      />

      <ellipse cx="160" cy="266" rx="112" ry="14" fill="#7A5230" opacity="0.2" />

      <path d="M42 198v44c0 12 53 22 118 22s118-10 118-22v-44Z" fill="url(#cake-cream)" />
      <path d="M42 198v44c0 12 53 22 118 22s118-10 118-22v-44Z" fill="url(#cake-shade)" />
      <path d="M42 198v44c0 12 53 22 118 22s118-10 118-22v-44Z" fill="url(#cake-shade-left)" />
      <ellipse cx="160" cy="198" rx="118" ry="23" fill="url(#cake-cream-top)" />
      <ellipse
        cx="160"
        cy="198"
        rx="118"
        ry="23"
        fill="none"
        stroke="#E5C158"
        strokeOpacity="0.4"
        strokeWidth="0.8"
      />
      <ellipse
        cx="160"
        cy="198"
        rx="109"
        ry="20"
        fill="none"
        stroke="#E5C158"
        strokeOpacity="0.2"
        strokeWidth="0.6"
      />

      <path
        d="M42 214c26 10 78 14 118 14s92-4 118-14v16c-26 10-78 14-118 14s-92-4-118-14Z"
        fill="url(#cake-blush)"
        opacity="0.92"
      />
      <path
        d="M42 214c26 10 78 14 118 14s92-4 118-14"
        fill="none"
        stroke="#F8E8D2"
        strokeWidth="0.9"
        opacity="0.7"
      />
      <path
        d="M42 230c26 10 78 14 118 14s92-4 118-14"
        fill="none"
        stroke="#E5C158"
        strokeOpacity="0.55"
        strokeWidth="0.6"
      />
      <path
        d="M42 242c0 12 53 22 118 22s118-10 118-22"
        fill="none"
        stroke="#E5C158"
        strokeOpacity="0.28"
        strokeWidth="0.9"
      />

      <g fill="#E5C158" opacity="0.6">
        {[70, 94, 118, 142, 178, 202, 226, 250].map((x, index) => (
          <circle key={`lace-${x}`} cx={x} cy={248 + (index % 2) * 4} r="1.05" />
        ))}
        {[82, 106, 130, 154, 190, 214, 238].map((x, index) => (
          <circle key={`lace2-${x}`} cx={x} cy={255 + (index % 2) * 3} r="0.85" opacity="0.78" />
        ))}
      </g>

      <g transform="translate(160 239)">
        <use href="#cake-leaf-shape" transform="translate(-13 1) rotate(188) scale(0.36)" />
        <use href="#cake-leaf-shape" transform="translate(13 1) rotate(-8) scale(0.36)" />
        <circle r="8.6" fill="url(#cake-gold)" stroke="#8A5F2B" strokeOpacity="0.5" strokeWidth="0.6" />
        <circle r="6.7" fill="none" stroke="#FFF3CF" strokeOpacity="0.6" strokeWidth="0.5" />
        <text
          x="0"
          y="3.2"
          textAnchor="middle"
          fontSize="9.4"
          fontWeight="600"
          fontFamily="'Cormorant Garamond', Georgia, serif"
          fill="#6A4A25"
        >
          {initial}
        </text>
      </g>

      <g fill="url(#cake-gold)">
        <path d="M84 190l7-2.6 2.4 6.2-7.6 2.6z" opacity="0.85" transform="rotate(-8 88 191)" />
        <path d="M218 204l6.4-2 2 5.4-6.7 2.2z" opacity="0.8" transform="rotate(6 221 206)" />
        <path d="M74 236l6-2 1.8 5.2-6.4 2z" opacity="0.7" transform="rotate(-10 77 237)" />
        <path d="M240 248l6.6-1.8 1.6 5.4-6.8 1.8z" opacity="0.8" transform="rotate(8 243 250)" />
        <path d="M124 258l5.4-1.6 1.4 4.4-5.6 1.5z" opacity="0.65" transform="rotate(-5 126 259)" />
        <path d="M184 260l5-1.6 1.5 4.2-5.2 1.6z" opacity="0.6" transform="rotate(7 186 261)" />
        <path d="M116 174l5-1.5 1.5 4.2-5.2 1.5z" opacity="0.65" transform="rotate(-6 118 175)" />
      </g>

      <g transform="translate(64 242)">
        <ellipse cx="12" cy="20" rx="34" ry="6" fill="#6E4627" opacity="0.16" />
        <use href="#cake-leaf-shape" transform="translate(-8 4) rotate(198) scale(0.9)" />
        <use href="#cake-leaf-shape" transform="translate(16 18) rotate(28) scale(0.8)" />
        <use href="#cake-leaf-shape" transform="translate(-12 14) rotate(162) scale(0.65)" />
        <use href="#cake-rose-blush" transform="translate(4 -2) scale(1.1)" />
        <use href="#cake-rose-cream" transform="translate(26 12) scale(0.85)" />
        <use href="#cake-rose-blush" transform="translate(12 21) scale(0.66)" />
        <use href="#cake-bud" transform="translate(-14 18) rotate(-18) scale(0.9)" />
        <use href="#cake-leaf-shape" transform="translate(32 24) rotate(52) scale(0.55)" />
      </g>

      <g transform="translate(252 244)">
        <ellipse cx="0" cy="18" rx="32" ry="5.5" fill="#6E4627" opacity="0.16" />
        <use href="#cake-leaf-shape" transform="translate(4 2) rotate(-16) scale(0.85)" />
        <use href="#cake-leaf-shape" transform="translate(-18 10) rotate(208) scale(0.7)" />
        <use href="#cake-leaf-shape" transform="translate(18 18) rotate(68) scale(0.6)" />
        <use href="#cake-rose-blush" transform="translate(-2 -2) scale(0.95)" />
        <use href="#cake-rose-cream" transform="translate(-22 12) scale(0.7)" />
        <use href="#cake-bud" transform="translate(16 16) rotate(16) scale(0.8)" />
      </g>

      <ellipse cx="160" cy="198" rx="106" ry="17" fill="#6F4A2C" opacity="0.18" />

      <path d="M60 136v40c0 10 44.8 18 100 18s100-8 100-18v-40Z" fill="url(#cake-cream)" />
      <path d="M60 136v40c0 10 44.8 18 100 18s100-8 100-18v-40Z" fill="url(#cake-shade)" />
      <path d="M60 136v40c0 10 44.8 18 100 18s100-8 100-18v-40Z" fill="url(#cake-shade-left)" />
      <ellipse cx="160" cy="136" rx="100" ry="19" fill="url(#cake-cream-top)" />
      <ellipse
        cx="160"
        cy="136"
        rx="100"
        ry="19"
        fill="none"
        stroke="#E5C158"
        strokeOpacity="0.42"
        strokeWidth="0.8"
      />
      <ellipse
        cx="160"
        cy="136"
        rx="78"
        ry="13"
        fill="none"
        stroke="#E5C158"
        strokeOpacity="0.22"
        strokeWidth="0.7"
      />
      <ellipse cx="160" cy="140" rx="64" ry="10" fill="url(#cake-candlelight)" opacity="0.9" />

      <path
        d="M60 176c0 10 44.8 18 100 18s100-8 100-18"
        fill="none"
        stroke="#E5C158"
        strokeOpacity="0.26"
        strokeWidth="0.9"
      />

      <path
        d="M92 149c18 9 118 9 136 0"
        fill="none"
        stroke="#D9B266"
        strokeWidth="0.5"
        opacity="0.45"
      />
      <g>
        {[
          { x: 92, y: 149 },
          { x: 118, y: 153 },
          { x: 144, y: 155 },
          { x: 160, y: 155.5 },
          { x: 176, y: 155 },
          { x: 202, y: 153 },
          { x: 228, y: 149 },
        ].map((pearl) => (
          <g key={`pearl-${pearl.x}`}>
            <circle cx={pearl.x} cy={pearl.y} r="3.1" fill="#FFFAEF" stroke="#E2C99F" strokeWidth="0.55" />
            <circle cx={pearl.x - 0.9} cy={pearl.y - 1} r="0.9" fill="#FFFFFF" opacity="0.85" />
            <circle
              cx={pearl.x}
              cy={pearl.y}
              r="4"
              fill="none"
              stroke="#E5C158"
              strokeWidth="0.4"
              opacity="0.35"
            />
          </g>
        ))}
      </g>

      <g transform="translate(96 166)">
        <use href="#cake-leaf-shape" transform="translate(0 0) rotate(205) scale(0.55)" />
        <use href="#cake-rose-cream" transform="translate(6 6) scale(0.48)" />
        <use href="#cake-rose-blush" transform="translate(18 12) scale(0.36)" />
      </g>

      <g transform="translate(226 172)">
        <use href="#cake-leaf-shape" transform="translate(4 0) rotate(-15) scale(0.5)" />
        <use href="#cake-rose-blush" transform="translate(-4 8) scale(0.44)" />
      </g>

      <g transform="translate(82 207)">
        <use href="#cake-leaf-shape" transform="translate(-4 4) rotate(198) scale(0.4)" />
        <use href="#cake-leaf-shape" transform="translate(10 10) rotate(28) scale(0.34)" />
        <use href="#cake-rose-blush" transform="translate(2 0) scale(0.34)" />
        <use href="#cake-rose-cream" transform="translate(13 7) scale(0.24)" />
      </g>

      <g transform="translate(238 209)">
        <use href="#cake-leaf-shape" transform="translate(3 3) rotate(-16) scale(0.38)" />
        <use href="#cake-leaf-shape" transform="translate(-12 8) rotate(208) scale(0.3)" />
        <use href="#cake-rose-cream" transform="translate(-2 -2) scale(0.3)" />
        <use href="#cake-rose-blush" transform="translate(-11 7) scale(0.22)" />
      </g>

      <g fill="#E9C7B6" opacity="0.85">
        <ellipse cx="106" cy="214" rx="2.2" ry="1.2" transform="rotate(-20 106 214)" />
        <ellipse cx="216" cy="216" rx="2" ry="1.1" transform="rotate(14 216 216)" />
      </g>

      <g fill="#E5C158">
        <circle cx="54" cy="240" r="1.1" opacity="0.75" />
        <circle cx="266" cy="236" r="1" opacity="0.7" />
        <circle cx="244" cy="268" r="0.9" opacity="0.6" />
        <circle cx="84" cy="270" r="1" opacity="0.65" />
        <circle cx="146" cy="120" r="0.9" opacity="0.45" />
        <circle cx="214" cy="96" r="0.8" opacity="0.4" />
      </g>
    </svg>
  );
}
