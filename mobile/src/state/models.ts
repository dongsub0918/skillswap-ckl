import type { IconName } from '@/components/Icon';

// UI-facing shapes and labels. The data itself now lives in Firestore (seeded by `npm run seed`)
// and is mapped into these shapes by AppState.

export const CITY_FEED_ID = 'city-feed';

// Who this device is signed in as. Set by `npm run demo:maya` / `npm run demo:jonah`; defaults to Maya.
export const DEMO_USER: 'maya' | 'jonah' = process.env.EXPO_PUBLIC_DEMO_USER === 'jonah' ? 'jonah' : 'maya';

export const postCountLabel = (count: number) => `${count} post${count === 1 ? '' : 's'}`;
export const credits = (amount: number) => `${amount} credit${amount === 1 ? '' : 's'}`;

export type TopicBoard = { id: string; name: string; icon: IconName };

export type Person = { name: string; mmr: number; rating: string; swaps: number; bio: string; city?: string; joined?: number };

/** `location` is a city name, 'Remote', or 'Private' (not disclosed). `author` is a uid. */
export type Post = { id: string; topic: string; kind: 'Offer' | 'Request'; title: string; description: string; price: number; location: string; author: string; ageLabel?: string };
