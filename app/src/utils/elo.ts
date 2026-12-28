/**
 * C1. Pure Chess.com-style Weekly Consistency ELO Calculator.
 * - Starts at 800
 * - 5 Tiers: Rookie (800-999), Challenger (1000-1199), Momentum (1200-1399), Titan (1400-1599), Gym OG (1600+)
 * - Floor protection: never drops below current tier floor
 * - 0 loss for planned breaks / Protect mode
 */

export interface EloTier {
  stage: number;
  name: string;
  floor: number;
  ceiling: number;
}

export const ELO_TIERS: EloTier[] = [
  { stage: 1, name: 'Rookie', floor: 800, ceiling: 999 },
  { stage: 2, name: 'Challenger', floor: 1000, ceiling: 1199 },
  { stage: 3, name: 'Momentum', floor: 1200, ceiling: 1399 },
  { stage: 4, name: 'Titan', floor: 1400, ceiling: 1599 },
  { stage: 5, name: 'Gym OG', floor: 1600, ceiling: 2400 },
];

export function getEloTier(elo: number): EloTier {
  for (let i = ELO_TIERS.length - 1; i >= 0; i--) {
    if (elo >= ELO_TIERS[i].floor) return ELO_TIERS[i];
  }
  return ELO_TIERS[0];
}

export function getEloSubdivision(elo: number): string {
  const tier = getEloTier(elo);
  const span = Math.max(1, tier.ceiling - tier.floor + 1);
  const pct = (elo - tier.floor) / span;
  const sub = pct >= 0.66 ? 'III' : pct >= 0.33 ? 'II' : 'I';
  return `${tier.name} ${sub}`;
}

export function calculateNextElo(
  currentElo: number,
  params: {
    sessionsThisWeek: number;
    weeklyGoal: number;
    plannedBreak?: boolean;
    prHit?: boolean;
  }
): { nextElo: number; delta: number } {
  if (params.plannedBreak) {
    return { nextElo: currentElo, delta: 0 };
  }
  const tier = getEloTier(currentElo);
  let delta = 15;
  if (params.sessionsThisWeek >= params.weeklyGoal) delta += 15;
  if (params.prHit) delta += 10;

  const nextElo = Math.max(tier.floor, currentElo + delta);
  return { nextElo, delta: nextElo - currentElo };
}
