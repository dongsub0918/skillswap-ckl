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
- **Solution:** Reddit-style **boards**, both **topic boards** (*Bike & Repairs*) and **city boards** (*Ann Arbor*), where neighbors post services they offer or need, priced in time-credits. Every post carries a city the author types in, so "what's near me?" is one tap away. The app never reads your location. Provide a service and earn credits; spend them later on anyone's service. Each trade has its own price, which the two sides negotiate.
- **Privacy by design:** no phone numbers, no emails, no location tracking. Public posts show only a city. **Exact meeting spots are shared only in a private in-app chat** between the two people in a trade. Only those two can read it (enforced on the server), and every chat opens with a safety disclaimer.
- **Hook:** Reputation is a game. Mandatory two-way ratings feed an MMR that places every member in a public tier: **Bronze, Silver, Gold, Platinum, Emerald, Diamond, Master, Grandmaster, Challenger**. Higher tiers get more trust and more privileges.

---

## Golden Path (demo script)

One exact click-through that hits every selling point. **Keep this path working at all times.** Any change that breaks it is a regression.

**Setup on stage:** two clients side by side on the shared screen:
- **Left:** an iOS Simulator running `npm run demo:maya`, signed in as **Maya**, a Silver member at **1,090 MMR**, 50 short of Gold.
- **Right:** a second iOS Simulator (or a web browser) running `npm run demo:jonah`, signed in as **Jonah**, a Diamond bike mechanic, with the **Ann Arbor** city board open.

There is no login screen: each persona's start command signs that device in automatically (see [Run](#4-run)).

| # | Who | Action | Selling point shown |
|---|-----|--------|---------------------|
| 1 | Maya | Launch the app. It opens **straight on Boards**, already signed in. | No wasted time; straight to the "Aha!" |
| 2 | Maya | Her home city board, **Ann Arbor**, is pinned at the top. Below it are **Cities** (*Ypsilanti*, *Detroit*, …) and **Topics** (*Tech Help*, *Languages*, *Bike & Repairs*, …), each with a post count and latest activity. Maya's balance (**5 credits**) is in the header. | Lively, local economy |
| 3 | Maya | Type **"bike"** in the board search and open **Bike & Repairs** (posts from all cities). Tap **Location**, type **"Ann"**, and pick **Ann Arbor** from the suggestions. The feed narrows to it. Posts carry colored **tier badges** and **credit prices**. Open Jonah's *"Bike tune-up: 2 credits · Ann Arbor"* (Diamond badge). | Topic + place in one flow; tier means trust |
| 4 | Maya | Tap **Message Jonah**. The chat opens with the 🔒 **safety disclaimer** at the top. She types *"Hi! Is Saturday morning OK?"* | Private in-app chat: no phone number or email |
| 5 | Jonah | His **Inbox** tab badge lights up **live**. He opens the thread and replies *"Sure, after 10. Meet at the bike rack outside Kerrytown Market?"* | Realtime; the exact meeting spot is shared privately, never on the public post |
| 6 | Both | In the chat, Maya taps **Make offer → 1 credit**, and an **offer card** appears on both screens. Jonah taps **Counter → 2** on the card. | Negotiation lives in the conversation; the buyer decides |
| 7 | Maya | Taps **Accept** on the counter card. A card reads *"2 credits in escrow"*, and her balance shows **3 available · 2 in escrow**. | Escrow protects both sides |
| 8 | Both | Each taps **Mark done** in the chat. Jonah's balance rises by 2. | Credits really move |
| 9 | Both | A **rating sheet blocks the screen**. It can't be dismissed. Both rate 5★. | Mandatory two-way ratings |
| 10 | Maya | Jonah's 5★ pushes her MMR to 1,140, and a **tier-up celebration** plays: Silver → **Gold**. | Gamification payoff |
| 11 | Maya | Open **Profile**: tier badge, MMR progress bar, *"Gold perk unlocked: 3 posts/day"*, credit history. | Why tiers matter |
| 12 | Maya | Open the **Languages** board and create a post *"Spanish conversation practice: 1 credit"*. The city field is pre-filled with her home city, **Ann Arbor**. It appears instantly in Jonah's **Ann Arbor** city board. | Full CRUD loop; topic posts feed city boards |
| 13 | Both | Maya has no **Create board** button: it only appears at Diamond. Jonah (Diamond) taps his, types **"Cargo Bikes"**, and the new board appears in Maya's list live. | Community-built boards; a perk worth climbing for |

