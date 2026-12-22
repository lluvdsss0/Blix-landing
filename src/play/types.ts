export type Direction = "up" | "left" | "right";
export type BattlePhase = "INTRO" | "CHARGING" | "AIMING" | "RESOLVING" | "FEEDBACK_ERROR" | "VICTORY";
export type Attack =
  "wave" | "claw" | "fireball" | "flare" | "breath" | "smash" | "timeout" | "dive" | "rebound" | "dash";
export type Resolution = {
  attack: Attack;
  correct: boolean;
  final: boolean;
  duration: number;
  impact: number;
};
