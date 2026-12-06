# SkillSwap

**A hyper-local barter economy.** Neighbors trade small services, like bike repair, tutoring or tech help, for **time-credits** instead of cash. Every member has a public **tier** (Bronze → Challenger) earned through the ratings both sides leave after every trade.

> SI 669 final project · Expo + React Native + Firebase

---

## Contents

1. [How it works](#how-it-works)
2. [Tech stack](#tech-stack)
3. [Getting started](#getting-started)
4. [Project structure](#project-structure)
5. [Data model](#data-model)
6. [Security rules](#security-rules)

---

## How it works

Three tabs: **Boards**, **Inbox** and **Profile**.

### Time-credits

- **1 credit ≈ 1 hour of help.** Prices are whole numbers that the two people agree on in chat.
- **Everyone starts at 0.** You earn credits by helping someone before you can spend them. There is no sign-up grant, so nobody can take help and leave without giving any back.
- **First credits.** In a full launch, new members would earn their first credits through simple starter tasks offered by the app. This prototype leaves those out: the seeded members' balances come from trades they made before the demo.
- **Escrow.** When the buyer locks in a price, their credits are held. When both sides mark the trade done, the credits go to the seller. Cancelling a locked-in trade refunds the buyer.
- Balances never go negative. Every credit movement is recorded in the member's **credit history** on Profile.

### Boards

Boards work like subreddits:

| Kind | Examples | Shows | Created by |
|---|---|---|---|
| **Topic** | *Bike & Repairs*, *Languages*, *Home Cooking* | Posts made in that board | Seeded, plus any **Diamond+** member |
| **City** | *Ann Arbor*, *Ypsilanti*, *Detroit* | Every post tagged with that city, from any topic | Seeded only (a fixed list) |

- Search matches **board names**, not post text.
- A board's ID is the slug of its name (`cargo-bikes`), so two boards can't share a name.
- **Everything in {city}** at the top of Boards shows every post in the city you're viewing. Change the city, or include remote posts, with the city chip.

### Posts and location

- A post is an **Offer** ("I can help": the author earns) or a **Request** ("I need help": the author pays), with a title, description and price.
- Location is **typed, never tracked.** The app doesn't access device location. Each post is tagged with a city (with autocomplete from the city list; your home city is pre-filled), **Remote**, or **Don't disclose**.
- Your tier limits how many posts you can make per day and the highest price you can ask.

### Trades and chat

- **Every trade is a chat.** Tapping **Message** on a post opens the one private thread between you and the post's author. Only those two people can read it.
- When someone writes to you, a **dot lights up on the Inbox tab** and the thread is marked **New** until you open it.
- Each thread starts with a **safety notice**. Exact meeting spots are shared only here, never on public posts.
- In the chat, either side can **suggest a price**. The buyer **locks in**, which holds the credits. Both **mark done**, and the credits move.
- Then both people **must rate each other** (1–5 stars, optional comment). The rating sheet can't be dismissed. Ratings appear as reviews on the member's public profile.

### Ratings, reputation and tiers

A rating changes the rated person's reputation (MMR) by `(stars − 3) × 25`: 5★ = +50, 3★ = 0, 1★ = −50. MMR never goes below 0. The tier is computed from MMR and never stored. When a rating lifts you into a new tier, a tier-up celebration plays.

| Tier | Min MMR | Posts per day | Max price | Create boards |
|---|--:|:-:|:-:|:-:|
| Bronze | 0 | 1 | 2 | |
| Silver | 800 | 2 | 3 | |
| Gold | 1,100 | 3 | 4 | |
| Platinum | 1,400 | 4 | 5 | |
| Emerald | 1,700 | 5 | 6 | |
| Diamond | 2,000 | 6 | 8 | ✓ |
| Master | 2,300 | 8 | 10 | ✓ |
| Grandmaster | 2,600 | 10 | 12 | ✓ |
| Challenger | 2,900 | ∞ | ∞ | ✓ |

The tier math lives in [mobile/src/domain/tiers.ts](mobile/src/domain/tiers.ts).

---

## Tech stack

| Layer | Choice |
|---|---|
| App | **Expo SDK 58**, React Native 0.88, React 19.3, TypeScript (strict) |
| Navigation | **Expo Router** (file-based, typed routes) |
| UI | React Native Paper + custom components |
| Backend | **Firebase** (free Spark plan): Auth (email/password) and Cloud Firestore |
| Realtime | Firestore `onSnapshot` listeners, so chat, Inbox, balances and boards update live |
| Server logic | None. Multi-document changes are client-side Firestore **transactions**, and **security rules** decide what each user may read and write |
| Seeding | Node script using `firebase-admin` |
| Quality | ESLint (`expo lint`), `tsc --noEmit`, Jest (`jest-expo`) |

---

## Getting started

### Prerequisites

- Node **20.19+** and npm
- macOS with Xcode's **iOS Simulator** (to run the two demo personas side by side), or the Expo Go app on a phone

### 1. Install

```sh
git clone <repo-url> skillswap-ckl
cd skillswap-ckl
npm install          # installs root tools, then the app's dependencies in mobile/
```

### 2. Firebase project (once per team)

1. In the [Firebase Console](https://console.firebase.google.com), create a project. It stays on the free Spark plan.
2. Add a **Web** app and copy its config.
3. **Authentication → Sign-in method:** enable **Email/Password**.
4. **Firestore → Create database** (production mode).
5. Link the CLI: `npx firebase login`, then `npx firebase use --add`. This writes `.firebaserc`.
6. Deploy the security rules: `npm run deploy:rules`.

### 3. Environment

```sh
cp mobile/.env.example mobile/.env
```

Fill in the six `EXPO_PUBLIC_FIREBASE_*` values from the web app config. They identify the project and are not secrets.

Also set `EXPO_PUBLIC_DEMO_PASSWORD`. This is the password every demo account shares. The seed script creates the accounts with it, and the app signs in with it, so everyone on the team needs the **same** value. Share it privately, never in the repo.

### 4. Seed the demo data

Download a service account key: Firebase Console → Project settings → Service accounts → **Generate new private key**. Save it as `firebase/service-account.json` (gitignored). Then run:

```sh
npm run seed
```

The seed script:

- **Deletes** all users, boards, posts, trades, reviews and credit history in the project named in `.firebaserc`.
- Writes 9 members with sign-in accounts, 8 city boards and 8 topic boards, 23 posts, past trades with reviews, and 2 open conversations.

Run it again any time to reset. It refuses to run if the service account belongs to a different project than `.firebaserc`.

### 5. Run

There is no login screen. Each start command signs its app in as one demo member:

```sh
npm run demo:maya    # Maya, dev server on port 8081, opens on the "iPhone 16 Pro" simulator
npm run demo:jonah   # Jonah, dev server on port 8082, opens on the "iPhone 16" simulator (second terminal)
```

On macOS, each command boots its own simulator, installs Expo Go there if needed, and opens the app. Tap **Open** if the simulator asks. Options:

- `--device="iPhone 16e"` uses a different simulator. List them with `xcrun simctl list devices`.
- `--no-sim` only starts the server. Then press **i** for a simulator, **w** for a browser, or scan the QR code with Expo Go.
- Other flags, such as `--clear`, are passed to `expo start`. For example: `npm run demo:maya -- --clear`.

Expo Go is installed from the copy Expo CLI caches. On a machine that has never run Expo in a simulator, start one persona with `--no-sim` and press **i** once.

`npm start` runs a plain dev server, signed in as Maya.

### 6. Check your changes

```sh
npm run verify       # lint + typecheck + tests
```

### Tips

- **Run Expo commands from `mobile/` or through the root `npm run …` scripts.** Running `npx expo start` in the repo root makes Expo treat the root as an app and modify its `package.json`.
- **On a fresh clone, start the app once before `npm run verify`.** Typecheck needs the route types and `expo-env.d.ts`, which `expo start` generates in `mobile/`. Run `npm run demo:maya -- --no-sim`, wait for the QR code, then stop it.

---

## Project structure

```
skillswap-ckl/
├── package.json               ← convenience scripts (demo, seed, verify, deploy:rules)
├── firebase.json              ← points the Firebase CLI at the rules
├── firebase/
│   ├── firestore.rules        ← security rules: who can read and write what
│   ├── firestore.indexes.json
│   └── seed.mjs               ← demo data (`npm run seed`)
└── mobile/                    ← the Expo app
    ├── scripts/demo.js        ← per-persona dev server + simulator launcher
    └── src/
        ├── app/               ← screens (Expo Router routes)
        ├── components/        ← presentational pieces (TierBadge, PostCard, chat controls, …)
        ├── domain/            ← pure logic: tiers, MMR, perks, trade roles and states (unit-tested)
        ├── services/          ← the only code that imports Firebase
        ├── hooks/             ← live Firestore subscriptions for React
        ├── state/             ← signs in the persona and maps Firestore data for the screens (useApp)
        └── theme/
```

---

## Data model

```ts
users/{uid}                    // uid = persona name for demo accounts, e.g. "maya"
  displayName, bio, homeCityId
  credits                      // available balance, integer ≥ 0
  escrowed                     // held in locked-in trades
  mmr                          // the tier is computed from this
  ratingSum, ratingCount       // average stars
  createdAt

boards/{slug}                  // e.g. "bike-repairs", "ann-arbor"
  kind: 'topic' | 'city', name, nameLower, icon, createdBy
  postCount, lastPostAt, createdAt

posts/{postId}
  boardId, boardName
  cityId                       // city board slug, 'remote', or null (not disclosed)
  cityName
  kind: 'offer' | 'request', title, description, price
  authorId, authorName, status: 'open', createdAt, updatedAt

trades/{postId}_{interestedUid}  // one chat thread per post per interested member
  postId, postTitle, sellerId, buyerId, participants
  status: 'inquiry' | 'proposed' | 'countered' | 'accepted' | 'completed' | 'cancelled'
  price, lastOfferBy, lastMessage: { text, senderId, at }
  lastReadAt: { [uid]: Timestamp }   // unread = the other person wrote after this
  sellerDone, buyerDone
  ratings: { [raterUid]: { stars, comment, mmrBefore, mmrAfter, at } }

trades/{tradeId}/messages/{messageId}
  senderId                     // a uid, or 'system' for the safety notice
  type: 'disclaimer' | 'text' | 'offer' | 'counter' | 'accept' | 'done' | 'cancel'
  text, price?, createdAt

reviews/{tradeId}_{raterUid}   // public, shown on profiles
  subjectId, reviewerId, stars, comment, postTitle, tradeId, createdAt

ledger/{entryId}               // credit history
  uid, tradeId, kind: 'escrow' | 'release' | 'refund'
  amount (signed), balanceAfter, postTitle, counterpartId, createdAt
```

Every query filters on a single field and sorts on the device, so no composite indexes are needed.

---

## Security rules

Without Cloud Functions, [firebase/firestore.rules](firebase/firestore.rules) is the only thing standing between a client and the database:

- Every read requires a signed-in user. Credit history is readable only by its owner.
- You can edit only your own profile and posts. Another member's profile can change only in `credits`, `escrowed`, `mmr`, `ratingSum` and `ratingCount`, the fields a trade moves.
- **Chats are private:** only a trade's two participants can read or update it and its messages. A message must carry the sender's own uid (or be the thread's safety notice). Messages are never edited or deleted.
- Reviews must be written by the reviewer, with 1–5 stars, and are never edited or deleted.
- Only **Diamond+** members (MMR ≥ 2000) can create topic boards, with a 3–30 character name. An existing board can't be overwritten.

The amounts themselves (escrow, payouts, MMR changes, one rating per person per trade) are checked inside the client transactions in [mobile/src/services/trades.ts](mobile/src/services/trades.ts), not by the rules.
