# SkillSwap

**A hyper-local barter economy.** Neighbors, students, and community members trade micro-services (tech help for language tutoring, bike repair for a home-cooked meal) using **time-credits** instead of cash.

Every member's **tier** (Bronze → Challenger) is public. It comes from the ratings that both sides **must** leave after every trade, so you can tell at a glance who in your neighborhood is reliable.

> SI 669 final project · Expo + React Native + Firebase · monorepo

---

## Table of contents

1. [The pitch in 30 seconds](#the-pitch-in-30-seconds)
2. [Golden Path (demo script)](#golden-path-demo-script)
3. [How it works](#how-it-works)
4. [Screens](#screens)
5. [Tech stack](#tech-stack)
6. [Repo layout](#repo-layout)
7. [Setup](#setup)
8. [Data model](#data-model)
9. [Trust model (Spark plan, no server)](#trust-model-spark-plan-no-server)
10. [Roadmap](#roadmap)
11. [Stretch features](#stretch-features)
12. [Presentation guidelines](#presentation-guidelines)

---

## The pitch in 30 seconds

- **Problem:** Neighbors have skills and needs, but no low-friction, cash-free way to trade them. Pure 1:1 barter rarely works: the person who fixes your bike probably doesn't want Spanish lessons.
- **Solution:** A time-credit board. Provide a service and earn credits; spend them later on anyone's service. Each trade has its own price, which the two sides negotiate.
- **Hook:** Reputation is a game. Mandatory two-way ratings feed an MMR that places every member in a public tier: **Bronze, Silver, Gold, Platinum, Emerald, Diamond, Master, Grandmaster, Challenger**. Higher tiers get more trust and more privileges.

---

## Golden Path (demo script)

One exact click-through that hits every selling point. **Keep this path working at all times.** Any change that breaks it is a regression.

**Setup on stage:** two clients side by side on the shared screen:
- **Left:** iOS Simulator (or phone mirror) logged in as **Maya**, a Silver member at **1,090 MMR**, 50 short of Gold.
- **Right:** a web browser (`npm run web`) logged in as **Jonah**, a Diamond bike mechanic.

| # | Who | Action | Selling point shown |
|---|-----|--------|---------------------|
| 1 | Maya | Launch the app. Login is pre-filled, so it takes **one tap** to reach the Board. | No wasted time; straight to the "Aha!" |
| 2 | Maya | Scroll the Board: posts carry colored **tier badges** and **credit prices**. Maya's balance (**5 credits**) is in the header. | Lively local economy; reputation at a glance |
| 3 | Maya | Filter by **Repairs**. Open Jonah's *"Bike tune-up: 2 credits"* (Diamond badge). | Discovery; tier means trust |
| 4 | Maya | Tap **Make offer**, propose **1 credit**. | Buyer-driven pricing |
| 5 | Jonah | The offer **appears live** on the right screen. He **counters at 2**. | Realtime (Firestore `onSnapshot`) |
| 6 | Maya | Accepts. Balance shows **3 available · 2 in escrow**. | Escrow protects both sides |
| 7 | Both | Each taps **Mark done**. Jonah's balance rises by 2. | Credits really move |
| 8 | Both | A **rating sheet blocks the screen**. It can't be dismissed. Both rate 5★. | Mandatory two-way ratings |
| 9 | Maya | Jonah's 5★ pushes her MMR to 1,140, and a **tier-up celebration** plays: Silver → **Gold**. | Gamification payoff |
| 10 | Maya | Open **Profile**: tier badge, MMR progress bar, *"Gold perk unlocked: 3 posts/day"*, trade history. | Why tiers matter |
| 11 | Maya | Back on the Board, create a post *"Spanish conversation practice: 1 credit"*. It appears on Jonah's screen instantly. | Full CRUD loop closes |

Seed data must make every step above work from a fresh `npm run seed`.

---

## How it works

### Time-credits

- **1 credit ≈ 1 hour** is the guideline, but prices are free-form **whole numbers**. Sellers can ask 1 credit for a 15-minute fix or 3 for a 2-hour meal.
- Every new member gets a **5-credit starter grant** so the economy has liquidity from day one.
- Balances can never go negative. Credits are held in **escrow** while a trade is in progress.
- Every credit movement writes a **ledger** entry (grant, escrow, release, refund), which becomes the trade history on the profile.

### The Board (the one CRUD surface)

A single feed of **posts**. There are two kinds:

| Kind | Meaning | Author is the… |
|------|---------|----------------|
| **Offer** | "I can do X for N credits" | seller |
| **Request** | "I need X, will pay N credits" | buyer |

Each post has a title, description, category (Tech, Language, Repairs, Food, Tutoring, Errands, Other), price, neighborhood, and author snapshot (name and tier). Authors can create, read, update, and delete their own posts. The number of posts you can create per day depends on your tier.

### Trades: offer → escrow → done → rate

Anyone can start a trade on someone else's post. Prices are proposed by **either side**; whether to pay a given price is always the **buyer's** call.

```
 proposed ⇄ countered ──accept──▶ accepted (buyer's credits → escrow)
     │           │                    │
     └──cancel───┴──────▶ cancelled ◀─┘ (refund if escrowed)
                                      │ both "Mark done"
                                      ▼
                                 completed (escrow → seller)
                                      │ both ratings submitted
                                      ▼
                                   closed
```

- **proposed / countered:** offers go back and forth. Each offer is stored in the trade's `offers` history.
- **accepted:** the buyer's credits move into escrow atomically (Firestore transaction).
- **completed:** after **both** sides mark done, the credits are released to the seller.
- **Mandatory ratings:** once a trade is `completed`, each side gets a **blocking rating sheet** on next app focus. Until they rate, they **cannot create posts or start/accept trades**.
- **cancelled:** either side can cancel before anyone has marked done. Escrowed credits are refunded.

### Ratings → MMR → Tier

- Ratings are **1–5 stars** plus an optional comment. A rating changes the **rated person's** MMR:
  `ΔMMR = (stars − 3) × 25` → 5★ = **+50**, 4★ = +25, 3★ = 0, 2★ = −25, 1★ = −50. MMR never drops below 0.
- Everyone starts at **1,000 MMR (Silver)**. Other factors (trade size, rater's tier, decay) are deliberately **out of scope for now**.
- Implementation: [mobile/src/domain/tiers.ts](mobile/src/domain/tiers.ts) (pure functions, unit-tested).

| Tier | Min MMR | Color |
|------|--------:|-------|
| Bronze | 0 | `#A0612B` |
| Silver | 800 | `#8E9AA6` |
| Gold | 1,100 | `#D4A017` |
| Platinum | 1,400 | `#3FA7A3` |
| Emerald | 1,700 | `#1E9E5A` |
| Diamond | 2,000 | `#3B82F6` |
| Master | 2,300 | `#8B5CF6` |
| Grandmaster | 2,600 | `#DC2626` |
| Challenger | 2,900 | `#F59E0B` |

### Why a good tier matters

1. **Public trust signal:** the tier badge is on every post, offer, and profile. Buyers can sort and filter by tier.
2. **Privileges** (initial proposal; tune freely):

| Perk | Bronze | Silver | Gold | Plat | Emerald | Diamond | Master | GM | Challenger |
|------|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| Posts per day | 1 | 2 | 3 | 4 | 5 | 6 | 8 | 10 | ∞ |
| Max price per post (credits) | 2 | 3 | 4 | 5 | 6 | 8 | 10 | 12 | ∞ |
| "Featured" pin on Board | | | | | | ✓ | ✓ | ✓ | ✓ |

The price cap is the more interesting perk: an unproven account can't list a 20-credit service, which limits scams, and a high tier is how you earn the right to charge more.

---

## Screens

**Minimum structure: the Board plus the Profile.** Everything else is built on top of those two.

| Route (`mobile/src/app/…`) | Screen | Notes |
|---|---|---|
| `login.tsx` | Login | Pre-filled demo credentials; skipped when a session already exists |
| `(tabs)/index.tsx` | **Board** | Feed, category filter, tier sort, credit balance in header, FAB to create |
| `(tabs)/profile.tsx` | **Profile** (me) | Tier badge, MMR progress bar, perks, balance and escrow, *My trades*, ledger |
| `post/new.tsx`, `post/[id]/edit.tsx` | Post form | Enforces the tier's daily-post and price caps |
| `post/[id].tsx` | Post detail | Author card with tier; **Make offer** |
| `trade/[id].tsx` | Trade room | Offer history, counter/accept/cancel, Mark done, escrow status |
| `rate/[tradeId].tsx` | Rating sheet | Modal, **not dismissible** |
| `user/[uid].tsx` | Public profile | Tier, rating average, recent reviews, active posts |

Trades are reached from a post, from *My trades* on the Profile, and from a badge on the Profile tab. There is no third tab, which keeps the app at "a board + a profile".

---

## Tech stack

Chosen to match the patterns we already used in SI 669 (see the sibling projects in `..`):

| Layer | Choice | Lineage |
|---|---|---|
| Runtime | **Expo SDK 58**, React Native 0.88, React 19.3 | Week-9/10 starters |
| Language | **TypeScript 6** (strict) | Week-10 starter |
| Navigation | **Expo Router** (file-based, typed routes, `src/app/`) | Week-10 starter |
| UI kit | **React Native Paper** (Material 3) + Material Design Icons | Week-10 starter |
| Backend | **Firebase JS SDK 13**: Auth (email/password) + Cloud Firestore | Week-7 `firebase-intro` |
| Realtime | Firestore `onSnapshot` subscriptions, cleaned up in `useEffect` | Week-7 `firebase-intro` |
| Server logic | **None (Spark plan).** Firestore transactions on the client + **Security Rules** as the enforcement layer | Week-7 `firebase-intro` |
| State | React state + small hooks around subscriptions (no Redux) | Week-7 |
| Local dev backend | **Firebase Emulator Suite** (Auth + Firestore) via `firebase-tools` | — |
| Seeding | Node script with `firebase-admin` (emulator or real project) | — |
| Quality | `expo lint` (eslint-config-expo), `tsc --noEmit`, **Jest** (`jest-expo`) | Week-7/8 |

### Patterns carried over from the earlier projects

- **Env-driven Firebase config** (`EXPO_PUBLIC_FIREBASE_*` in `.env`, with `.env.example` committed) and a `getApps().length ? getApp() : initializeApp()` guard against Fast Refresh double-init.
- **Service modules** (`authService`, `postService`, …) are the only code that imports `firebase/*`. Screens call services and never touch Firestore directly.
- **Flat documents** stamped with `authorId` and `serverTimestamp()`. The document `id` is mapped into UI objects.
- **`firestore.rules` and `firebase.json` live in the repo** and are deployed with the CLI.
- **Tests mock Firebase**: no network, and no `.env` needed in CI.

---

## Repo layout

```
skillswap-ckl/
├── README.md                  ← you are here (the project plan)
├── package.json               ← root convenience scripts + firebase-tools
├── firebase.json              ← Firestore rules/indexes + emulator ports
├── firebase/
│   ├── firestore.rules        ← THE server: all authorization + credit invariants
│   ├── firestore.indexes.json
│   └── seed/                  ← (Phase 1) firebase-admin seed script + demo personas
└── mobile/                    ← Expo app
    ├── app.json               ← name "SkillSwap", scheme "skillswap"
    ├── .env.example
    ├── AGENTS.md              ← Expo's agent guidance (version-pinned docs)
    └── src/
        ├── app/               ← routes only (expo-router)
        ├── components/        ← TierBadge, PostCard, CreditPill, RatingStars, …
        ├── domain/            ← pure TS: tiers/MMR, trade state machine, perks
        ├── services/          ← the only Firebase importers
        ├── hooks/             ← useCurrentUser, usePosts, useTrade, …
        ├── lib/firebase.ts    ← app/auth/db init
        └── theme/             ← Paper theme (large type for presenting)
```

Not committed (gitignored): `CLAUDE.md` (AI assistant instructions) and `dev-docs/` (internal TODO and decision log).

---

## Setup

### Prerequisites

- Node **20.19+** (developed on 24) and npm
- Java 21+ (only for the Firebase emulators)
- iOS Simulator (Xcode) and/or Android emulator, or the **Expo Go** app on a phone. All current dependencies run in Expo Go.

### 1. Install

```sh
git clone <repo-url> skillswap-ckl
cd skillswap-ckl
npm install          # installs root tools, then mobile/ deps via postinstall
```

### 2. Firebase project (once per team)

1. In the [Firebase Console](https://console.firebase.google.com), create a project (stays on the free **Spark** plan).
2. Add a **Web** app and copy its config.
3. **Authentication → Sign-in method →** enable **Email/Password**.
4. **Firestore → Create database** (production mode; our rules get deployed over it).
5. Link the CLI: `npx firebase login` then `npx firebase use --add`, which writes `.firebaserc`.
6. Deploy rules and indexes: `npm run deploy:rules`.

### 3. Environment

```sh
cp mobile/.env.example mobile/.env
# paste the six EXPO_PUBLIC_FIREBASE_* values + demo password
```

These values identify the project; they are **not secrets**. Security comes from `firebase/firestore.rules`. Never put service-account keys in `mobile/.env`.

### 4. Run

```sh
npm start            # Expo dev server (press i / a / w)
npm run web          # second client for the two-screen demo
npm run emulators    # optional: local Auth + Firestore instead of the cloud
npm run verify       # lint + typecheck + tests
```

### 5. Seed demo data *(Phase 1, not built yet)*

`npm run seed` will create the demo personas (Maya, Jonah, Priya, …), posts, and one finished trade history so the Board looks alive. It will run against the emulator by default and against the real project with `--prod` (needs a service-account JSON, which is gitignored).

---

## Data model

```ts
users/{uid}
  displayName, photoURL?, bio, neighborhood, skills: string[]
  credits: number            // available balance (int ≥ 0)
  escrowed: number           // held in open trades (display only)
  mmr: number                // tier is DERIVED from this, never stored
  ratingSum, ratingCount     // for average stars
  pendingRatings: string[]   // tradeIds this user still owes a rating on → gates actions
  postsToday: { day: 'YYYY-MM-DD', count: number }
  createdAt

posts/{postId}
  kind: 'offer' | 'request'
  title, description, category, neighborhood
  price: number              // int credits, ≤ author's tier cap
  authorId, authorName, authorMmr   // snapshot for the feed; refreshed on profile change
  status: 'open' | 'closed'
  createdAt, updatedAt

trades/{tradeId}
  postId, postTitle
  sellerId, buyerId, participants: [sellerId, buyerId]
  status: 'proposed' | 'countered' | 'accepted' | 'completed' | 'closed' | 'cancelled'
  price: number              // current offer on the table
  lastOfferBy: uid
  offers: { by, price, at }[]
  sellerDone, buyerDone: boolean
  ratings: { [uid]: { stars: 1-5, comment?, at } }
  createdAt, updatedAt

ledger/{entryId}
  uid, tradeId?, kind: 'grant' | 'escrow' | 'release' | 'refund'
  amount: number (signed), balanceAfter, createdAt
```

Required composite indexes (added to `firestore.indexes.json` as queries land): `posts(status, createdAt desc)`, `posts(status, category, createdAt desc)`, `trades(participants array-contains, updatedAt desc)`, `ledger(uid, createdAt desc)`.

---

## Trust model (Spark plan, no server)

We chose **not** to use Cloud Functions, which require the paid Blaze plan. All money-like logic therefore runs as **client-side Firestore transactions**, and **`firestore.rules` is the only thing that can refuse a cheating client.** The rules must check the invariants, not just ownership:

| Invariant | How the rules enforce it |
|---|---|
| You can only spend your own credits | `users/{uid}.credits` may decrease only when `uid == auth.uid` **and** `getAfter(trade).status == 'accepted'` with a matching price |
| Seller gets paid exactly the escrowed price | A seller's credits may increase by exactly `trade.price` only in the same write that flips the trade to `completed` |
| Ratings are one per side per trade | `trade.ratings[auth.uid]` may only be created, never changed, and only when status is `completed` |
| MMR changes match the stars | The counterparty's `mmr` may change by exactly `(stars − 3) × 25` in the same batch as the rating |
| Tier caps | `post.price ≤ cap(tier(author.mmr))`; the daily post counter is checked with `get()` on the author's user doc |

This is good enough for a prototype and a credible answer to "can't users just give themselves credits?". The domain math in `mobile/src/domain/` is pure TypeScript, so moving it into Cloud Functions later is a copy-paste job.

---

## Roadmap

The detailed task checklist lives in `dev-docs/TODO.md` (gitignored). At a high level:

| Phase | Goal | Done when |
|---|---|---|
| **0. Setup** ✅ | Monorepo, Expo app, Firebase config, docs | `npm run verify` passes |
| **1. Board + Profile** | Auth with pre-filled login, users, post CRUD, realtime feed, seed script | Steps 1–3 and 11 of the Golden Path work |
| **2. Trades + Escrow** | Offer/counter/accept/cancel, escrow, Mark done, ledger, hardened rules | Steps 4–7 work across two clients |
| **3. Ratings + Tiers** | Blocking rating sheet, MMR updates, tier badges, perks, tier-up celebration | The whole Golden Path works |
| **4. Demo polish** | Seed data tuned to the script, large-type pass, empty/loading states, rehearsal | A cold run of the script succeeds 3× in a row |
| **5. Stretch** | Pick 1–3 from below | — |

---

## Stretch features

These are ordered by novelty per hour of effort. Several reuse modules from earlier in the course.

1. **Perfect Swap matcher:** detects when A offers what B requests *and* B offers what A requests, then shows a "Perfect swap: 0 net credits" banner. This is the true-barter moment.
2. **AI fair-price hint** (Week-8 AI integration): "Similar posts in your area go for 2 credits." It can also tidy up a rough post description. *(Uses a client-side API key, so it is acceptable for the demo only.)*
3. **Map view** of nearby posts (Week-8 maps): "hyper-local" made visible.
4. **Voice-to-post** (Week-9 voice-to-text): say "I can fix bikes Saturday for two credits" and get a filled-in form.
5. **QR handshake:** scanning the other person's QR code is how you "Mark done" in person, which is a strong anti-fraud story.
6. **Neighborhood leaderboard:** make **Challenger** relative, so it covers only the top 10 members by MMR.
7. **Photos on posts** (Week-8 camera).

---

## Presentation guidelines

- **Design for the back of the room:** body text ≥ 16 pt, titles ≥ 26 pt, high-contrast colors, and tier badges that are big and colored. Check the app on a projector-size zoom before demo day.
- **No dead air:** the login is one tap, and the seed data makes the Board look busy on first open.
- **Two screens, one story:** the realtime offer and counter between Maya and Jonah is the moment that sells the demo, so rehearse it.
- **Rehearse from cold:** reset the seed data, run the Golden Path, and repeat.
