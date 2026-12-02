import { applyRating, mmrDeltaForRating, STARTING_MMR, tierForMmr } from './tiers';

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
