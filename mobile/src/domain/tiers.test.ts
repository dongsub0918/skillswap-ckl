import { applyRating, mmrDeltaForRating, perksForMmr, postsLeftToday, STARTING_MMR, tierForMmr, tierProgress } from './tiers';

describe('tierForMmr', () => {
  it('maps boundaries to the right tier', () => {
    expect(tierForMmr(0).id).toBe('bronze');
    expect(tierForMmr(799).id).toBe('bronze');
    expect(tierForMmr(800).id).toBe('silver');
    expect(tierForMmr(STARTING_MMR).id).toBe('silver');
    expect(tierForMmr(2900).id).toBe('challenger');
    expect(tierForMmr(99999).id).toBe('challenger');
  });
});

describe('ratings', () => {
  it('is centered on 3 stars', () => {
    expect(mmrDeltaForRating(3)).toBe(0);
    expect(mmrDeltaForRating(5)).toBe(50);
    expect(mmrDeltaForRating(1)).toBe(-50);
  });

  it('rejects out-of-range ratings', () => {
    expect(() => mmrDeltaForRating(0)).toThrow();
    expect(() => mmrDeltaForRating(4.5)).toThrow();
  });

  it('never drops below 0', () => {
    expect(applyRating(20, 1)).toBe(0);
  });
});

describe('perksForMmr', () => {
  it('follows the tier perks table', () => {
    expect(perksForMmr(1090)).toEqual({ postsPerDay: 2, maxPrice: 3, canCreateBoards: false });
    expect(perksForMmr(1140)).toEqual({ postsPerDay: 3, maxPrice: 4, canCreateBoards: false });
    expect(perksForMmr(1999).canCreateBoards).toBe(false);
    expect(perksForMmr(2000).canCreateBoards).toBe(true);
  });
});

describe('tierProgress', () => {
  it('measures progress within the current tier', () => {
    expect(tierProgress(1090)).toEqual({ next: expect.objectContaining({ id: 'gold' }), fraction: 290 / 300 });
    expect(tierProgress(2140).next?.id).toBe('master');
    expect(tierProgress(3500)).toEqual({ next: null, fraction: 1 });
  });
});

describe('postsLeftToday', () => {
  it('counts only posts made today', () => {
    const now = new Date(2026, 11, 6, 15);
    const earlier = new Date(2026, 11, 6, 9);
    const yesterday = new Date(2026, 11, 5, 23);
    expect(postsLeftToday([earlier, yesterday, null], 2, now)).toBe(1);
    expect(postsLeftToday([earlier, earlier, earlier], 2, now)).toBe(0);
    expect(postsLeftToday([], 3, now)).toBe(3);
  });
});
