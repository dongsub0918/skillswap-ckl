// Tier ladder + MMR math. Pure functions only — no Firebase imports —
// so this is unit-testable and could later move into Cloud Functions as-is.

export const TIERS = [
  { id: 'bronze', label: 'Bronze', minMmr: 0, color: '#A0612B' },
  { id: 'silver', label: 'Silver', minMmr: 800, color: '#8E9AA6' },
  { id: 'gold', label: 'Gold', minMmr: 1100, color: '#D4A017' },
  { id: 'platinum', label: 'Platinum', minMmr: 1400, color: '#3FA7A3' },
  { id: 'emerald', label: 'Emerald', minMmr: 1700, color: '#1E9E5A' },
  { id: 'diamond', label: 'Diamond', minMmr: 2000, color: '#3B82F6' },
  { id: 'master', label: 'Master', minMmr: 2300, color: '#8B5CF6' },
  { id: 'grandmaster', label: 'Grandmaster', minMmr: 2600, color: '#DC2626' },
  { id: 'challenger', label: 'Challenger', minMmr: 2900, color: '#F59E0B' },
] as const;

export type Tier = (typeof TIERS)[number];
export type TierId = Tier['id'];

export const STARTING_MMR = 1000;
export const MMR_PER_STAR = 25; // 5★ = +50, 3★ = 0, 1★ = -50

export function tierForMmr(mmr: number): Tier {
  let current: Tier = TIERS[0];
  for (const tier of TIERS) {
    if (mmr >= tier.minMmr) current = tier;
  }
  return current;
}

export function mmrDeltaForRating(stars: number): number {
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
    throw new Error(`Rating must be an integer 1–5, got ${stars}`);
  }
  return (stars - 3) * MMR_PER_STAR;
}

export function applyRating(mmr: number, stars: number): number {
  return Math.max(0, mmr + mmrDeltaForRating(stars));
}
