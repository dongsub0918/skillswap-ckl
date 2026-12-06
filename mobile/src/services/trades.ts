import {
  collection, doc, increment, onSnapshot, orderBy, query, runTransaction, serverTimestamp, updateDoc, where, writeBatch,
  type Transaction,
} from 'firebase/firestore';

import { applyRating } from '@/domain/tiers';
import { isOpen, otherParticipant, rolesFor, tradeIdFor, type TradeState } from '@/domain/trade';

import { dataOf, toDate, type OnError, type Unsubscribe } from './convert';
import { db } from './firebase';
import type { Post } from './posts';

export const DISCLAIMER =
  'This chat is saved and may be monitored for privacy and safety. Don’t share private information you don’t need to.';

export type Trade = TradeState & {
  id: string;
  postId: string;
  postTitle: string;
  participants: string[];
  price: number;
  lastOfferBy: string | null;
  lastMessage: { text: string; senderId: string; at: Date | null } | null;
  /** When each participant last had the thread open. */
  lastReadAt: Record<string, Date | null>;
  updatedAt: Date | null;
};

export type MessageType = 'disclaimer' | 'text' | 'offer' | 'counter' | 'accept' | 'done' | 'cancel';

export type Message = {
  id: string;
  senderId: string;
  type: MessageType;
  text: string;
  price: number | null;
  createdAt: Date | null;
};

export type LedgerEntry = {
  id: string;
  kind: 'escrow' | 'release' | 'refund';
  amount: number;
  postTitle: string | null;
  counterpartId: string | null;
  createdAt: Date | null;
};

function toTrade(id: string, data: Record<string, unknown>): Trade {
  const last = data.lastMessage as { text?: string; senderId?: string; at?: unknown } | null | undefined;
  return {
    id,
    postId: String(data.postId),
    postTitle: String(data.postTitle ?? ''),
    sellerId: String(data.sellerId),
    buyerId: String(data.buyerId),
    participants: (data.participants as string[]) ?? [],
    status: (data.status as Trade['status']) ?? 'inquiry',
    price: Number(data.price ?? 0),
    lastOfferBy: (data.lastOfferBy as string | null) ?? null,
    lastMessage: last ? { text: String(last.text ?? ''), senderId: String(last.senderId ?? ''), at: toDate(last.at) } : null,
    lastReadAt: Object.fromEntries(Object.entries((data.lastReadAt as Record<string, unknown>) ?? {}).map(([uid, at]) => [uid, toDate(at)])),
    sellerDone: Boolean(data.sellerDone),
    buyerDone: Boolean(data.buyerDone),
    ratings: (data.ratings as Trade['ratings']) ?? {},
    updatedAt: toDate(data.updatedAt),
  };
}

/** Every trade the signed-in member is part of (the Inbox). */
export function subscribeMyTrades(uid: string, onChange: (trades: Trade[]) => void, onError: OnError): Unsubscribe {
  return onSnapshot(query(collection(db, 'trades'), where('participants', 'array-contains', uid)),
    snapshot => onChange(snapshot.docs.map(item => toTrade(item.id, dataOf(item)))), onError);
}

export function subscribeMessages(tradeId: string, onChange: (messages: Message[]) => void, onError: OnError): Unsubscribe {
  return onSnapshot(query(collection(db, 'trades', tradeId, 'messages'), orderBy('createdAt')),
    snapshot => onChange(snapshot.docs.map(item => {
      const data = dataOf(item);
      return {
        id: item.id,
        senderId: String(data.senderId),
        type: (data.type as MessageType) ?? 'text',
        text: String(data.text ?? ''),
        price: typeof data.price === 'number' ? data.price : null,
        createdAt: toDate(data.createdAt),
      };
    })), onError);
}

export function subscribeLedger(uid: string, onChange: (entries: LedgerEntry[]) => void, onError: OnError): Unsubscribe {
  return onSnapshot(query(collection(db, 'ledger'), where('uid', '==', uid)), snapshot => onChange(snapshot.docs.map(item => {
    const data = dataOf(item);
    return {
      id: item.id,
      kind: (data.kind as LedgerEntry['kind']) ?? 'release',
      amount: Number(data.amount ?? 0),
      postTitle: (data.postTitle as string | null) ?? null,
      counterpartId: (data.counterpartId as string | null) ?? null,
      createdAt: toDate(data.createdAt),
    };
  })), onError);
}