Seed data must make every step above work from a fresh `npm run seed`.

---

## How it works

### Time-credits

- **1 credit ≈ 1 hour** is the guideline, but prices are free-form **whole numbers**. Sellers can ask 1 credit for a 15-minute fix or 3 for a 2-hour meal.
- Every new member gets a **5-credit starter grant** so the economy has liquidity from day one.
- Balances can never go negative. Credits are held in **escrow** while a trade is in progress.
- Every credit movement writes a **ledger** entry (grant, escrow, release, refund), which becomes the trade history on the profile.

### Boards (Reddit-style)

The app is organized as **many boards**, like subreddits. There are two kinds:

| Kind | Examples | Shows | Created by |
|---|---|---|---|
| **Topic board** | *Bike & Repairs*, *Languages*, *Home Cooking* | Posts made in that board, from every city | Seeded, plus any **Diamond+** member |
| **City board** | *Ann Arbor*, *Ypsilanti*, *Detroit* | **Every post tagged with that city**, from any board | Seeded only (a fixed list) |

- **Why boards instead of post search:** browsing a board is a single cheap query. Keyword search over every post is expensive in Firestore, which has no built-in full-text search, and a keyword often isn't enough to pin down an interest. A board is a curated interest you can return to.
- **Search covers boards, not posts.** The Boards tab has a search bar that matches **board names** (both kinds) by prefix, ignoring case. Boards are few, so this stays cheap.
- **Diamond+ members can create topic boards.** The only input is the **name** (3–30 characters). The board's ID is a slug of its name (`cargo-bikes`), so names are unique by construction: creating an existing name fails.
- **City boards are not user-creatable.** This prevents duplicates like *"Ann Arbr"* and keeps the city list clean.
- In v1, boards can't be renamed or deleted, which keeps slugs and links stable. Moderation is future work.

**Seed boards:**

- **Cities** (a demo sample of Southeast Michigan cities): Ann Arbor, Ypsilanti, Saline, Chelsea, Novi, Livonia, Dearborn, Detroit.
- **Topics:** Tech Help, Languages, Bike & Repairs, Home Cooking, Tutoring, Errands, Music, Pets.

### Posts (the CRUD inside a board)

Each board holds a feed of **posts**. There are two kinds:

| Kind | Meaning | Author is the… |
|------|---------|----------------|
| **Offer** | "I can do X for N credits" | seller |
| **Request** | "I need X, will pay N credits" | buyer |

Each post is made in exactly one board. It has a title, description, price, **location**, and author snapshot (name and tier). The board replaces the idea of a "category". Authors can create, read, update, and delete their own posts. Within a board, posts can be sorted by newest or by author tier. The number of posts you can create per day (across all boards) depends on your tier.

### Hyper-local by design

"Hyper-local" is half the pitch, so every post carries a city. The app **never accesses device location**: users **type** their city, both when posting and when searching. If someone lies about their city, they're the one who loses out, because their post shows up in front of people who can't reach them.

**Location on a post.** When posting, the author picks one of three options:

| Option | Shown on the post | Appears in city boards / the location filter? |
|---|---|---|
| **City** | The city name, e.g. *"Ann Arbor"* | Yes, for that city |
| **Remote** | A **"Remote"** label: the service can be done online or over the phone | Yes, when the buyer leaves *"Include remote"* on |
| **Don't disclose** | Nothing | No (it still appears in its topic board) |

- The city field is **pre-filled with the author's home city** (from their profile), if they've set one. They can type a different one.
- A post made **directly in a city board** is automatically tagged with that city.
- **The city list is demo-scoped.** It only covers the cities the demo needs. A real launch would seed every US city (e.g. from Census place data), and nothing else in the design changes.

**Finding things near you.** There's one search model, boards, used in two ways:

