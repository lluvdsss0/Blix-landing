function DragonHead({ badge = false }: { badge?: boolean }) {
  return (
    <g className="db-head">
      <path fill="#802942" d="M197 85Q189 71 191 49Q202 66 217 67L225 88Z" />
      <path fill="#ffd88b" d="M196 82Q186 68 191 50Q196 65 209 70Z" />
      <path fill="#bb3c50" d="M208 68L219 52L228 63L242 48L244 71L257 67L262 84Z" />
      <g className="db-jaw">
        <path fill="#992942" d="M181 109Q175 129 199 130L237 119L239 104Z" />
        <path fill="#ffc16a" d="M181 115Q180 134 222 118L229 108Z" />
      </g>
      <path fill="#521e3a" d="M181 110L230 103L221 116Q196 125 181 116Z" />
      <ellipse className="db-mouth" fill="#ff7429" cx="197" cy="114" rx="14" ry="5" />
      <path
        fill={badge ? "#d74951" : "url(#db-scales)"}
        d="M194 89C195 66 212 60 233 63Q258 65 263 94L270 105L253 104L259 115L238 108Q223 120 202 113Q177 121 173 110Q165 95 181 93Z"
      />
      <path
        fill="#ff8964"
        d="M199 79Q205 60 234 66Q216 65 199 79ZM174 105Q170 95 186 96L197 99Q182 98 174 105Z"
      />
      <path fill="#87203f" d="M240 94L273 79Q276 94 252 100L263 107L241 103Z" />
      <path fill="#ed5d55" d="M244 94L270 80Q269 89 254 94Z" />
      <path fill="#d78355" d="M229 73Q255 67 265 44Q265 70 245 81Z" />
      <path fill="#ffe1a0" d="M230 71Q255 64 265 43Q263 64 241 76Z" />
      <path d="M206 83Q218 86 236 77Q235 102 217 101Q206 101 206 83Z" fill="#501934" />
      <g className="db-dragon-eye">
        <path d="M209 86Q222 87 233 81Q230 99 218 98Q210 98 209 86Z" fill="#ffb02d" />
        <path fill="#ffec89" d="M210 87Q220 88 230 84Q219 102 210 87Z" />
        <ellipse cx="216" cy="91" rx="2.8" ry="6" fill="#391730" />
        <circle cx="221" cy="90" r="2" fill="#fff7c0" />
      </g>
      <path
        d="M202 79L212 84Q224 84 237 76"
        fill="none"
        stroke="#fe7657"
        strokeWidth="4"
        strokeLinecap="round"
      />
      {!badge && (
        <path
          className="db-spiral"
          opacity="0"
          stroke="#ffed96"
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
          d="M220 91C220 96 212 93 216 88S230 89 226 95S208 100 209 87Q211 77 226 82"
        />
      )}
      <path
        fill="#561634"
        d="M180 104Q186 98 187 105Q181 109 180 104ZM195 103Q200 100 200 106Q194 108 195 103Z"
      />
      <path fill="#ffe5aa" d="M187 115L192 122L195 115ZM210 114L217 123L220 114Z" />
      <path
        d="M179 113Q194 118 209 113Q223 116 231 111"
        stroke="#6b1f38"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
      <path fill="#ff9468" d="M231 103L236 98L239 103L235 107ZM243 100L246 96L250 99L247 103Z" />
    </g>
  );
}

export function DragonBadge() {
  return (
    <svg viewBox="162 36 118 105" aria-hidden>
      <DragonHead badge />
    </svg>
  );
}

