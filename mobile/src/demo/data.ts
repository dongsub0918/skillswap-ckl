import type { IconName } from '@/components/Icon';

export const topics: { id: string; name: string; icon: IconName }[] = [
  { id: 'tech', name: 'Tech Help', icon: 'laptop' },
  { id: 'languages', name: 'Languages', icon: 'languages' },
  { id: 'bike', name: 'Bike & Repairs', icon: 'bike' },
  { id: 'cooking', name: 'Home Cooking', icon: 'chef' },
  { id: 'tutoring', name: 'Tutoring', icon: 'book' },
];
export const CITY_FEED_ID = 'city-feed';

// Who this device is signed in as. Set by `npm run demo:maya` / `npm run demo:jonah`; defaults to Maya.
export const DEMO_USER: 'maya' | 'jonah' = process.env.EXPO_PUBLIC_DEMO_USER === 'jonah' ? 'jonah' : 'maya';
export const postCountLabel = (count: number) => `${count} post${count === 1 ? '' : 's'}`;

export const cities = ['Ann Arbor', 'Ypsilanti', 'Saline', 'Chelsea', 'Novi', 'Livonia', 'Dearborn', 'Detroit'];

export const people: Record<string, { name: string; mmr: number; rating: string; swaps: number; bio: string; city?: string; joined?: number }> = {
  maya: { name: 'Maya', mmr: 1090, rating: '4.8', swaps: 8, bio: 'I love sharing languages and learning practical skills.' },
  jonah: { name: 'Jonah', mmr: 2140, rating: '4.9', swaps: 23, city: 'Ann Arbor', joined: 2025, bio: 'Bike mechanic in Ann Arbor. Happy to help you learn how to keep your bike rolling.' },
  priya: { name: 'Priya', mmr: 1500, rating: '4.8', swaps: 12, bio: 'Bike maintenance help by video call.' },
  dana: { name: 'Dana', mmr: 1000, rating: '4.7', swaps: 6, city: 'Ann Arbor', bio: 'Learning how to fix my own bike.' },
  lena: { name: 'Lena', mmr: 1575, rating: '4.9', swaps: 15, bio: 'I teach Python and help with first coding projects.' },
};

export type Post = { id: string; topic: string; kind: 'Offer' | 'Request'; title: string; description: string; price: number; location: string; author: string; ageLabel?: string };
export const initialPosts: Post[] = [
  { id: 'tune-up', topic: 'bike', kind: 'Offer', title: 'Bike tune-up', description: "Full tune-up for city and road bikes: brakes, gears, and a cleaned, oiled chain. I’ll walk you through each step so you can do it yourself next time. About 1.5 hours.", price: 2, location: 'Ann Arbor', author: 'jonah', ageLabel: '2 hr ago' },
  { id: 'video-bike', topic: 'bike', kind: 'Offer', title: 'Bike maintenance by video call', description: 'A video call to help you fix common bike problems.', price: 1, location: 'Remote', author: 'priya' },
  { id: 'flat-tire', topic: 'bike', kind: 'Request', title: 'Flat tire help', description: "My back tire went flat and I’ve never changed a tube. Could someone show me how? I already have a new tube and a pump.", price: 1, location: 'Ann Arbor', author: 'dana' },
  { id: 'python', topic: 'tutoring', kind: 'Offer', title: 'Python tutoring', description: 'Bring a question or a small project to work on together.', price: 2, location: 'Remote', author: 'lena' },
];
export const credits = (amount: number) => `${amount} credit${amount === 1 ? '' : 's'}`;

export type ProfileReview = { author: string; mmr: number; stars: number; text: string };

export const profileReviews: Partial<Record<string, readonly ProfileReview[]>> = {
  jonah: [
    { author: 'Maya', mmr: 1140, stars: 5, text: 'Explained every step. My bike rides like new.' },
    { author: 'Sam', mmr: 1150, stars: 5, text: 'Patient, on time, and brought spare brake pads.' },
  ],
};
