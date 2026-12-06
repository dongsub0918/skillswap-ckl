import { relativeAge, rolesFor, slugify, tradeIdFor, viewFor, type TradeState } from './trade';

const base: TradeState = {
  status: 'inquiry', sellerId: 'jonah', buyerId: 'maya', sellerDone: false, buyerDone: false, ratings: {},
};

describe('rolesFor', () => {
  it('makes the author the seller of an offer and the buyer of a request', () => {
    expect(rolesFor('offer', 'jonah', 'maya')).toEqual({ sellerId: 'jonah', buyerId: 'maya' });
    expect(rolesFor('request', 'dana', 'jonah')).toEqual({ sellerId: 'jonah', buyerId: 'dana' });
  });
});

describe('viewFor', () => {
  it('follows the trade from chat to rating, per participant', () => {
    expect(viewFor(base, 'maya')).toBe('Chatting');
    const accepted = { ...base, status: 'accepted' as const };
    expect(viewFor(accepted, 'maya')).toBe('Locked in');
    expect(viewFor({ ...accepted, buyerDone: true }, 'maya')).toBe('Waiting');
    expect(viewFor({ ...accepted, buyerDone: true }, 'jonah')).toBe('Locked in');
    const completed = { ...base, status: 'completed' as const, ratings: { maya: { stars: 5 } } };
    expect(viewFor(completed, 'maya')).toBe('Rated');
    expect(viewFor(completed, 'jonah')).toBe('Completed');
    expect(viewFor({ ...base, status: 'cancelled' }, 'maya')).toBe('Cancelled');
  });
});

describe('helpers', () => {
  it('builds IDs and labels', () => {
    expect(tradeIdFor('tune-up', 'maya')).toBe('tune-up_maya');
    expect(slugify('  Cargo Bikes! ')).toBe('cargo-bikes');
    const now = new Date('2026-12-06T12:00:00Z');
    expect(relativeAge(new Date('2026-12-06T10:00:00Z'), now)).toBe('2 hr ago');
    expect(relativeAge(new Date('2026-12-04T12:00:00Z'), now)).toBe('2 days ago');
    expect(relativeAge(now, now)).toBe('just now');
  });
});
