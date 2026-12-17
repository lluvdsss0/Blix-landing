// Geometry is in stage pixels. One pointer follows the viewport and becomes
// its own rim. There is no second, stationary label to hand off to.
export const routes = [
  { icon: 0, side: -1, lane: .51, phase: 1.8 },
  { icon: 1, side: -1, lane: .27, phase: 4.1 },
  { icon: 2, side:  1, lane: .78, phase: 2.7 },
  { icon: 0, side: -1, lane: .76, phase: 5.3 },
  { icon: 1, side:  1, lane: .54, phase: .4 },
  { icon: 2, side:  1, lane: .28, phase: 3.6 }
]
const limit = (x, a, b) => Math.min(b, Math.max(a, x))
const mix = (x, y, t) => x + (y - x) * t
const ease = t => { t = limit(t, 0, 1); return t*t*(3 - 2*t) }

export function launchAt({hero, base, height, small}) {
  // On short landscape displays let the icons enter the viewport first.
  return Math.max(hero * .15, base[1] - height * .77, small ? 76 : 110)
}

export function follow(i, view, time, scroll, lag = 0, mouseX = 0, mouseY = 0) {
  const {width, height, small, base, anchors} = view
  const {icon, side, lane, phase} = routes[i]
  const [tx, ty, portalScale] = anchors[i]
  const launch = launchAt(view)
  const elapsed = scroll - launch
  const span = limit(height * .37, small ? 140 : 225, small ? 260 : 405)
  // The six arrows leave together, on contact. The two from each icon
  // separate along different arcs before relaxing into the page margins.
  const progress = elapsed / (span * (.9 + lane * .15))
  const out = ease(progress / .89)
  const appear = ease(elapsed / (span * .21))
  const drift = phase + scroll / (height * .38) + time * .84
  const edge = small ? 12 : 79
  const sway = small ? 2 : 13
  const x = width * .5 + side * (width * .5 - edge)
          + sway * (Math.sin(drift) + .38 * mouseX)
  const y = height * (lane + .028 * Math.cos(drift * .92) + .055 * mouseY)
          - limit(lag, -height * .11, height * .11) * (.55 + lane * .45)
  const originX = base[0] + (icon - 1) * (small ? 34 : 45.84)
  const originY = Math.min(base[1] - scroll, height * .86)
  // First separate in the clear strip around the icons. Wait until the
  // arrows pass the edge of the headline before descending into their lanes.
  const spread = ease(out / .46)
  const fan = (lane - .52) * (small ? 161 : 323) * spread
  const settle = ease((progress - .55) / .54)
  const startX = mix(originX, x, out)
  const startY = mix(originY + fan, y + lag, settle)
  // Dock only while this particular anchor passes through the lower half
  // of the screen. The other cursors keep following independently.
  const range = Math.min(height, small ? 900 : 1160)
  // On portrait tablets several anchors can already be visible at launch.
  // Distribute the available travel without collapsing them onto one beat.
  const first = anchors[3][1], last = anchors[5][1]
  const lead = Math.max(0, launch + span + 45 + height - first)
  const entry = ty - height + lead * (last - ty) / Math.max(1, last - first)
  const pass = (scroll - entry) / range
  const dock = ease((pass - .055) / .32)
  const open = ease((pass - .34) / .165)
  const lifted = Math.sin(dock * Math.PI)
  const cruise = small ? .68 : .86
  // A collapsed mobile pointer expands only when the rim is in the
  // space reserved above its own heading, away from the copy.
  const compact = small ? ease((out - .43) / .43) * (1 - ease((dock - .52) / .48)) : 0
  return {
    x: mix(startX, tx, dock) + side * lifted * (small ? 0 : 19),
    y: mix(startY + scroll, ty, dock) - lifted * (small ? 14 : 33),
    tilt: (1 - dock) * (side * (5 + 13 * (1 - out)) + 3.5 * Math.sin(drift)),
    scale: mix((.16 + .84 * ease(elapsed / (span * .68))) * cruise, portalScale, dock),
    alpha: appear, open, compact
  }
}