export function DragonSprite() {
  return (
    <>
      <defs>
        <linearGradient id="db-scales" x2=".24" y2="1">
          <stop stopColor="#ff715a" />
          <stop offset=".37" stopColor="#cf3c52" />
          <stop offset=".75" stopColor="#9b2848" />
          <stop offset="1" stopColor="#652140" />
        </linearGradient>
        <linearGradient id="db-belly" x2=".18" y2="1">
          <stop stopColor="#ffea8b" />
          <stop offset=".48" stopColor="#ff9e38" />
          <stop offset="1" stopColor="#ce4838" />
        </linearGradient>
        <radialGradient id="db-ember">
          <stop stopColor="#fff199" />
          <stop offset=".38" stopColor="#ff7a0e" />
          <stop offset="1" stopColor="#ff402c" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse fill="#090616" cx="268" cy="180" rx="77" ry="9" opacity=".65" />
      <g className="db-dragon">
        <g className="db-tail">
          <path fill="#a83449" d="M297 144L308 137L317 145L325 133L329 147L340 143L338 155L310 171Z" />
          <path d="M273 144Q342 177 338 113C366 172 322 187 268 169Z" fill="url(#db-scales)" />
          <path fill="#f88548" d="M294 171Q341 177 343 138Q342 178 301 175Z" />
          <path fill="#e24f48" d="M339 127L322 113L327 102L332 107L337 87Q352 104 339 127Z" />
          <path fill="#ffb942" d="M337 117L329 106L336 110L339 100L342 109Z" />
        </g>
        <g className="db-wings">
          <path fill="#762444" d="M244 111Q233 49 258 26L262 40L279 26L284 63L264 107Z" />
          <path
            fill="#90304e"
            d="M262 117Q268 46 296 32Q318 23 347 30Q323 50 340 79Q318 75 318 110Q302 98 285 132Z"
          />
          <path fill="#e85a4e" d="M273 110Q276 44 311 37Q292 58 300 94Q280 96 273 110Z" />
          <path fill="#bf3e4b" d="M307 91Q299 57 326 38Q316 61 326 71Q312 75 307 91Z" />
          <path fill="#f97758" d="M266 87Q271 39 299 30Q321 23 348 30Q288 27 275 81Z" />
          <path fill="#ffd289" d="M291 37L298 22L303 34Z" />
        </g>
        <g className="db-chest">
          <path fill="#ce4853" d="M260 110L272 86L278 104L295 99L291 121L309 124L295 148Z" />
          <path d="M215 96Q254 70 292 116C331 166 293 181 252 176Q219 173 222 143Z" fill="url(#db-scales)" />
          <path d="M226 104Q249 104 259 134Q270 147 281 170Q225 181 226 139Z" fill="url(#db-belly)" />
          <path
            d="M229 128Q245 125 256 130M228 140Q246 137 263 143M233 154Q256 151 270 157M245 166L272 166"
            stroke="#be5529"
            strokeWidth="2.4"
            fill="none"
            opacity=".55"
          />
          <ellipse className="db-core" fill="url(#db-ember)" cx="237" cy="128" rx="25" ry="28" />
          <path fill="#ee6755" d="M266 117L273 112L278 118L271 124ZM278 127L284 120L290 126L285 132Z" />
          <path
            fill="url(#db-scales)"
            d="M263 169C258 150 263 136 282 134Q307 133 301 159L296 169Q305 172 299 179H258Q251 171 263 169Z"
          />
          <path
            fill="#ffda87"
            d="M267 172Q257 171 254 179L264 179ZM277 172Q270 171 268 179H275ZM287 172Q281 172 279 179H286Z"
          />
          <path fill="#7b2643" d="M260 118Q264 143 249 156L243 171L229 167L235 143Z" />
        </g>
        <DragonHead />
        <g className="db-forearm" opacity="0">
          <path fill="#862242" d="M253 136Q253 126 237 130L147 130L143 155L237 156Q252 160 253 136Z" />
          <path fill="#c13b4a" d="M244 132L149 132L151 142L231 141Z" />
          <path fill="#fa7754" d="M227 132L217 136L220 132ZM211 132L200 136L202 132Z" />
        </g>
        <g className="db-paw">
          <path
            fill="url(#db-scales)"
            d="M225 153Q236 142 246 154L248 169Q254 177 244 179H216Q209 175 219 166Z"
          />
          <path
            fill="#ffda8b"
            d="M221 171Q213 171 209 180L219 179ZM231 171Q224 171 221 180L230 179ZM240 171Q234 171 232 180L240 179Z"
          />
          <path
            stroke="#f3634f"
            strokeWidth="3"
            strokeLinecap="round"
            d="M226 158Q231 152 238 155"
            fill="none"
          />
        </g>
      </g>
      <g className="db-smoke" fill="#d3d5e0">
        {[0, 1, 2].map((n) => (
          <circle
            key={n}
            cx={176 - n * 2}
            cy="112"
            r={3 + n * 1.3}
            style={{ animationDelay: -n * 0.8 + "s" }}
          />
        ))}
      </g>
    </>
  );
}