const tradeRef = (id: string) => doc(db, 'trades', id);
const userRef = (uid: string) => doc(db, 'users', uid);
const newMessageRef = (tradeId: string) => doc(collection(db, 'trades', tradeId, 'messages'));

function addMessage(transaction: Transaction, tradeId: string, senderId: string, type: MessageType, text: string, price?: number) {
  transaction.set(newMessageRef(tradeId), { senderId, type, text, ...(price === undefined ? {} : { price }), createdAt: serverTimestamp() });
  transaction.update(tradeRef(tradeId), { lastMessage: { text, senderId, at: serverTimestamp() }, updatedAt: serverTimestamp() });
}

function addLedger(transaction: Transaction, uid: string, tradeId: string, kind: LedgerEntry['kind'], amount: number,
  balanceAfter: number, postTitle: string, counterpartId: string) {
  transaction.set(doc(collection(db, 'ledger')), { uid, tradeId, kind, amount, balanceAfter, postTitle, counterpartId, createdAt: serverTimestamp() });
}

async function readTrade(transaction: Transaction, tradeId: string): Promise<Trade> {
  const snapshot = await transaction.get(tradeRef(tradeId));
  if (!snapshot.exists()) throw new Error('This trade no longer exists.');
  return toTrade(snapshot.id, dataOf(snapshot));
}

/** Opens (or reopens) the one thread between `me` and a post's author. New threads start with the disclaimer. */
export async function openTrade(post: Post, me: string): Promise<string> {
  const id = tradeIdFor(post.id, me);
  await runTransaction(db, async transaction => {
    if ((await transaction.get(tradeRef(id))).exists()) return;
    const { sellerId, buyerId } = rolesFor(post.kind, post.authorId, me);
    transaction.set(tradeRef(id), {
      postId: post.id, postTitle: post.title, sellerId, buyerId, participants: [sellerId, buyerId],
      status: 'inquiry', price: post.price, lastOfferBy: null, offers: [],
      lastMessage: { text: 'Conversation started', senderId: 'system', at: serverTimestamp() },
      lastReadAt: {}, sellerDone: false, buyerDone: false, ratings: {},
      createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
    });
    transaction.set(newMessageRef(id), { senderId: 'system', type: 'disclaimer', text: DISCLAIMER, createdAt: serverTimestamp() });
  });
  return id;
}

/** Records that `me` has seen the thread up to now (clears its unread state). */
export async function markRead(tradeId: string, me: string): Promise<void> {
  await updateDoc(tradeRef(tradeId), { [`lastReadAt.${me}`]: serverTimestamp() });
}

export async function sendMessage(tradeId: string, me: string, text: string): Promise<void> {
  const batch = writeBatch(db);
  batch.set(newMessageRef(tradeId), { senderId: me, type: 'text', text, createdAt: serverTimestamp() });
  batch.update(tradeRef(tradeId), { lastMessage: { text, senderId: me, at: serverTimestamp() }, updatedAt: serverTimestamp() });
  await batch.commit();
}

/** Either side can put a new price on the table while the trade is still open. */
export function proposePrice(tradeId: string, me: string, price: number): Promise<void> {
  return runTransaction(db, async transaction => {
    const trade = await readTrade(transaction, tradeId);
    if (!isOpen(trade.status)) throw new Error('The price can only change before the trade is locked in.');
    transaction.update(tradeRef(tradeId), { price, lastOfferBy: me, status: trade.lastOfferBy && trade.lastOfferBy !== me ? 'countered' : 'proposed' });
    addMessage(transaction, tradeId, me, trade.lastOfferBy && trade.lastOfferBy !== me ? 'counter' : 'offer',
      `I suggest ${price} credit${price === 1 ? '' : 's'}.`, price);
  });
}

