import {chartHistory,type Trade} from './chartHistory'
import { useMemo } from "react";
export function Candles({
  round,
  outcomes,
  animate = false,
}: {
  round: string;
  outcomes: Trade[];
  animate?: boolean;
  playing?: boolean;
}) {
  const all = useMemo(() => chartHistory(round, outcomes).slice(-12), [round, outcomes]);
  const low = Math.min(...all.map((x) => Math.min(x.open, x.close)));
  const high = Math.max(...all.map((x) => Math.max(x.open, x.close)));
  const step = Math.min(0.32, 184 / (high - low));
  const y = (value: number) => 111 + ((high + low) / 2 - value) * step;
  return (
    <svg
      className="candle-chart"
      role="img"
      aria-label="Биржевой график"
      viewBox="0 0 360 222"
      preserveAspectRatio="none"
    >
      <path
        d="M0 37H360 M0 74H360 M0 111H360 M0 148H360 M0 185H360 M60 0V222 M120 0V222 M180 0V222 M240 0V222 M300 0V222"
        stroke="#ffffff13"
        strokeWidth="1"
      />
      {all.map(({ open, close, correct, id, top, bottom }, i) => {
        const height = Math.abs(close - open) * step;
        const latest = i === all.length - 1 && correct !== null;
        return (
          <g
            className="candle-position"
            key={id}
            fill={correct === null ? "#e9e9e9" : correct ? "#94f71b" : "#ff2347"}
            style={{ transform: "translate(" + (i * 30 + 3) + "px," + y(open) + "px)" }}
          >
            <g
              className={animate && latest ? "incoming-candle" : undefined}
              data-open={open}
              data-close={close}
              data-direction={close > open ? "up" : "down"}
            >
              <g transform={close > open ? "scale(1 -1)" : undefined}>
                <rect
                  x={11}
                  y={-(close > open ? bottom : top) * step}
                  width="2"
                  height={height + (top + bottom) * step}
                  rx="1"
                />
                <rect width={24} height={height} rx="2.5" />
              </g>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
