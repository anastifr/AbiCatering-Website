export default function AbiMascot({ className = "h-48 w-48" }) {
  return (
    <svg
      viewBox="0 0 260 260"
      className={className}
      role="img"
      aria-label="Maskot Koki ABI Catering"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="abiBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fef3c7" />
          <stop offset="100%" stopColor="#fde68a" />
        </linearGradient>
        <linearGradient id="abiApron" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ef4444" />
          <stop offset="100%" stopColor="#b91c1c" />
        </linearGradient>
        <linearGradient id="abiCloche" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f5f5f4" />
          <stop offset="55%" stopColor="#d6d3d1" />
          <stop offset="100%" stopColor="#a8a29e" />
        </linearGradient>
      </defs>

      {/* Lingkaran latar */}
      <circle cx="130" cy="136" r="108" fill="url(#abiBg)" />
      <circle cx="130" cy="136" r="98" fill="#fffbf0" stroke="#facc15" strokeWidth="3" />

      {/* Aksen bintang kecil */}
      <circle cx="48" cy="84" r="4" fill="#facc15" />
      <circle cx="212" cy="76" r="5" fill="#2e7d4f" opacity="0.25" />
      <circle cx="214" cy="186" r="4" fill="#d42420" opacity="0.25" />

      {/* Bayangan tubuh */}
      <ellipse cx="122" cy="216" rx="58" ry="8" fill="#e7e5e4" />

      {/* Badan & Baju Koki */}
      <path
        d="M66 212 C66 172, 86 154, 122 154 C158 154, 178 172, 178 212 Z"
        fill="#ffffff"
        stroke="#e7e5e4"
        strokeWidth="2"
      />

      {/* Celemek Merah */}
      <path
        d="M88 158 L156 158 L164 212 L80 212 Z"
        fill="url(#abiApron)"
      />
      {/* Kantong Celemek */}
      <path
        d="M100 184 L144 184 L142 204 C142 207, 139 209, 136 209 L108 209 C105 209, 102 207, 102 204 Z"
        fill="#b91c1c"
        opacity="0.6"
      />
      <rect x="103" y="187" width="38" height="14" rx="7" fill="#facc15" />
      <text
        x="122"
        y="197.5"
        textAnchor="middle"
        fontSize="9.5"
        fontWeight="800"
        fill="#b91c1c"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        ABI
      </text>

      {/* Syal Hijau */}
      <path d="M100 154 L122 172 L144 154 Z" fill="#2e7d4f" />
      <path d="M116 164 L122 178 L128 164 Z" fill="#166534" />

      {/* Leher */}
      <rect x="112" y="142" width="20" height="16" rx="8" fill="#f3c19d" />

      {/* Telinga */}
      <circle cx="80" cy="112" r="9" fill="#f3c19d" />
      <circle cx="164" cy="112" r="9" fill="#f3c19d" />

      {/* Kepala */}
      <rect x="82" y="72" width="80" height="76" rx="38" fill="#fbd3b6" />
      {/* Shading dagu lembut */}
      <path
        d="M92 138 Q122 150 152 138"
        fill="none"
        stroke="#e8b490"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Rambut */}
      <path
        d="M82 102 C82 76, 102 68, 122 68 C142 68, 162 76, 162 102 C152 88, 136 86, 122 89 C108 86, 92 88, 82 102 Z"
        fill="#292524"
      />

      {/* Topi Koki Modern */}
      <path
        d="M78 72 C64 52, 82 30, 102 36 C112 22, 132 22, 142 36 C162 30, 180 52, 166 72 L160 84 L84 84 Z"
        fill="#ffffff"
        stroke="#e7e5e4"
        strokeWidth="2"
      />
      {/* Lipatan topi */}
      <path d="M104 42 Q106 58 104 72" stroke="#e7e5e4" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <path d="M122 36 Q122 54 122 72" stroke="#e7e5e4" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <path d="M140 42 Q138 58 140 72" stroke="#e7e5e4" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      {/* Pita topi merah */}
      <rect x="83" y="73" width="78" height="12" rx="6" fill="#d42420" />

      {/* Mata & Alis Ekspresif */}
      <path d="M97 101 Q105 95 113 101" fill="none" stroke="#292524" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M131 101 Q139 95 147 101" fill="none" stroke="#292524" strokeWidth="2.5" strokeLinecap="round" />
      <ellipse cx="105" cy="112" rx="4.5" ry="5.5" fill="#292524" />
      <circle cx="106.5" cy="110" r="1.6" fill="#ffffff" />
      <ellipse cx="139" cy="112" rx="4.5" ry="5.5" fill="#292524" />
      <circle cx="140.5" cy="110" r="1.6" fill="#ffffff" />

      {/* Pipi */}
      <ellipse cx="94" cy="121" rx="6.5" ry="3.5" fill="#fb7185" opacity="0.4" />
      <ellipse cx="150" cy="121" rx="6.5" ry="3.5" fill="#fb7185" opacity="0.4" />

      {/* Senyum Lebar Ramah */}
      <path
        d="M108 124 Q122 137 136 124 Z"
        fill="#b91c1c"
      />
      <path
        d="M114 130 Q122 134 130 130"
        fill="none"
        stroke="#fca5a5"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {/* Tangan Kiri Melambai Ramah */}
      <path
        d="M72 174 C56 168, 52 154, 58 144"
        fill="none"
        stroke="#ffffff"
        strokeWidth="15"
        strokeLinecap="round"
      />
      <circle cx="56" cy="142" r="10" fill="#fbd3b6" />

      {/* Tangan Kanan Memegang Nampan Saji (Cloche) */}
      <path
        d="M168 178 C184 176, 194 170, 198 162"
        fill="none"
        stroke="#ffffff"
        strokeWidth="15"
        strokeLinecap="round"
      />
      {/* Uap hangat di atas tudung saji */}
      <path d="M188 112 Q184 104 189 96" fill="none" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
      <path d="M200 108 Q196 100 201 92" fill="none" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />

      {/* Tudung Saji Perak */}
      <circle cx="198" cy="124" r="4.5" fill="#a8a29e" />
      <path
        d="M166 156 C166 134, 180 126, 198 126 C216 126, 230 134, 230 156 Z"
        fill="url(#abiCloche)"
      />
      <path
        d="M176 146 C180 135, 190 131, 198 131"
        fill="none"
        stroke="#ffffff"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.7"
      />
      {/* Piring Nampan */}
      <rect x="160" y="155" width="76" height="7" rx="3.5" fill="#78716c" />
      <circle cx="192" cy="166" r="9.5" fill="#fbd3b6" />
    </svg>
  );
}