1. **"What's offered in my city?"** Open your **city board**, e.g. *Ann Arbor*. It lists every Ann Arbor post across all topics. If your profile has a **home city**, that board is pinned to the top of the Boards tab.
2. **"Who fixes bikes near me?"** Open a **topic board**, e.g. *Bike & Repairs*, tap **Location**, and type a city. The feed narrows to posts tagged with that city, plus Remote posts if *"Include remote"* is on.

**City autocomplete.** The city field (both when posting and when filtering) suggests cities from the city-board list as you type, by name prefix: "Ann" → *Ann Arbor*. Your home city is listed first. Picking from the list keeps spellings consistent, so every Ann Arbor post lands in the same city board.

**Why this approach:**

- **No privacy risk:** no location permission, no GPS, no map pins. A city name is all that's ever known, and only if the user typed it.
- **One search model:** "near me" is just a city, which is just a board or a filter on a board.
- **Simple to build:** no location or map libraries, no API keys, no geo-queries. It's a city field on each post and equality queries on it.

### Trades: chat → offer → escrow → done → rate

Every trade **is** a chat thread. Tapping **Message** on someone else's post opens (or reopens) the one thread between you and that post's author. Prices are proposed by **either side**; whether to pay a given price is always the **buyer's** call.

```
 inquiry ──offer──▶ proposed ⇄ countered ──accept──▶ accepted (buyer's credits → escrow)
    │                   │           │                    │
    └──────cancel───────┴───────────┴──────▶ cancelled ◀─┘ (refund if escrowed)
                                                         │ both "Mark done"
                                                         ▼
                                                    completed (escrow → seller)
                                                         │ both ratings submitted
                                                         ▼
                                                      closed
```

- **inquiry:** just chatting. No price is on the table yet.
- **proposed / countered:** offers go back and forth. Each offer is stored in the trade's `offers` history **and** shown as an offer card in the chat.
- **accepted:** the buyer's credits move into escrow atomically (Firestore transaction).
- **completed:** after **both** sides mark done, the credits are released to the seller.
- **Mandatory ratings:** once a trade is `completed`, each side gets a **blocking rating sheet** on next app focus. Until they rate, they **cannot create posts or start/accept trades**.
- **cancelled:** either side can cancel before anyone has marked done. Escrowed credits are refunded.

### Chat (inside every trade)

Members need to talk, to agree on a time and place and to ask questions, without handing out phone numbers or email addresses.

- **One thread per post per interested member.** The trade's ID is `{postId}_{interestedUid}`, so tapping **Message** again always reopens the same thread.
- **Text and trade actions share one timeline.** Offers, counters, acceptance, Mark done and cancellation appear as **cards** in the chat, and the action buttons live on those cards. The conversation is the trade room.
- **Safety disclaimer.** When a thread is created, its **first message** is a system notice pinned at the top, which both people see:
  > 🔒 **This chat is saved and may be reviewed for privacy and safety purposes.** Share only what's needed to complete your swap, such as a meeting spot and time. Don't share passwords, financial details, or other unnecessary personal information.

  This is accurate: messages are stored in Firestore and can be reviewed by the project admins.
- **Where exact locations belong.** Public posts show only a city. A precise meeting spot is shared here, privately, between the two people in the trade, and only when they choose to.
- **Inbox tab:** all your threads, newest activity first, each with the post title, the other member's tier badge, a last-message preview, the trade status, and an **unread badge**.
- **After a trade ends** (closed or cancelled), the thread stays readable but can't take new messages.
- **No push notifications** in v1: they need a custom app build and notification setup. The Inbox tab badge updates live while the app is open.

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

1. **Public trust signal:** the tier badge is on every post, chat, offer, and profile. Buyers can sort and filter by tier.
2. **Privileges** (initial proposal; tune freely):

| Tier | Posts per day | Max price per post (credits) | Can create boards |
|------|:-:|:-:|:-:|
| Bronze | 1 | 2 | |
| Silver | 2 | 3 | |
| Gold | 3 | 4 | |
| Platinum | 4 | 5 | |
| Emerald | 5 | 6 | |
| Diamond | 6 | 8 | ✓ |
| Master | 8 | 10 | ✓ |
| Grandmaster | 10 | 12 | ✓ |
| Challenger | ∞ | ∞ | ✓ |

