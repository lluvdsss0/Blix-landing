import type { Resolution } from "./types";

export function Ground() {
  return (
    <g>
      <path
        d="M-30 180V135L30 153L55 147L102 168L121 166L147 173L187 157L211 164L326 146L390 133V180Z"
        fill="#444559"
        opacity=".22"
      />
      <path d="M-30 178H390V390H-30Z" fill="url(#db-floor)" />
      <path
        d="M-30 178H390M-30 196L390 196M28 178L-8 193M148 178L131 196M260 178L287 196M62 197L27 220M202 197L209 220M340 197L376 208"
        stroke="#747388"
        strokeOpacity=".24"
        strokeWidth="1.6"
      />
      <path
        d="M9 183H42M142 183H184M128 203H163M300 202H320M335 183H359"
        stroke="#bdb6c6"
        strokeOpacity=".23"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </g>
  );
}

export function AmbientSparks() {
  return (
    <g className="db-embers" fill="#ffad44">
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <circle
          key={i}
          cx={176 - ((i * 11) % 27)}
          cy={105 + (i % 4) * 10}
          r={(i % 3) * 0.55 + 1}
          style={{ animationDelay: -i * 0.61 + "s", animationDuration: 1.55 + (i % 4) * 0.31 + "s" }}
        />
      ))}
    </g>
  );
}

function Sparks({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g transform={"translate(" + x + " " + y + ")"} fill={color}>
      <g className="db-burst" opacity="0">
        {Array.from({ length: 12 }, (_, i) => (
          <g transform={"rotate(" + (i * 30 + 6) + ")"} key={i}>
            <path d={i % 2 ? "M-2 12L0 36L2 12Z" : "M-3 15L0 49L3 15Z"} />
            <circle cy={i % 2 ? 40 : 54} r={(i % 3) + 1} />
          </g>
        ))}
      </g>
    </g>
  );
}

export function BattleEffects({ result }: { result: Resolution }) {
  const { attack, correct, final } = result;
  const win = correct && final;
  const slam = attack === "claw" || attack === "smash";
  const barrier = attack === "fireball" || attack === "smash";
  const x = win
    ? 221
    : attack === "wave"
      ? 94
      : attack === "claw"
        ? 110
        : barrier
          ? 140
          : attack === "breath"
            ? 59
            : 86;
  const y = win
    ? 108
    : attack === "wave" || attack === "claw"
      ? 172
      : attack === "flare"
        ? 62
        : attack === "smash"
          ? 128
          : 139;
  return (
    <>
      {final && !correct && (
        <circle className="db-wind" opacity="0" cx="230" cy="96" r="95" fill="url(#db-ember)" />
      )}
      {attack === "wave" && (
        <g className="db-wave" opacity="0">
          <path d="M30 177Q33 154 65 146L57 157L94 141L84 157Q136 138 185 157L235 179Z" fill="#ff5429" />
          <path d="M33 176Q49 154 72 157L64 165Q91 153 126 158L110 165Q155 157 208 178Z" fill="#ffb02f" />
          <path d="M40 175Q64 165 82 169L112 164L103 171L151 174Z" fill="#fff49c" />
        </g>
      )}
      {slam && correct && (
        <g transform={"translate(" + x + " 178)"}>
          <g className="db-crack" opacity="0">
            <path
              d="M-52 -1L-14 -4L0 0L42 -3L12 3L31 8L10 6L18 17L4 8L-11 12L-7 6L-33 10L-17 3Z"
              fill="#0b0810"
              stroke="#fc9154"
              strokeWidth="1"
            />
          </g>
        </g>
      )}
      {(attack === "claw" ||
        attack === "breath" ||
        attack === "rebound" ||
        attack === "wave" ||
        attack === "dash") && (
        <g className="db-dust" opacity="0" fill="#c6bdab">
          {[34, 51, 70, 95, 111, 125].map((cx, i) => (
            <circle cx={cx} cy={175 - (i % 2) * 4} r={5 + (i % 3) * 3} key={cx} />
          ))}
        </g>
      )}
      {barrier && (
        <g className="db-wall" opacity="0">
          <path d="M123 101Q162 134 132 175Q113 165 113 140Z" fill="#57ffd7" fillOpacity=".42" />
          <path
            d="M123 101Q162 134 132 175"
            fill="none"
            stroke="#aeffea"
            strokeWidth="4"
            strokeLinecap="round"
          />
          {attack === "smash" && (
            <path
              className="db-splinter"
              opacity="0"
              d="M142 124L128 135L137 147L119 161M128 135L119 128M136 147L145 151"
              fill="none"
              stroke="#ffe0bf"
              strokeWidth="3"
            />
          )}
        </g>
      )}
      {attack === "fireball" && (
        <>
          <g className="db-orb" opacity="0">
            <path d="M142 137Q151 111 195 109L180 119L204 114Q185 140 156 148Z" fill="#ff522d" />
            <circle fill="#ff9e1d" cx="154" cy="136" r="14" />
            <circle fill="#fffcc3" cx="152" cy="136" r="9" />
          </g>
          <path
            className="db-deflect"
            opacity="0"
            d="M165 86Q136 153 181 174Q153 165 145 142Q140 111 165 86Z"
            fill="#ffc143"
          />
        </>
      )}
      {["flare", "breath", "timeout"].includes(attack) && (
        <g className="db-flame" opacity="0">
          <path
            d={
              "M190 111 Q150 " +
              (y - 20) +
              " " +
              (x + 10) +
              " " +
              (y - 22) +
              " l10 9 -42 10 14 6 -17 11 50 -2 -5 9 Q140 " +
              (y + 12) +
              " 191 119Z"
            }
            fill="#ff5127"
          />
          <path
            d={
              "M189 115Q140 " +
              (y - 8) +
              " " +
              x +
              " " +
              (y - 8) +
              " l9 6 -21 9 44 -1 -4 6 Q142 " +
              y +
              " 189 115Z"
            }
            fill="#ffc030"
          />
          <path d={"M182 115L" + x + " " + (y + 1) + "l30 6Z"} fill="#fffac4" />
        </g>
      )}
      {win && (
        <>
          <g className="db-trail" opacity="0">
            <path
              d={
                attack === "dive"
                  ? "M96 93Q148 -40 227 107Q166 36 96 93Z"
                  : "M11 151Q90 106 237 100L131 140L159 141L43 154L98 139Z"
              }
              fill="#40ffae"
              opacity=".66"
            />
            <path d="M175 146Q211 141 236 72Q248 135 175 146Z" fill="#d2ffe3" />
          </g>
          {attack === "rebound" && (
            <path
              className="db-rebound"
              opacity="0"
              fill="#9affc7"
              d="M-10 73L23 125L-4 115L21 172L-13 142Z"
            />
          )}
          <g className="db-stars" opacity="0" fill="#ffdd66">
            {[198, 229, 262].map((cx, i) => (
              <path
                key={cx}
                transform={"translate(" + cx + " " + (i === 1 ? 73 : 88) + ")"}
                d="M0 -12L4 -4L13 -3L6 3L8 12L0 8L-8 12L-6 3L-13 -3L-4 -4Z"
              />
            ))}
          </g>
          <g className="db-poof" opacity="0" fill="#d9cfce">
            {[196, 218, 246, 283, 310].map((cx, i) => (
              <circle cx={cx} cy={163 - (i % 2) * 14} r={14 + (i % 3) * 6} key={cx} />
            ))}
          </g>
        </>
      )}
      <Sparks x={x} y={y} color={win ? "#fff799" : correct && barrier ? "#afffe4" : "#ffd05f"} />
    </>
  );
}
