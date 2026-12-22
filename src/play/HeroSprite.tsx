export function HeroSprite() {
  return (
    <>
      <defs>
        <linearGradient id="db-hood" x2=".28" y2="1">
          <stop stopColor="#92ffe4" />
          <stop offset=".23" stopColor="#38e6af" />
          <stop offset=".72" stopColor="#11ac85" />
          <stop offset="1" stopColor="#047063" />
        </linearGradient>
        <linearGradient id="db-shield" x2=".8" y2=".6">
          <stop stopColor="#55f2ba" />
          <stop offset="1" stopColor="#10584f" />
        </linearGradient>
      </defs>
      <ellipse className="db-hero-shadow" cx="83" cy="180" rx="43" ry="6" fill="#060815" opacity=".66" />
      <g className="db-hero">
        <g className="db-posture">
          <g className="db-cloak">
            <path fill="#107161" d="M75 132Q54 141 35 164L26 169Q51 181 77 163Z" />
            <path fill="#2fc898" d="M67 134Q55 136 42 152L32 159Q49 164 72 147Z" />
            <path fill="#08463f" d="M70 144L40 169Q58 169 68 159Z" />
          </g>
          <g className="db-feet" fill="#26353d">
            <path d="M67 156H82L77 173H62Z" />
            <path d="M84 156L99 154L102 175H89Z" />
            <path
              fill="#b97044"
              d="M61 164L78 165L76 174Q84 175 79 179H60Q57 178 61 164ZM87 165H102L103 172Q114 176 108 179H88Z"
            />
            <path fill="#ffc874" d="M60 164L78 165L77 169L60 168ZM87 164H102V168H87Z" />
            <path stroke="#633941" strokeWidth="3" strokeLinecap="round" d="M61 178H78M90 178H107" />
          </g>
          <g className="db-hero-body">
            <path fill="#0b7868" d="M64 130Q89 118 99 138L106 163Q80 171 58 161Z" />
            <path fill="#56dfad" d="M79 138L91 138L99 161L76 164Z" />
            <path stroke="#784437" strokeWidth="6" d="M63 152Q81 157 100 152" />
            <rect x="81" y="152" width="9" height="7" rx="2" fill="#fadb87" />
            <path
              fill="url(#db-hood)"
              d="M52 87Q68 85 81 91C111 87 121 105 115 126Q112 141 84 141Q52 142 51 116Q51 106 58 100Z"
            />
            <path fill="#c6ffdd" d="M55 90L72 94L61 100Z" opacity=".62" />
            <path fill="#087360" d="M63 122C63 95 108 94 114 114Q119 140 87 139Q64 138 63 122Z" />
            <path fill="#142d34" d="M66 119C67 100 108 98 112 116Q116 135 89 135Q65 135 66 119Z" />
            <path fill="#284c4e" d="M69 121Q89 133 111 120Q108 135 88 134Q74 134 69 121Z" />
            <path
              d="M62 112Q77 90 106 103"
              fill="none"
              stroke="#92ffca"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path fill="#ffe696" d="M87 95L91 102L87 109L83 102Z" />
            <g className="db-eyed" fill="#ddffdf">
              <g className="db-blink">
                <rect x="82" y="114" width="5.6" height="11" rx="3" />
                <rect x="102" y="113" width="5" height="10" rx="3" />
              </g>
              <path
                d="M92 124Q95 127 98 124"
                stroke="#9effd0"
                strokeWidth="1.7"
                fill="none"
                strokeLinecap="round"
              />
            </g>
            <path
              className="db-hurt"
              d="M81 116L88 120L81 123M108 114L101 118L108 121"
              fill="none"
              stroke="#fff9cd"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path fill="#dc793b" d="M59 132Q80 141 104 134L100 142Q81 149 61 138Z" />
            <path fill="#ffcf70" d="M60 130Q79 138 103 133L100 138Q79 144 59 135Z" />
            <g className="db-sword">
              <path d="M70 144L58 151L53 142L63 137Z" fill="#24ab87" />
              <path stroke="#934c32" strokeWidth="5" strokeLinecap="round" d="M65 157L52 132" />
              <path className="db-sword-light" fill="#60ffbf" d="M64 130L48 140L21 99L19 76L39 91Z" />
              <path className="db-blade" fill="#daf8f9" d="M59 131L49 137L27 98L25 84L37 93Z" />
              <path fill="#73aece" d="M54 134L25 84L37 93L59 131Z" />
              <path fill="#ffcc5c" d="M42 135L61 125L64 130L57 136L47 142Z" />
              <circle cx="60" cy="147" r="7" fill="#804839" />
              <circle cx="59" cy="145" r="5.5" fill="#ca8550" />
              <circle cx="65" cy="157" r="3" fill="#ffcf74" />
            </g>
            <g className="db-guard">
              <path d="M96 143L109 148" strokeWidth="11" strokeLinecap="round" stroke="#19564e" />
              <path fill="#a96c41" d="M97 134L115 127L127 134Q132 163 113 173Q93 167 97 134Z" />
              <path fill="#ffe69d" d="M95 133L113 125L126 132Q130 158 113 170Q94 164 95 133Z" />
              <path fill="url(#db-shield)" d="M99 136L113 130L123 135Q124 156 113 165Q98 158 99 136Z" />
              <path fill="#126651" d="M113 131L123 135Q124 156 113 165Z" />
              <path fill="#fff5bb" d="M113 136L116 143L120 145L116 148L113 156L110 149L104 146L110 143Z" />
            </g>
          </g>
        </g>
      </g>
      <g className="db-confused" opacity="0" fill="#ffe4a0">
        <path
          d="M80 71Q82 59 93 64Q100 69 91 74L88 78"
          stroke="#ffe4a0"
          strokeWidth="5"
          fill="none"
          strokeLinecap="round"
        />
        <circle cx="87" cy="85" r="3" />
      </g>
    </>
  );
}
