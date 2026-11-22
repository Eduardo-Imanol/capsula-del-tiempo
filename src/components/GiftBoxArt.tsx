import { motion, useReducedMotion } from "framer-motion";

export function GiftBoxArt({ opening }: { opening: boolean }) {
  const reduceMotion = useReducedMotion();

  return (
    <svg
      viewBox="0 0 320 340"
      className="h-full w-full select-none"
      aria-hidden
      focusable="false"
    >
      <defs>
        <linearGradient id="gift-silk" x1="0" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor="#FFF9F2" />
          <stop offset="0.38" stopColor="#F8E9D9" />
          <stop offset="0.72" stopColor="#F1DCC8" />
          <stop offset="1" stopColor="#E4C9B5" />
        </linearGradient>
        <linearGradient id="gift-shade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#B58E66" stopOpacity="0" />
          <stop offset="1" stopColor="#8F6A45" stopOpacity="0.42" />
        </linearGradient>
        <linearGradient id="gift-lid" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFBF6" />
          <stop offset="0.4" stopColor="#F9EBDD" />
          <stop offset="0.78" stopColor="#F1DCC8" />
          <stop offset="1" stopColor="#E3C7B2" />
        </linearGradient>
        <linearGradient id="gift-under-lid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7F5D3C" stopOpacity="0.34" />
          <stop offset="1" stopColor="#7F5D3C" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="gift-gold" x1="0" y1="0" x2="1" y2="0.2">
          <stop offset="0" stopColor="#9C6F35" />
          <stop offset="0.22" stopColor="#E8C382" />
          <stop offset="0.45" stopColor="#FFF0C8" />
          <stop offset="0.66" stopColor="#E8C382" />
          <stop offset="0.86" stopColor="#C19450" />
          <stop offset="1" stopColor="#8A5F2B" />
        </linearGradient>
        <linearGradient id="gift-gold-bow" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FBF0CF" />
          <stop offset="0.3" stopColor="#EED9A4" />
          <stop offset="0.6" stopColor="#DDBB78" />
          <stop offset="1" stopColor="#A97A3F" />
        </linearGradient>
        <linearGradient id="gift-gold-deep" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#E3C179" />
          <stop offset="0.5" stopColor="#C99A4C" />
          <stop offset="1" stopColor="#8D6230" />
        </linearGradient>
        <radialGradient id="gift-aura" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#F5D5B8" stopOpacity="0.55" />
          <stop offset="0.55" stopColor="#C8BFE0" stopOpacity="0.18" />
          <stop offset="1" stopColor="#C8BFE0" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="gift-floor" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#5E4A58" stopOpacity="0.28" />
          <stop offset="0.6" stopColor="#6B5A6B" stopOpacity="0.14" />
          <stop offset="1" stopColor="#6B5A6B" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="gift-flash" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#FFFDF3" stopOpacity="0.95" />
          <stop offset="0.5" stopColor="#F7E2A8" stopOpacity="0.5" />
          <stop offset="1" stopColor="#F7E2A8" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="gift-ribbon-light" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFF6D8" stopOpacity="0.9" />
          <stop offset="1" stopColor="#FFF6D8" stopOpacity="0" />
        </linearGradient>
      </defs>

      <ellipse cx="160" cy="196" rx="150" ry="142" fill="url(#gift-aura)" />

      <motion.circle
        cx="160"
        cy="196"
        r="24"
        fill="url(#gift-flash)"
        animate={opening ? { scale: 6.4, opacity: [0.9, 0] } : { scale: 1, opacity: 0 }}
        transition={{ duration: 0.9, ease: "easeOut" }}
        style={{ transformBox: "fill-box", transformOrigin: "center" }}
      />

      <ellipse cx="160" cy="313" rx="112" ry="16" fill="url(#gift-floor)" />
      <ellipse cx="160" cy="309" rx="74" ry="7" fill="#6B4A2F" opacity="0.12" />
      <ellipse cx="160" cy="303" rx="94" ry="7" fill="#6B4A2F" opacity="0.16" />

      <motion.g
        animate={opening ? { y: 18, scale: 0.95, opacity: 0 } : { y: 0, scale: 1, opacity: 1 }}
        transition={{ duration: 0.55, delay: opening ? 0.22 : 0, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformBox: "fill-box", transformOrigin: "center bottom" }}
      >
        <rect x="64" y="166" width="192" height="138" rx="15" fill="url(#gift-silk)" />
        <rect x="64" y="166" width="192" height="138" rx="15" fill="none" stroke="#C9A678" strokeOpacity="0.35" />
        <rect x="212" y="166" width="44" height="138" rx="15" fill="url(#gift-shade)" />
        <rect x="71" y="171" width="178" height="14" rx="7" fill="#7F5D3C" opacity="0.1" />
        <path
          d="M82 222c26 13 50 13 76 3"
          fill="none"
          stroke="#FFFDF8"
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.55"
        />
        <path
          d="M88 268c30 9 54 7 78-2"
          fill="none"
          stroke="#FFFDF8"
          strokeWidth="1.3"
          strokeLinecap="round"
          opacity="0.28"
        />
        <path
          d="M72 175c8 22 10 48 8 74"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.3"
        />

        <rect x="78" y="188" width="164" height="98" rx="10" fill="none" stroke="#C9A678" strokeOpacity="0.2" />
        <path
          d="M88 200c7 1 11 5 13 12M232 200c-7 1-11 5-13 12M88 278c7-1 11-5 13-12M232 278c-7-1-11-5-13-12"
          fill="none"
          stroke="#C9A678"
          strokeOpacity="0.35"
          strokeWidth="0.8"
          strokeLinecap="round"
        />
        <rect x="64" y="290" width="192" height="2" fill="#C9A678" opacity="0.45" />
        {[86, 104, 122, 140, 180, 198, 216, 234].map((x, index) => (
          <circle
            key={x}
            cx={x}
            cy="295"
            r={index % 2 === 0 ? 1.9 : 1.4}
            fill="#F6E4BB"
            stroke="#B8894B"
            strokeWidth="0.6"
            opacity="0.9"
          />
        ))}

        <rect x="148" y="166" width="24" height="140" fill="url(#gift-gold)" />
        <rect x="153" y="166" width="4" height="140" fill="url(#gift-ribbon-light)" opacity="0.55" />
        <rect x="166" y="166" width="2" height="140" fill="#8A5F2B" opacity="0.25" />
        <line
          x1="160"
          y1="188"
          x2="160"
          y2="292"
          stroke="#8A5F2B"
          strokeWidth="0.8"
          strokeDasharray="2 7"
          opacity="0.28"
        />
        {[214, 244, 274].map((y) => (
          <g key={y} transform={`translate(160 ${y})`} fill="#FFF3CB" opacity="0.8">
            <path d="M0 -4.4 1.2 -1.2 4.4 0 1.2 1.2 0 4.4 -1.2 1.2 -4.4 0 -1.2 -1.2Z" />
          </g>
        ))}
        <rect x="58" y="174" width="204" height="24" fill="url(#gift-under-lid)" opacity="0.6" />
      </motion.g>

      <motion.g
        animate={opening ? { y: -92, rotate: -8, opacity: 0 } : { y: 0, rotate: 0, opacity: 1 }}
        transition={opening ? { duration: 0.78, ease: [0.22, 1, 0.36, 1] } : { duration: 0.25 }}
        style={{ transformBox: "fill-box", transformOrigin: "center bottom" }}
      >
        <rect x="60" y="176" width="200" height="10" fill="url(#gift-floor)" opacity="0.35" />
        <rect x="46" y="124" width="228" height="54" rx="17" fill="url(#gift-lid)" />
        <rect
          x="46"
          y="124"
          width="228"
          height="54"
          rx="17"
          fill="none"
          stroke="#C9A678"
          strokeOpacity="0.42"
        />
        <rect x="52" y="130" width="216" height="42" rx="12" fill="none" stroke="#B8894B" strokeOpacity="0.24" />
        <rect x="55" y="129" width="82" height="9" rx="4.5" fill="#FFFFFF" opacity="0.55" />
        <path d="M62 160L128 126H158L78 172Z" fill="#FFFFFF" opacity="0.16" />
        <path d="M206 130L240 130L198 172H166Z" fill="#8F6A45" opacity="0.05" />
        <rect x="46" y="168" width="228" height="4" rx="2" fill="#C9A678" opacity="0.5" />

        <rect x="46" y="155" width="228" height="15" fill="url(#gift-gold)" opacity="0.95" />
        <rect x="46" y="156" width="228" height="2" fill="#FFF6D8" opacity="0.7" />
        <rect x="46" y="167" width="228" height="1.5" fill="#8A5F2B" opacity="0.3" />

        <rect x="148" y="124" width="24" height="55" fill="url(#gift-gold)" />
        <rect x="153" y="124" width="4" height="55" fill="url(#gift-ribbon-light)" opacity="0.6" />

        <ellipse cx="160" cy="145" rx="22" ry="10" fill="#6B4A2F" opacity="0.16" />

        <path
          d="M156 142C144 170 134 192 126 212L121 223 138 215C144 196 153 173 166 148Z"
          fill="url(#gift-gold-deep)"
        />
        <path
          d="M164 142C176 170 186 192 194 212L199 223 182 215C176 196 167 173 154 148Z"
          fill="url(#gift-gold-deep)"
        />
        <path
          d="M153 148C141 174 132 194 126 210"
          fill="none"
          stroke="#FFF2C9"
          strokeWidth="1.1"
          strokeLinecap="round"
          opacity="0.55"
        />
        <path
          d="M167 148C179 174 188 194 194 210"
          fill="none"
          stroke="#FFF2C9"
          strokeWidth="1.1"
          strokeLinecap="round"
          opacity="0.45"
        />
        <path
          d="M158 147C149 174 142 194 136 212"
          fill="none"
          stroke="#8A5F2B"
          strokeWidth="0.7"
          strokeLinecap="round"
          opacity="0.28"
        />
        <path
          d="M162 147C171 174 178 194 184 212"
          fill="none"
          stroke="#8A5F2B"
          strokeWidth="0.7"
          strokeLinecap="round"
          opacity="0.22"
        />

        <path
          fillRule="evenodd"
          d="M155 136C144 108 113 95 96 105 80 114 90 143 120 153 135 158 151 148 155 136ZM141 130C133 116 117 111 107 117 97 123 104 134 121 140 130 143 138 138 141 130Z"
          fill="url(#gift-gold-bow)"
        />
        <path
          d="M155 136C146 148 128 154 113 150"
          fill="none"
          stroke="#8A5F2B"
          strokeWidth="1"
          strokeLinecap="round"
          opacity="0.22"
        />
        <path
          d="M105 124C118 112 138 116 150 131"
          fill="none"
          stroke="#FFF8DE"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.7"
        />
        <path
          d="M141 130C133 116 117 111 107 117"
          fill="none"
          stroke="#8A5F2B"
          strokeWidth="0.7"
          strokeLinecap="round"
          opacity="0.24"
        />
        <path
          d="M121 140C130 143 138 138 141 130"
          fill="none"
          stroke="#FFF8DE"
          strokeWidth="0.9"
          strokeLinecap="round"
          opacity="0.38"
        />
        <path
          fillRule="evenodd"
          d="M165 136C176 108 207 95 224 105 240 114 230 143 200 153 185 158 169 148 165 136ZM179 130C187 116 203 111 213 117 223 123 216 134 199 140 190 143 182 138 179 130Z"
          fill="url(#gift-gold-bow)"
        />
        <path
          d="M165 136C174 148 192 154 207 150"
          fill="none"
          stroke="#8A5F2B"
          strokeWidth="1"
          strokeLinecap="round"
          opacity="0.18"
        />
        <path
          d="M215 124C202 112 182 116 170 131"
          fill="none"
          stroke="#FFF8DE"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.6"
        />
        <path
          d="M179 130C187 116 203 111 213 117"
          fill="none"
          stroke="#8A5F2B"
          strokeWidth="0.7"
          strokeLinecap="round"
          opacity="0.2"
        />
        <path
          d="M199 140C190 143 182 138 179 130"
          fill="none"
          stroke="#FFF8DE"
          strokeWidth="0.9"
          strokeLinecap="round"
          opacity="0.34"
        />
        <ellipse
          cx="160"
          cy="136"
          rx="16"
          ry="13.5"
          fill="url(#gift-gold-deep)"
          stroke="#8A5F2B"
          strokeOpacity="0.35"
          strokeWidth="0.6"
        />
        <ellipse cx="160" cy="136" rx="11.5" ry="9" fill="url(#gift-gold-bow)" />
        <ellipse cx="156" cy="131.5" rx="6" ry="3.2" fill="#FFF4CE" opacity="0.55" />
        <path
          d="M149 137c6-5 16-5 22 0"
          fill="none"
          stroke="#7A5528"
          strokeWidth="0.9"
          strokeLinecap="round"
          opacity="0.45"
        />

        <circle cx="58" cy="139" r="2.3" fill="#F8E7B2" opacity="0.95" />
        <circle cx="262" cy="139" r="2.3" fill="#F8E7B2" opacity="0.95" />
        <circle cx="58" cy="139" r="4.6" fill="none" stroke="#B8894B" strokeWidth="0.6" opacity="0.45" />
        <circle cx="262" cy="139" r="4.6" fill="none" stroke="#B8894B" strokeWidth="0.6" opacity="0.45" />
      </motion.g>

      <g fill="#F3D98B">
        <g
          className={reduceMotion ? undefined : "animate-twinkle"}
          style={{ transformBox: "fill-box", transformOrigin: "center", animationDelay: "0.2s" }}
          transform="translate(40 112)"
        >
          <path d="M0 -8 2.2 -2.2 8 0 2.2 2.2 0 8 -2.2 2.2 -8 0 -2.2 -2.2Z" />
        </g>
        <g
          className={reduceMotion ? undefined : "animate-twinkle"}
          style={{ transformBox: "fill-box", transformOrigin: "center", animationDelay: "1.4s" }}
          transform="translate(278 98)"
        >
          <path d="M0 -10 2.6 -2.6 10 0 2.6 2.6 0 10 -2.6 2.6 -10 0 -2.6 -2.6Z" />
        </g>
        <g
          className={reduceMotion ? undefined : "animate-twinkle"}
          style={{ transformBox: "fill-box", transformOrigin: "center", animationDelay: "2.3s" }}
          transform="translate(298 188)"
        >
          <path d="M0 -6 1.6 -1.6 6 0 1.6 1.6 0 6 -1.6 1.6 -6 0 -1.6 -1.6Z" opacity="0.8" />
        </g>
        <g
          className={reduceMotion ? undefined : "animate-twinkle"}
          style={{ transformBox: "fill-box", transformOrigin: "center", animationDelay: "3s" }}
          transform="translate(24 232)"
        >
          <path d="M0 -5 1.4 -1.4 5 0 1.4 1.4 0 5 -1.4 1.4 -5 0 -1.4 -1.4Z" opacity="0.7" />
        </g>
        <g
          className={reduceMotion ? undefined : "animate-twinkle"}
          style={{ transformBox: "fill-box", transformOrigin: "center", animationDelay: "0.9s" }}
          transform="translate(250 78)"
        >
          <path d="M0 -4 1.1 -1.1 4 0 1.1 1.1 0 4 -1.1 1.1 -4 0 -1.1 -1.1Z" opacity="0.65" />
        </g>
      </g>
    </svg>
  );
}
