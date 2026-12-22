import type {Attack,Direction,Resolution} from './types'

const defence: Record<Direction, Attack> = { up: "wave", left: "claw", right: "fireball" };
const damage: Record<Direction, Attack> = { up: "flare", left: "breath", right: "smash" };
const finish: Record<Direction, Attack> = { up: "dive", left: "rebound", right: "dash" };

// No attack is derived from the prompt, the order of options, or a preview.
export function resolveAttack(direction: Direction | null, correct: boolean, streak: number): Resolution {
  const final = streak === 4;
  const attack = !direction
    ? "timeout"
    : !correct
      ? damage[direction]
      : final
        ? finish[direction]
        : defence[direction];
  return {
    attack,
    correct: correct && !!direction,
    final,
    duration: final ? 1200 : 800,
    impact: final ? 540 : 360,
  };
}
