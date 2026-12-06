// Resets the Firebase project to the Golden Path starting state.
//
//   npm run seed
//
// Needs firebase/service-account.json (gitignored; Firebase console → Project settings →
// Service accounts → Generate new private key) and EXPO_PUBLIC_DEMO_PASSWORD in mobile/.env.
//
// WARNING: deletes every user profile, board, post, trade, review and ledger entry first, then writes
// the demo data. Demo accounts are {persona}@skillswap.demo with uid = persona (e.g. "maya").
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { cert, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

function readEnv(path) {
  const env = {};
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (match) env[match[1]] = match[2].replace(/^["']|["']$/g, '');
  }
  return env;
}

const serviceAccount = JSON.parse(readFileSync(join(root, 'firebase/service-account.json'), 'utf8'));
const env = readEnv(join(root, 'mobile/.env'));
const password = env.EXPO_PUBLIC_DEMO_PASSWORD;
if (!password || password.length < 6) throw new Error('Set EXPO_PUBLIC_DEMO_PASSWORD (6+ characters) in mobile/.env first.');
const linkedProject = JSON.parse(readFileSync(join(root, '.firebaserc'), 'utf8')).projects?.default;
if (linkedProject && linkedProject !== serviceAccount.project_id) {
  throw new Error(`service-account.json is for ${serviceAccount.project_id} but .firebaserc points at ${linkedProject}.`);
}

initializeApp({ credential: cert(serviceAccount) });
const auth = getAuth();
const db = getFirestore();

const hoursAgo = hours => Timestamp.fromMillis(Date.now() - hours * 3600 * 1000);
const slugify = name => name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// ---------------------------------------------------------------------------------------------
// Demo data. Keep it in step with the README Golden Path.

const cities = ['Ann Arbor', 'Ypsilanti', 'Saline', 'Chelsea', 'Novi', 'Livonia', 'Dearborn', 'Detroit'];
const topics = [
  ['Tech Help', 'laptop'], ['Languages', 'languages'], ['Bike & Repairs', 'bike'], ['Home Cooking', 'chef'],
  ['Tutoring', 'book'], ['Errands', 'pin'], ['Music', 'bell'], ['Pets', 'star'],
];

// rating = ratingSum / ratingCount. Maya is Silver at 1,090 (50 short of Gold); Jonah is Diamond.
// There is no starter grant. Maya's and Jonah's balances equal their past trades below (their credit
// histories are the only ones anyone sees); the other members' balances are just set here.
const people = {
  maya: { displayName: 'Maya', mmr: 1090, credits: 5, homeCity: 'Ann Arbor', ratingCount: 8, ratingSum: 38, bio: 'I love sharing languages and learning practical skills.' },
  jonah: { displayName: 'Jonah', mmr: 2140, credits: 12, homeCity: 'Ann Arbor', ratingCount: 23, ratingSum: 113, bio: 'Bike mechanic in Ann Arbor. Happy to help you learn how to keep your bike rolling.' },
  priya: { displayName: 'Priya', mmr: 1500, credits: 6, homeCity: 'Ypsilanti', ratingCount: 12, ratingSum: 58, bio: 'Bike maintenance help by video call, and weekly meal prep.' },
  dana: { displayName: 'Dana', mmr: 1000, credits: 3, homeCity: 'Ann Arbor', ratingCount: 6, ratingSum: 28, bio: 'Learning how to fix my own bike.' },
  lena: { displayName: 'Lena', mmr: 1575, credits: 8, homeCity: null, ratingCount: 15, ratingSum: 74, bio: 'I teach Python and help with first coding projects.' },
  sam: { displayName: 'Sam', mmr: 1150, credits: 4, homeCity: 'Ypsilanti', ratingCount: 7, ratingSum: 33, bio: 'Guitar teacher and the person friends call about their phones.' },
  omar: { displayName: 'Omar', mmr: 1820, credits: 9, homeCity: 'Detroit', ratingCount: 14, ratingSum: 67, bio: 'ESL tutor. I also run errands around Detroit.' },
  grace: { displayName: 'Grace', mmr: 2350, credits: 15, homeCity: 'Novi', ratingCount: 30, ratingSum: 146, bio: 'Math tutor, Korean speaker, dumpling enthusiast.' },
  rosa: { displayName: 'Rosa', mmr: 860, credits: 2, homeCity: 'Ann Arbor', ratingCount: 3, ratingSum: 13, bio: 'Grad student. Dog walker. Sourdough baker.' },
};

// [id, board, author, kind, price, city ('Remote' | city name | null), hours ago, title, description]
const posts = [
  ['tune-up', 'Bike & Repairs', 'jonah', 'offer', 2, 'Ann Arbor', 2, 'Bike tune-up', 'Full tune-up for city and road bikes: brakes, gears, and a cleaned, oiled chain. I’ll walk you through each step so you can do it yourself next time. About 1.5 hours.'],
  ['video-bike', 'Bike & Repairs', 'priya', 'offer', 1, 'Remote', 5, 'Bike maintenance by video call', 'A video call to help you fix common bike problems.'],
  ['flat-tire', 'Bike & Repairs', 'dana', 'request', 1, 'Ann Arbor', 9, 'Flat tire help', 'My back tire went flat and I’ve never changed a tube. Could someone show me how? I already have a new tube and a pump.'],
  ['chain-care', 'Bike & Repairs', 'sam', 'offer', 1, 'Ypsilanti', 26, 'Chain cleaning and lube', 'Bring your bike and I’ll show you how to clean and lube the chain in 20 minutes.'],
  ['disc-brakes', 'Bike & Repairs', 'omar', 'request', 2, 'Detroit', 30, 'Help adjusting disc brakes', 'My disc brakes rub on every turn. Looking for someone who knows how to align them.'],
  ['python', 'Tutoring', 'lena', 'offer', 2, 'Remote', 20, 'Python tutoring', 'Bring a question or a small project to work on together.'],
  ['sat-math', 'Tutoring', 'grace', 'offer', 2, 'Novi', 40, 'SAT math practice', 'One-hour sessions on the SAT math section, with practice problems.'],
  ['essay-review', 'Tutoring', 'rosa', 'request', 1, 'Ann Arbor', 12, 'Feedback on a cover letter', 'Looking for someone to read a one-page cover letter and suggest edits.'],
  ['korean', 'Languages', 'grace', 'offer', 2, 'Remote', 15, 'Korean conversation practice', 'Casual conversation for beginners and intermediate learners.'],
  ['french', 'Languages', 'rosa', 'request', 1, 'Ann Arbor', 33, 'French pronunciation help', 'Preparing for a trip and want to sound less like a textbook.'],
  ['esl', 'Languages', 'omar', 'offer', 1, 'Detroit', 50, 'English conversation (ESL)', 'Relaxed English practice over coffee for new arrivals.'],
  ['phone-setup', 'Tech Help', 'sam', 'offer', 1, 'Ypsilanti', 8, 'New phone setup', 'I’ll move your photos, contacts and apps to your new phone.'],
  ['wifi', 'Tech Help', 'dana', 'request', 1, 'Ann Arbor', 18, 'Wi-Fi keeps dropping', 'My apartment Wi-Fi drops every evening. Can someone take a look?'],
  ['portfolio-site', 'Tech Help', 'lena', 'offer', 3, 'Remote', 60, 'Build a simple portfolio site', 'We’ll set up a one-page portfolio site together, start to finish.'],
  ['dumplings', 'Home Cooking', 'grace', 'offer', 2, 'Novi', 28, 'Dumpling folding lesson', 'Learn three folds and make a batch to take home.'],
  ['meal-prep', 'Home Cooking', 'priya', 'offer', 2, 'Ypsilanti', 44, 'Weekly meal prep plan', 'We plan and cook four lunches for the week together.'],
  ['sourdough', 'Home Cooking', 'rosa', 'offer', 1, 'Ann Arbor', 70, 'Sourdough starter + first loaf', 'I’ll give you some starter and walk you through your first loaf.'],
  ['groceries', 'Errands', 'omar', 'offer', 1, 'Detroit', 6, 'Grocery pickup', 'I’m at Eastern Market every Saturday and can pick things up for you.'],
  ['moving-help', 'Errands', 'jonah', 'request', 2, 'Ann Arbor', 36, 'Help moving a couch', 'Need one more person to carry a couch up two flights of stairs.'],
  ['guitar', 'Music', 'sam', 'offer', 2, 'Ann Arbor', 22, 'Beginner guitar lesson', 'Your first three chords and a song you can play by the end.'],
  ['piano', 'Music', 'priya', 'request', 2, 'Ypsilanti', 55, 'Piano lesson for a beginner', 'Adult beginner looking for patient piano lessons.'],
  ['dog-walk', 'Pets', 'rosa', 'offer', 1, 'Ann Arbor', 4, 'Afternoon dog walk', 'A 45-minute walk around Kerrytown for your dog.'],
  ['cat-sitting', 'Pets', 'lena', 'request', 2, null, 48, 'Cat sitting for a weekend', 'Feed and play with my cat twice a day while I’m away.'],
];

// Finished trades from before the demo. They become Maya's and Jonah's credit history and the public
// reviews on everyone's profiles. Maya earned her 5 credits here; the Golden Path spends 2 of them.
// [id, seller, buyer, price, days ago, title, buyer's review of seller [stars, text], seller's review of buyer]
const pastTrades = [
  ['past-letter', 'maya', 'grace', 5, 95, 'Spanish translation of a family letter',
    [5, 'Maya translated my grandmother’s letter beautifully and explained every phrase.'], [5, 'Clear about what she needed and so kind. A joy to help.']],
  ['past-fitting', 'jonah', 'grace', 4, 60, 'Commuter bike fitting',
    [5, 'My knees thank you. Jonah adjusted everything and wrote down my settings.'], [5, 'Showed up early with her bike ready to go.']],
  ['past-brakes', 'jonah', 'sam', 3, 40, 'Brake adjustment',
    [5, 'Patient, on time, and brought spare brake pads.'], [5, 'Asked great questions and learned fast.']],
  ['past-repair-log', 'lena', 'jonah', 2, 30, 'Spreadsheet for a bike repair log',
    [5, 'Lena built exactly what I needed and taught me the formulas.'], [5, 'Knew what he wanted. Easy project.']],
  ['past-truing', 'jonah', 'priya', 4, 25, 'Wheel truing',
    [5, 'Fixed my wobbly wheel and showed me how to check it myself.'], [4, 'Friendly and flexible about timing.']],
  ['past-tune', 'jonah', 'omar', 3, 12, 'Bike tune-up',
    [4, 'Great tune-up. Took a little longer than planned, but worth it.'], [5, 'Brought coffee. Best customer.']],
];

// Two conversations already in progress, so both demo Inboxes look alive.
// [postId, interested uid, [[sender, text], ...]]
const conversations = [
  ['python', 'maya', [['maya', 'Hi Lena! Could you help me debug a small script?'], ['lena', 'Sure! Same time Thursday?']]],
  ['flat-tire', 'jonah', [['jonah', 'I can swap the tube for you. Thursday evening work?'], ['dana', 'Yes! Thursday 6pm outside the downtown library?']]],
];

const DISCLAIMER = 'This chat is saved and may be monitored for privacy and safety. Don’t share private information you don’t need to.';

// ---------------------------------------------------------------------------------------------

async function upsertAuthUser(uid, displayName) {
  const email = `${uid}@skillswap.demo`;
  try {
    await auth.getUser(uid);
    await auth.updateUser(uid, { email, password, displayName });
  } catch (error) {
    if (error.code !== 'auth/user-not-found') throw error;
    await auth.createUser({ uid, email, password, displayName });
  }
}

async function main() {
  console.log(`Seeding ${serviceAccount.project_id}…`);

  for (const name of ['users', 'boards', 'posts', 'trades', 'reviews', 'ledger']) {
    await db.recursiveDelete(db.collection(name));
  }

  const batch = db.batch();
  const cityId = name => (name === 'Remote' ? 'remote' : name ? slugify(name) : null);

  for (const name of cities) {
    batch.set(db.doc(`boards/${slugify(name)}`), {
      kind: 'city', name, nameLower: name.toLowerCase(), createdBy: 'system', postCount: 0, lastPostAt: null, createdAt: hoursAgo(24 * 30),
    });
  }
  for (const [name, icon] of topics) {
    const boardPosts = posts.filter(post => post[1] === name);
    const newest = Math.min(...boardPosts.map(post => post[6]));
    batch.set(db.doc(`boards/${slugify(name)}`), {
      kind: 'topic', name, nameLower: name.toLowerCase(), icon, createdBy: 'system',
      postCount: boardPosts.length, lastPostAt: boardPosts.length ? hoursAgo(newest) : null, createdAt: hoursAgo(24 * 30),
    });
  }

  for (const [uid, person] of Object.entries(people)) {
    await upsertAuthUser(uid, person.displayName);
    const { homeCity, ...profile } = person;
    batch.set(db.doc(`users/${uid}`), {
      ...profile, homeCityId: homeCity ? slugify(homeCity) : null, photoURL: null, skills: [],
      escrowed: 0, pendingRatings: [], postsToday: { day: '', count: 0 }, createdAt: hoursAgo(24 * 200),
    });
  }

  // Credit history for the two demo personas, oldest first, checked against their seeded balances.
  for (const uid of ['maya', 'jonah']) {
    let balance = 0;
    for (const [id, seller, buyer, price, days, title] of [...pastTrades].sort((a, b) => b[4] - a[4])) {
      if (uid !== seller && uid !== buyer) continue;
      const earned = uid === seller;
      balance += earned ? price : -price;
      if (balance < 0) throw new Error(`${uid}'s past trades go below 0 credits at ${id}.`);
      batch.set(db.collection('ledger').doc(), {
        uid, tradeId: id, kind: earned ? 'release' : 'escrow', amount: earned ? price : -price, balanceAfter: balance,
        postTitle: title, counterpartId: earned ? buyer : seller, createdAt: hoursAgo(24 * days),
      });
    }
    if (balance !== people[uid].credits) throw new Error(`${uid}'s past trades add up to ${balance}, not ${people[uid].credits} credits.`);
  }

  for (const [id, seller, buyer, , days, title, sellerReview, buyerReview] of pastTrades) {
    for (const [reviewerId, subjectId, [stars, comment]] of [[buyer, seller, sellerReview], [seller, buyer, buyerReview]]) {
      batch.set(db.doc(`reviews/${id}_${reviewerId}`), {
        subjectId, reviewerId, stars, comment, postTitle: title, tradeId: id, createdAt: hoursAgo(24 * days - 2),
      });
    }
  }

  for (const [id, board, author, kind, price, city, age, title, description] of posts) {
    batch.set(db.doc(`posts/${id}`), {
      boardId: slugify(board), boardName: board, cityId: cityId(city), cityName: city,
      kind, title, description, price, authorId: author, authorName: people[author].displayName, authorMmr: people[author].mmr,
      status: 'open', createdAt: hoursAgo(age), updatedAt: hoursAgo(age),
    });
  }

  for (const [postId, interested, lines] of conversations) {
    const post = posts.find(item => item[0] === postId);
    const [, , author, kind, price, , age, title] = post;
    const sellerId = kind === 'offer' ? author : interested;
    const buyerId = kind === 'offer' ? interested : author;
    const tradeRef = db.doc(`trades/${postId}_${interested}`);
    const start = age - 1;
    const [lastSender, lastText] = lines.at(-1);
    batch.set(tradeRef, {
      postId, postTitle: title, sellerId, buyerId, participants: [sellerId, buyerId],
      // Both people have already read these threads, so the Inbox dot starts off.
      status: 'inquiry', price, lastOfferBy: null, offers: [],
      lastReadAt: { [sellerId]: hoursAgo(start - lines.length * 0.2 - 0.1), [buyerId]: hoursAgo(start - lines.length * 0.2 - 0.1) },
      lastMessage: { text: lastText, senderId: lastSender, at: hoursAgo(start - lines.length * 0.2) },
      sellerDone: false, buyerDone: false, ratings: {}, createdAt: hoursAgo(start), updatedAt: hoursAgo(start - lines.length * 0.2),
    });
    batch.set(tradeRef.collection('messages').doc(), { senderId: 'system', type: 'disclaimer', text: DISCLAIMER, createdAt: hoursAgo(start) });
    lines.forEach(([senderId, text], index) => {
      batch.set(tradeRef.collection('messages').doc(), { senderId, type: 'text', text, createdAt: hoursAgo(start - (index + 1) * 0.2) });
    });
  }

  await batch.commit();
  console.log(`Done: ${Object.keys(people).length} members, ${cities.length} city + ${topics.length} topic boards, ${posts.length} posts, ${pastTrades.length} past trades, ${conversations.length} conversations.`);
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