- **Price cap:** an unproven account can't list a 20-credit service, which limits scams. A high tier is how you earn the right to charge more.
- **Topic board creation (Diamond+):** high-tier members shape the topics the community gathers around. Gating it also keeps the board list from filling with spam.

---

## Screens

**Three tabs: Boards, Inbox, Profile.** Everything else is built on top of those three.

| Route (`mobile/src/app/…`) | Screen | Notes |
|---|---|---|
| `(tabs)/index.tsx` | **Boards** | Home city pinned on top, then **Cities** and **Topics** sections. Board search (name prefix), sorted by recent activity, credit balance in header, **Create board** button (shown only to Diamond and above) |
| `board/new.tsx` | Create topic board | A single name field; Diamond+ only |
| `board/[boardId].tsx` | Board feed | Topic board: posts + **Location** filter (city autocomplete, *Include remote* toggle). City board: every post tagged with that city. Newest/tier sort; FAB to post here |
| `(tabs)/inbox.tsx` | **Inbox** | Chat threads, newest first: post title, the other member + tier badge, last message, trade status, unread badge. The tab icon shows the total unread count |
| `(tabs)/profile.tsx` | **Profile** (me) | Tier badge, MMR progress bar, perks, balance and escrow, home city, credit history (ledger), **Help** button |
| `help.tsx` | Help | How credits, tiers and typed cities work; opened from Profile |
| `post/new.tsx?boardId=…`, `post/[id]/edit.tsx` | Post form | Location picker (City with autocomplete, pre-filled with home city / Remote / Don't disclose). Enforces the tier's daily-post and price caps |
| `post/[id].tsx` | Post detail | Author card with tier; **Message {author}** opens or reopens the chat |
| `trade/[id].tsx` | **Chat / trade room** | Disclaimer pinned at top; text messages + offer/status cards with Accept/Counter/Cancel/Mark done; header shows price, status, escrow |
| `rate/[tradeId].tsx` | Rating sheet | Modal, **not dismissible** |
| `user/[uid].tsx` | Public profile | Tier, rating average, recent reviews, active posts |

Chats are reached from a post (**Message**) or from the **Inbox** tab.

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
| Chat | **Cloud Firestore**: `trades/{tradeId}/messages` subcollection + `onSnapshot`. No WebSocket code, no chat server, no third-party chat SDK | Week-7 `firebase-intro` (realtime message board) |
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

### How realtime chat works (no WebSockets to write)

Firestore's SDK already keeps **one persistent connection** to Google's servers per app and **pushes changes** down it to every active `onSnapshot` listener. Chat is the Week-7 message board pattern, limited to two people.

**Send** is one batch: add the message and update the thread preview the Inbox reads.

```ts
const batch = writeBatch(db);
batch.set(doc(collection(db, 'trades', tradeId, 'messages')), {
  senderId: uid, type: 'text', text, createdAt: serverTimestamp(),
});
batch.update(doc(db, 'trades', tradeId), {
  lastMessage: { text, senderId: uid, at: serverTimestamp() },
});
await batch.commit();
```

**Receive** is one subscription:

```ts
const q = query(
  collection(db, 'trades', tradeId, 'messages'),
  orderBy('createdAt', 'desc'),
  limit(50),
);
return onSnapshot(q, (snap) =>
  setMessages(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
);
```

**What we get for free:**

- **Messages appear instantly for the sender:** the SDK shows the message before the server confirms it, then quietly confirms it.
- **Offline queueing:** messages sent without a connection go out when it returns.
- **Server-enforced privacy:** a security rule allows only the trade's two `participants` to read or write its messages.

**Offer cards are messages too,** with `type` set to `offer`, `counter`, `accept`, `done`, `cancel`, or `disclaimer`. The chat screen renders each type differently.

**Unread counts** compare `trade.lastMessage.at` with `trade.lastReadAt[uid]`, which is updated whenever the thread is open.

**Cost:** the free Spark plan allows 50k reads and 20k writes per day, far more than a demo needs.

**Considered and skipped:**

- **Firebase Realtime Database:** slightly lower latency, but a second database with separate rules.
- **Socket.io:** needs a hosted server, which breaks our "no server" setup.
- **Stream or Sendbird:** separate paid services, overkill for a demo.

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
│   └── seed.mjs               ← firebase-admin seed script (`npm run seed`): personas, boards, posts, chats
└── mobile/                    ← Expo app
    ├── app.json               ← name "SkillSwap", scheme "skillswap"
    ├── .env.example
    ├── AGENTS.md              ← Expo's agent guidance (version-pinned docs)
    └── src/
        ├── app/               ← routes only (expo-router)
        ├── components/        ← TierBadge, PostCard, CreditPill, RatingStars, ChatBubble, OfferCard, …
        ├── domain/            ← pure TS: tiers/MMR, perks, board slugs, trade state machine
        ├── services/          ← the only Firebase importers (firebase.ts = app/auth/db init)
        ├── hooks/             ← useSubscription, useCommunity, useMessages (onSnapshot wrappers)
        └── theme/             ← Paper theme (large type for presenting)
```

Not committed (gitignored): `CLAUDE.md` (AI assistant instructions).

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
# paste the six EXPO_PUBLIC_FIREBASE_* values + EXPO_PUBLIC_DEMO_PASSWORD
```

`EXPO_PUBLIC_DEMO_PASSWORD` is the shared password of every demo account (`<persona>@skillswap.demo`). The seed script creates the accounts with it and the app signs in with it, so everyone on the team must use the **same** value. Get it from a teammate privately; don't post it in the repo or chat.

The Firebase values identify the project; they are **not secrets**. Security comes from `firebase/firestore.rules`. Never put service-account keys in `mobile/.env`.

### 4. Run

```sh
npm run demo:maya    # dev server on port 8081, signed in as Maya
npm run demo:jonah   # dev server on port 8082, signed in as Jonah (run in a second terminal)
npm start            # plain Expo dev server (signed in as Maya by default)
npm run emulators    # optional: local Auth + Firestore instead of the cloud
npm run verify       # lint + typecheck + tests
```

**Two personas side by side.** Run `demo:maya` and `demo:jonah` in two terminals. In each one, press **Shift+i** and pick a *different* simulator (for example an iPhone and an iPhone Pro), or press **w** in Jonah's terminal to use a browser tab instead. Each simulator runs its own copy of Expo Go and connects to its own server, so each one is a different user.

### 5. Seed demo data

```sh
npm run seed
```

This **wipes** `users`, `boards`, `posts`, `trades` and `ledger` in the project named in `.firebaserc`, then writes the demo world: 9 personas with sign-in accounts (Maya, Jonah, Priya, Dana, Lena, Sam, Omar, Grace, Rosa), 8 city boards, 8 topic boards, 23 posts (mostly Ann Arbor and Ypsilanti, plus a few Remote) and 2 open conversations. Run it again any time to reset before a rehearsal.

It needs two files that are never committed:

- `firebase/service-account.json`: Firebase Console → Project settings → Service accounts → **Generate new private key**.
- `mobile/.env` with `EXPO_PUBLIC_DEMO_PASSWORD` (at least 6 characters).

The script refuses to run if the service account belongs to a different project than `.firebaserc`.

---

## Data model

```ts
users/{uid}
  displayName, photoURL?, bio, skills: string[]
  homeCityId: string | null  // optional; pins that city board to the top
  credits: number            // available balance (int ≥ 0)
  escrowed: number           // held in open trades (display only)
  mmr: number                // tier is DERIVED from this, never stored
  ratingSum, ratingCount     // for average stars
  pendingRatings: string[]   // tradeIds this user still owes a rating on → gates actions
  postsToday: { day: 'YYYY-MM-DD', count: number }
  createdAt

boards/{slug}                // e.g. "bike-repairs", "ann-arbor"; doc ID = slug → names are unique
  kind: 'topic' | 'city'
  name: string               // 3–30 chars, as typed
  nameLower: string          // for prefix search
  createdBy: uid | 'system'
  postCount: number          // incremented in the same batch as a post create
  lastPostAt: Timestamp      // sorts the Boards list by activity
  createdAt

posts/{postId}               // top-level (not a subcollection) so "my posts" and
                             // cross-board features stay single-collection queries
  boardId, boardName         // the board it was posted in; boardName is a display snapshot
  cityId: string | null      // city board slug, 'remote', or null (not disclosed)
  cityName: string | null    // display snapshot ("Ann Arbor", "Remote")
  kind: 'offer' | 'request'
  title, description
  price: number              // int credits, ≤ author's tier cap
  authorId, authorName, authorMmr   // snapshot for the feed; refreshed on profile change
  status: 'open' | 'closed'
  createdAt, updatedAt

trades/{postId}_{interestedUid}   // one chat thread per post per interested member
  postId, postTitle
  sellerId, buyerId, participants: [sellerId, buyerId]
  status: 'inquiry' | 'proposed' | 'countered' | 'accepted' | 'completed' | 'closed' | 'cancelled'
  price: number | null       // current offer on the table (null during inquiry)
  lastOfferBy: uid | null
  lastMessage: { text, senderId, at }   // Inbox preview + sort key
  lastReadAt: { [uid]: Timestamp }      // unread = lastMessage.at > lastReadAt[me]
  offers: { by, price, at }[]
  sellerDone, buyerDone: boolean
  ratings: { [uid]: { stars: 1-5, comment?, at } }
  createdAt, updatedAt

trades/{tradeId}/messages/{messageId}
  senderId: uid | 'system'
  type: 'disclaimer' | 'text' | 'offer' | 'counter' | 'accept' | 'done' | 'cancel'
  text?: string              // for 'text' (≤ 1000 chars)
  price?: number             // for 'offer' / 'counter' / 'accept'
  createdAt

ledger/{entryId}
  uid, tradeId?, kind: 'grant' | 'escrow' | 'release' | 'refund'
  amount: number (signed), balanceAfter, createdAt
```

Required composite indexes (added to `firestore.indexes.json` as queries land): `posts(boardId, status, createdAt desc)` (topic board feed), `posts(cityId, status, createdAt desc)` (city board feed), `posts(boardId, cityId, status, createdAt desc)` (topic board + location filter; `cityId in [city, 'remote']` when *Include remote* is on), `posts(authorId, createdAt desc)`, `boards(lastPostAt desc)` (single-field, automatic), `trades(participants array-contains, lastMessage.at desc)` (Inbox), `messages(createdAt desc)` (single-field, automatic), `ledger(uid, createdAt desc)`.

---

## Trust model (Spark plan, no server)

We chose **not** to use Cloud Functions, which require the paid Blaze plan. All money-like logic therefore runs as **client-side Firestore transactions** (`mobile/src/services/trades.ts`), and **`firestore.rules` is the only thing that can refuse a cheating client.**

**What is deployed now (simple rules, chosen for the demo):**

- Every read needs a signed-in user. Ledger entries are readable only by their owner.
- You edit only your own profile and posts. Another member's user doc can change only in `credits`, `escrowed`, `mmr`, `ratingSum` and `ratingCount`, which is what trade transactions move.
- Chats are private: only the two participants can read or update a trade and its messages, messages must carry your own `senderId` (or be the thread's `disclaimer`), and messages are never edited or deleted.
- Only Diamond+ (MMR ≥ 2000) can create a topic board, with a 3–30 character name. A board that already exists can't be overwritten. Existing boards accept only the `postCount`/`lastPostAt` bump.

The money math (escrow amounts, payouts, MMR deltas, one rating per side) is checked inside the client transactions, not yet by the rules. A modified client could break it.

**Future hardening:** the stricter invariants below.

| Invariant | How the rules would enforce it |
|---|---|
| You can only spend your own credits | `users/{uid}.credits` may decrease only when `uid == auth.uid` **and** `getAfter(trade).status == 'accepted'` with a matching price |
| Seller gets paid exactly the escrowed price | A seller's credits may increase by exactly `trade.price` only in the same write that flips the trade to `completed` |
| Ratings are one per side per trade | `trade.ratings[auth.uid]` may only be created, never changed, and only when status is `completed` |
| MMR changes match the stars | The counterparty's `mmr` may change by exactly `(stars − 3) × 25` in the same batch as the rating |
| Tier caps | `post.price ≤ cap(tier(author.mmr))`; the daily post counter is checked with `get()` on the author's user doc |
| Topic board creation is Diamond+ | `boards` create allowed only if `kind == 'topic'`, `get(users/auth.uid).mmr ≥ 2000`, the board doesn't already exist, and the name is 3–30 characters. City boards come only from the seed script. No update/delete except the `postCount` / `lastPostAt` bump that accompanies a post create |
| Posts carry a valid city | `cityId` must be `null`, `'remote'`, or an existing city board |
| Chats are private to the two participants | `trades/{id}/messages` read/create only if `auth.uid in get(trades/{id}).participants`; `senderId == auth.uid` (except the `disclaimer` written with the thread); messages are never updated or deleted; no new messages once the trade is `closed`/`cancelled` |
| Every thread starts with the disclaimer | Creating a trade must be batched with its `disclaimer` message (`existsAfter` check) |

This is good enough for a prototype and a credible answer to "can't users just give themselves credits?". The domain math in `mobile/src/domain/` is pure TypeScript, so moving it into Cloud Functions later is a copy-paste job.

---

## Roadmap

| Phase | Goal | Done when |
|---|---|---|
| **0. Setup** ✅ | Monorepo, Expo app, Firebase config, docs | `npm run verify` passes |
| **1. Boards + Profile** | Automatic per-device demo sign-in (no login screen), users, topic and city boards, board search, post CRUD with location picker, city autocomplete, location filter, realtime feeds, seed script | Steps 1–3 and 12 of the Golden Path work |
| **2. Chat + Trades + Escrow** | Inbox tab, chat thread with disclaimer, unread badges, offer/counter/accept/cancel cards, escrow, Mark done, ledger, hardened rules | Steps 4–8 work across two clients |
| **3. Ratings + Tiers** | Blocking rating sheet, MMR updates, tier badges, perks (incl. Diamond+ board creation), tier-up celebration | The whole Golden Path works |
| **4. Demo polish** | Seed data tuned to the script, large-type pass, empty/loading states, rehearsal | A cold run of the script succeeds 3× in a row |
| **5. Stretch** | Pick 1–3 from below | — |

---

## Stretch features

These are ordered by novelty per hour of effort. Several reuse modules from earlier in the course.

1. **Perfect Swap matcher:** detects when A offers what B requests *and* B offers what A requests, then shows a "Perfect swap: 0 net credits" banner. This is the true-barter moment.
2. **AI fair-price hint** (Week-8 AI integration): "Similar posts in Ann Arbor go for 2 credits." It can also tidy up a rough post description. *(Uses a client-side API key, so it is acceptable for the demo only.)*
3. **Voice-to-post** (Week-9 voice-to-text): say "I can fix bikes Saturday for two credits" and get a filled-in form.
4. **QR handshake:** scanning the other person's QR code is how you "Mark done" in person, which is a strong anti-fraud story.
5. **City leaderboards:** top members per city board, and make **Challenger** relative, so it covers only the top 10 members by MMR.
6. **Photos on posts** (Week-8 camera).

*Maps were considered and dropped on purpose: pins leak where people live. See [Hyper-local by design](#hyper-local-by-design).*

---

## Presentation guidelines

- **Design for the back of the room:** body text ≥ 16 pt, titles ≥ 26 pt, high-contrast colors, and tier badges that are big and colored. Check the app on a projector-size zoom before demo day.
- **No dead air:** there is no login screen, and the seed data makes the Boards list and its feeds look busy on first open.
- **Two screens, one story:** the live chat and haggling between Maya and Jonah is the moment that sells the demo, so rehearse it. Point out the disclaimer and that the meeting spot never appears on a public post.
- **Rehearse from cold:** reset the seed data, run the Golden Path, and repeat.
