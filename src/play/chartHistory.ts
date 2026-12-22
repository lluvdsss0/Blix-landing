export type Trade = {id:string, correct:boolean};

const lead = [1, -1, 1, 1, 1, -1, -1, 1, 1, -1, 1, -1];

// The persisted attempt UUID and absolute turn number encode the geometry.
// Never seed from the viewport, answer, system time or React render count.
function sample(seed: string, index: number, channel: string) {
  let n = 2166136261;
  for (const c of seed + "/" + index + "/" + channel) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
  n = Math.imul(n ^ (n >>> 16), 0x7feb352d);
  n = Math.imul(n ^ (n >>> 15), 0x846ca68b);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

export function chartHistory(round: string, outcomes: Trade[]) {
  let close = 0;
  const recent: number[] = [];
  const turns = [
    ...lead.map((delta, i) => ({ id: "lead" + i, correct: null, delta })),
    ...outcomes.map(({ id, correct }) => ({ id, correct, delta: correct ? 1 : -1 })),
  ];
  return turns.map(({ id, correct, delta }, i) => {
    // 31 sizes in steps of 2%. At most 11 occupied and 13 too close
    // to the last body. Adding 13 modulo 31 visits every candidate.
    let slot = Math.floor(sample(round, i, "body") * 31);
    while (recent.includes(slot) || Math.abs(slot - recent[0]) < 7) slot = (slot + 13) % 31;
    recent.unshift(slot);
    if (recent.length > 11) recent.pop();
    const open = close;
    close += delta * (70 + 2 * slot);
    return {
      id,
      correct,
      open,
      close,
      top: 7 + sample(round, i, "high") * 13,
      bottom: 7 + sample(round, i, "low") * 13,
    };
  });
}
