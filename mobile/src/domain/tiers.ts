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

// Tier privileges from the README perks table (examples to tune, not commitments).
export type Perks = { postsPerDay: number; maxPrice: number; canCreateBoards: boolean };

const PERKS: Record<TierId, Perks> = {
  bronze: { postsPerDay: 1, maxPrice: 2, canCreateBoards: false },
  silver: { postsPerDay: 2, maxPrice: 3, canCreateBoards: false },
  gold: { postsPerDay: 3, maxPrice: 4, canCreateBoards: false },
  platinum: { postsPerDay: 4, maxPrice: 5, canCreateBoards: false },
  emerald: { postsPerDay: 5, maxPrice: 6, canCreateBoards: false },
  diamond: { postsPerDay: 6, maxPrice: 8, canCreateBoards: true },
  master: { postsPerDay: 8, maxPrice: 10, canCreateBoards: true },
  grandmaster: { postsPerDay: 10, maxPrice: 12, canCreateBoards: true },
  challenger: { postsPerDay: Infinity, maxPrice: Infinity, canCreateBoards: true },
};

export function perksForMmr(mmr: number): Perks {
  return PERKS[tierForMmr(mmr).id];
}

/** Posts left today under the tier's daily cap. Only posts created on `now`'s local calendar day count. */
export function postsLeftToday(postDates: readonly (Date | null)[], postsPerDay: number, now: Date = new Date()): number {
  const today = postDates.filter(date => date && date.toDateString() === now.toDateString()).length;
  return Math.max(0, postsPerDay - today);
}

/** The next tier up and how far through the current tier `mmr` is (0–1). Null next at the top. */
export function tierProgress(mmr: number): { next: Tier | null; fraction: number } {
  const index = TIERS.indexOf(tierForMmr(mmr));
  const next = TIERS[index + 1] ?? null;
  if (!next) return { next: null, fraction: 1 };
  const min = TIERS[index].minMmr;
  return { next, fraction: Math.min(1, Math.max(0, (mmr - min) / (next.minMmr - min))) };
}
