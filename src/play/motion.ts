import type { Resolution } from "./types";
import { triggerHaptic } from "./haptics";

type Pose = [percent: number, transform: string, opacity?: number];
const pose = (x = 0, y = 0, angle = 0, sx = 1, sy = sx) =>
  "translate(" + x + "px," + y + "px) rotate(" + angle + "deg) scale(" + sx + "," + sy + ")";
const rest = pose();

// All bones and effects share a 360 × 218 coordinate system and one timeline.
// Hold the contact pose for 80 ms (90 in the finale), independent of frame rate.
export function animateBattle(root: HTMLElement, result: Resolution, complete: () => void) {
  const { attack, correct, final, duration, impact } = result;
  const victory = correct && final;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const animations: Animation[] = [];
  const hold = ((impact + (final ? 90 : 80)) * 100) / duration;
  function play(target: string, keys: Pose[], freeze = true) {
    const node = target === "arena" ? root : root.querySelector(".db-" + target);
    if (!node) return;
    const steps: Keyframe[] = [];
    for (const [at, transform, opacity] of keys) {
      const key = { offset: at / 100, transform, ...(opacity === undefined ? {} : { opacity }) };
      steps.push(key);
      if (freeze && at === 45) steps.push({ ...key, offset: hold / 100 });
    }
    animations.push(node.animate(steps, { duration, fill: "forwards", easing: "linear" }));
  }
  function signal(ms: number, callback: () => void) {
    const timer = root.animate([], { duration: ms });
    timer.onfinish = callback;
    animations.push(timer);
  }
  signal(impact, () => triggerHaptic(victory ? "victory" : correct ? "dodge" : "hit"));
  signal(duration, complete);

  if (reduced) {
    play(correct ? "dragon" : "hero", [
      [0, rest, 1],
      [45, rest, 0.5],
      [100, rest, 1],
    ]);
    play("rim", [
      [0, rest, 0],
      [45, rest, 0.35],
      [100, rest, 0],
    ]);
  } else {
    const force = victory ? 6 : !correct ? 5 : attack === "claw" ? 3 : 1.6;
    play(
      "arena",
      [
        [0, rest],
        [45, rest],
        [49, pose(-force, force * 0.5)],
        [53, pose(force, -force * 0.5)],
        [57, pose(-force * 0.55)],
        [63, pose(force * 0.3)],
        [69, rest],
      ],
      false,
    );
    play("rim", [
      [0, rest, 0],
      [42, rest, 0],
      [46, rest, 0.94],
      [58, rest, 0.48],
      [81, rest, 0],
    ]);
    play("burst", [
      [0, rest, 0],
      [43, pose(0, 0, 0, 0.2), 0],
      [45, pose(0, 0, 0, 0.56), 1],
      [70, pose(0, 0, 13, 1.08), 0.65],
      [85, pose(0, 0, 20, 1.25), 0],
    ]);
    const jump = attack === "wave" || attack === "flare";
    const step = attack === "claw" || attack === "breath";
    const shield = attack === "fireball" || attack === "smash";
    const slam = attack === "claw" || attack === "smash";
    const knocked: Pose[] = [
      [69, pose(-14, -13, -7, 0.9)],
      [82, pose(-18, 0, -5, 1.01, 0.86)],
      [100, pose(-12, 1, -3, 0.99, 0.96)],
    ];
    if (!victory) {
      let ready: Pose[];
      if (jump) {
        ready = [
          [0, rest],
          [10, pose(0, 0, -4, 1.08, 0.81)],
          [20, pose(3, -40, -6)],
          [32, pose(7, -66, -9)],
          [45, pose(8, -74, -5)],
        ];
        play("feet", [
          [0, rest],
          [20, pose(0, -6, 8)],
          [45, pose(-2, -14, 12)],
          [72, rest],
        ]);
        if (correct)
          play("hero-shadow", [
            [0, rest, 0.66],
            [45, pose(6, 0, 0, 0.5), 0.3],
            [81, rest, 0.66],
          ]);
      } else if (step) {
        ready = [
          [0, rest],
          [12, pose(4, 0, 6, 1.06, 0.87)],
          [29, pose(-19, -13, -3, 0.9)],
          [45, pose(-29, 0, -3, 0.82, 0.93)],
        ];
        if (correct)
          play("hero-shadow", [
            [0, rest],
            [45, pose(-29, 0, 0, 0.82)],
            [90, rest],
          ]);
      } else if (shield) {
        ready = [
          [0, rest],
          [13, pose(-4, 0, -5)],
          [29, pose(11, 0, 4, 1.05, 0.95)],
          [45, pose(7, 0, 5, 1.04, 0.94)],
        ];
        play("guard", [
          [0, rest],
          [29, pose(4, -11, -12, 1.13)],
          [45, pose(5, -9, -6, 1.16)],
          [79, rest],
        ]);
        play("wall", [
          [0, rest, 0],
          [18, pose(0, 0, 0, 0.55), 0],
          [35, rest, 1],
          [45, rest, 1],
          [69, pose(correct ? 6 : -20, 1, correct ? 7 : -24, 0.91), 0],
        ]);
        if (correct) {
          play("orb", [
            [0, rest, 0],
            [19, pose(33, -22, 0, 0.22), 0],
            [32, pose(19, -14, 0, 0.82), 1],
            [45, rest, 1],
            [63, pose(5, 0, 0, 0.2), 0],
          ]);
          play("deflect", [
            [0, rest, 0],
            [45, rest, 0.95],
            [73, pose(20, -7, 4, 1.2), 0],
          ]);
        } else
          play("splinter", [
            [0, rest, 0],
            [44, rest, 0],
            [45, rest, 1],
            [71, pose(0, 0, 12, 1.25), 0],
          ]);
      } else {
        ready = [
          [0, rest],
          [23, pose(-4, 0, -6)],
          [45, pose(-4, 0, -6)],
        ];
        play("confused", [
          [0, pose(0, 9), 0],
          [15, rest, 1],
          [40, pose(-2, -4, -7), 1],
          [44, rest, 0],
        ]);
      }
      if (!correct)
        play("hero-shadow", [
          [0, rest],
          [45, pose(step ? -29 : 0, 0, 0, 0.87), jump ? 0.35 : 0.6],
          [77, pose(-16, 0), 0.66],
          [100, pose(-12, 0), 0.66],
        ]);
      const recovery: Pose[] = jump
        ? [
            [65, pose(9, -54, 5)],
            [77, pose(5, -18, 3)],
            [82, pose(4, 0, 3, 1.14, 0.79)],
            [91, pose(0, 0, 0, 0.98, 1.04)],
            [100, rest],
          ]
        : [
            [61, pose(step ? -27 : 5, 0, -3, 0.96, 0.93)],
            [77, pose(2, step ? -6 : 0, 3)],
            [87, pose(3, 0, 3, 1.04, 0.96)],
            [100, rest],
          ];
      play("hero", [...ready, ...(correct ? recovery : knocked)]);
      if (step || !correct)
        play("sword", [
          [0, rest],
          [25, pose(0, 0, step ? 26 : 6)],
          [45, pose(0, 0, step ? 28 : 4)],
          [68, pose(0, 0, 27)],
          [100, pose(0, 0, correct ? 0 : 12)],
        ]);
      if (!correct) {
        play("hurt", [
          [0, rest, 0],
          [44, rest, 0],
          [45, rest, 1],
          [100, rest, 1],
        ]);
        play("eyed", [
          [0, rest, 1],
          [44, rest, 1],
          [45, rest, 0],
          [100, rest, 0],
        ]);
        play("flame", [
          [0, rest, 0],
          [17, pose(0, 0, 0, 0.04, 0.2), 0],
          [26, pose(0, 0, 0, 0.32, 0.6), 1],
          [45, rest, 1],
          [63, pose(-10, 1, 0, 1.05, 0.72), 0.87],
          [75, pose(-22, 5, 0, 1, 0.28), 0],
        ]);
        if (final)
          play("wind", [
            [0, rest, 0],
            [14, pose(0, 0, 0, 1.1), 1],
            [41, pose(0, 0, 0, 0.6), 0],
          ]);
      }
      if (slam) {
        const offset = correct ? -109 : -94;
        // The elbow follows the same wrist keyframes as the claw. Pivot at the
        // shoulder so the foreleg stays attached through the entire downswing.
        const arm = (x: number, y: number) =>
          pose(0, 0, (Math.atan2(-y, -x) * 180) / Math.PI, Math.hypot(x, y) / 100, 1);
        play("forearm", [
          [0, arm(-15, 18), 0],
          [7, arm(-30, -14), 1],
          [20, arm(-50, -74), 1],
          [31, arm(offset + 8, -85), 1],
          [38, arm(offset + 4, correct ? -48 : -60), 1],
          [45, arm(offset - 15, correct ? -9 : -28), 1],
          [71, arm(-51, -7), 1],
          [87, arm(-23, 13), 1],
          [90, arm(-15, 18), 0],
        ]);
        play("paw", [
          [0, rest],
          [20, pose(-42, -86, 18, 1.46)],
          [31, pose(offset + 25, -93, -6, 1.65)],
          [45, pose(offset, correct ? -16 : -35, 0, 1.68)],
          [71, pose(-36, -21, 14, 1.21)],
          [90, rest],
        ]);
        if (correct)
          play("crack", [
            [0, rest, 0],
            [44, rest, 0],
            [45, rest, 1],
            [98, rest, 0],
          ]);
      } else if (attack === "wave") {
        play("tail", [
          [0, rest],
          [20, pose(-11, -15, -24)],
          [34, pose(3, 10, 9, 1, 0.81)],
          [71, rest],
        ]);
        play("wave", [
          [0, rest, 0],
          [25, pose(219, 0, 0, 0.4, 0.68), 0],
          [32, pose(132, 0), 1],
          [45, rest, 1],
          [75, pose(-249, 0), 0.7],
          [83, pose(-275, 0), 0],
        ]);
      } else {
        play("jaw", [
          [0, rest],
          [23, pose(0, 3, -14)],
          [45, pose(0, 2, -14)],
          [78, rest],
        ]);
        play("head", [
          [0, rest],
          [14, pose(7, -9, 10)],
          [29, pose(-4, 0, 0)],
          [45, pose(-4, 0, 0)],
          [88, rest],
        ]);
      }
      play("dragon", [
        [0, rest],
        [16, pose(4, 0, 4, 1, final ? 1.12 : 1.04)],
        [45, pose(slam ? -13 : -2, 0, slam ? -6 : 0)],
        [69, pose(correct ? 8 : 1, 0, correct ? 7 : 1)],
        [96, rest],
      ]);
    } else {
      const dive = attack === "dive",
        rebound = attack === "rebound";
      const launch: Pose[] = dive
        ? [
            [10, pose(0, 0, -4, 1.15, 0.79)],
            [19, pose(20, -39, -9, 0.9)],
            [29, pose(69, -93, 9, 0.78)],
            [35, pose(95, -80, 15, 0.8)],
          ]
        : rebound
          ? [
              [15, pose(-26, -6, -4, 0.79)],
              [23, pose(-31, -8, -4, 0.77)],
              [31, pose(-20, -19, 10, 0.91)],
            ]
          : [
              [19, pose(-5, 0, -3, 1.07, 0.8)],
              [29, pose(13, -6, 12, 0.98, 0.89)],
            ];
      play("hero", [
        [0, rest],
        ...launch,
        [45, pose(88, dive ? -25 : -7, 12, 0.95)],
        [67, pose(34, -23, -10)],
        [78, pose(2, 0, -5, 1.12, 0.82)],
        [90, pose(0, 0, -5)],
        [100, pose(0, 0, -4)],
      ]);
      play("sword", [
        [0, rest],
        [14, pose(0, 0, rebound ? 29 : 7)],
        [25, pose(0, 0, rebound ? 30 : 10)],
        [35, pose(5, 0, 52)],
        [45, pose(21, -8, dive ? 128 : 98, 1.24)],
        [68, pose(7, 0, 142)],
        [87, pose(0, -11, 48)],
        [100, pose(0, -11, 43)],
      ]);
      play("guard", [
        [0, rest],
        [30, pose(-8, 4, 18, 0.84)],
        [45, pose(-11, 7, 23, 0.73)],
        [88, rest],
      ]);
      play("hero-shadow", [
        [0, rest],
        [28, pose(dive ? 57 : 0, 0, 0, dive ? 0.43 : 0.86)],
        [45, pose(87, 0, 0, 0.79)],
        [81, rest],
      ]);
      play("rebound", [
        [0, rest, 0],
        [16, rest, 0],
        [23, rest, 1],
        [37, rest, 0],
      ]);
      play("trail", [
        [0, rest, 0],
        [28, pose(-80, 0, 0, 0.45), 0],
        [45, rest, 1],
        [71, pose(80, 0, 8, 1.15), 0],
      ]);
      play("dragon", [
        [0, rest],
        [45, rest],
        [64, pose(21, -8, 17, 0.92)],
        [75, pose(0, 0, -10, 1.04, 0.7)],
        [88, pose(0, 0, -5, 1.02, 0.78)],
        [100, pose(0, 0, -5, 1.03, 0.76)],
      ]);
      play("spiral", [
        [0, rest, 0],
        [44, rest, 0],
        [45, rest, 1],
        [100, pose(0, 0, 360), 1],
      ]);
      play("dragon-eye", [
        [0, rest, 1],
        [44, rest, 1],
        [45, rest, 0],
        [100, rest, 0],
      ]);
      play("poof", [
        [0, rest, 0],
        [59, pose(0, 0, 0, 0.45), 0],
        [74, rest, 0.71],
        [100, pose(0, -32, 0, 1.24), 0],
      ]);
      play("stars", [
        [0, rest, 0],
        [59, pose(0, 39, -20, 0.4), 0],
        [79, pose(0, 5, 14), 1],
        [100, pose(0, 0, -7), 1],
      ]);
    }
    play("dust", [
      [0, rest, 0],
      [17, pose(0, 0, 0, 0.5), 0],
      [32, rest, 0.42],
      [45, pose(0, -4, 0, 1.18), 0.29],
      [71, pose(0, -10, 0, 1.4), 0],
    ]);
  }
  return () => {
    for (const a of animations) {
      a.onfinish = null;
      a.cancel();
    }
  };
}