/** The buyer accepts the current price: their credits move into escrow. */
export function lockIn(tradeId: string, me: string): Promise<void> {
  return runTransaction(db, async transaction => {
    const trade = await readTrade(transaction, tradeId);
    if (trade.buyerId !== me) throw new Error('Only the person paying can lock in.');
    if (!isOpen(trade.status)) throw new Error('This trade is already locked in or closed.');
    const buyer = await transaction.get(userRef(me));
    const credits = Number(buyer.get('credits') ?? 0);
    if (credits < trade.price) throw new Error(`You need ${trade.price} credits but have ${credits}.`);
    transaction.update(userRef(me), { credits: credits - trade.price, escrowed: increment(trade.price) });
    transaction.update(tradeRef(tradeId), { status: 'accepted' });
    addLedger(transaction, me, tradeId, 'escrow', -trade.price, credits - trade.price, trade.postTitle, trade.sellerId);
    addMessage(transaction, tradeId, me, 'accept', `Locked in ${trade.price} credit${trade.price === 1 ? '' : 's'}.`, trade.price);
  });
}

/** Marks my side done. When both sides are done, escrow is released to the seller. */
export function markDone(tradeId: string, me: string): Promise<void> {
  return runTransaction(db, async transaction => {
    const trade = await readTrade(transaction, tradeId);
    if (trade.status !== 'accepted') throw new Error('Only a locked-in trade can be marked done.');
    const isSeller = trade.sellerId === me;
    const sellerDone = isSeller || trade.sellerDone;
    const buyerDone = !isSeller || trade.buyerDone;
    const seller = sellerDone && buyerDone ? await transaction.get(userRef(trade.sellerId)) : null;
    transaction.update(tradeRef(tradeId), { sellerDone, buyerDone, ...(seller ? { status: 'completed' } : {}) });
    if (seller) {
      const balance = Number(seller.get('credits') ?? 0) + trade.price;
      transaction.update(userRef(trade.sellerId), { credits: balance });
      transaction.update(userRef(trade.buyerId), { escrowed: increment(-trade.price) });
      addLedger(transaction, trade.sellerId, tradeId, 'release', trade.price, balance, trade.postTitle, trade.buyerId);
    }
    addMessage(transaction, tradeId, me, 'done', seller ? 'Marked done. Trade complete.' : 'Marked done.');
  });
}

/** Cancels the trade. Credits in escrow go back to the buyer. */
export function cancelTrade(tradeId: string, me: string): Promise<void> {
  return runTransaction(db, async transaction => {
    const trade = await readTrade(transaction, tradeId);
    if (trade.status === 'completed' || trade.status === 'cancelled') throw new Error('This trade is already closed.');
    const buyer = trade.status === 'accepted' ? await transaction.get(userRef(trade.buyerId)) : null;
    transaction.update(tradeRef(tradeId), { status: 'cancelled' });
    if (buyer) {
      const balance = Number(buyer.get('credits') ?? 0) + trade.price;
      transaction.update(userRef(trade.buyerId), { credits: balance, escrowed: increment(-trade.price) });
      addLedger(transaction, trade.buyerId, tradeId, 'refund', trade.price, balance, trade.postTitle, trade.sellerId);
    }
    addMessage(transaction, tradeId, me, 'cancel', 'Cancelled the trade.');
  });
}

/**
 * Rates the other person once, after completion. Their MMR moves by (stars − 3) × 25.
 * Also publishes the rating as a review on their profile.
 */
export function rateTrade(tradeId: string, me: string, stars: number, comment: string): Promise<void> {
  return runTransaction(db, async transaction => {
    const trade = await readTrade(transaction, tradeId);
    if (trade.status !== 'completed') throw new Error('Rate after both sides mark done.');
    if (trade.ratings[me]) throw new Error('You already rated this trade.');
    const otherId = otherParticipant(trade, me);
    const other = await transaction.get(userRef(otherId));
    const mmrBefore = Number(other.get('mmr') ?? 0);
    const mmrAfter = applyRating(mmrBefore, stars);
    transaction.update(tradeRef(tradeId), {
      [`ratings.${me}`]: { stars, comment, mmrBefore, mmrAfter, at: serverTimestamp() }, updatedAt: serverTimestamp(),
    });
    transaction.update(userRef(otherId), { mmr: mmrAfter, ratingSum: increment(stars), ratingCount: increment(1) });
    transaction.set(doc(db, 'reviews', `${tradeId}_${me}`), {
      subjectId: otherId, reviewerId: me, stars, comment, postTitle: trade.postTitle, tradeId, createdAt: serverTimestamp(),
    });
  });
}
