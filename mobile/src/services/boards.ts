import { collection, doc, onSnapshot, runTransaction, serverTimestamp } from 'firebase/firestore';

import { slugify } from '@/domain/trade';

import { dataOf, type OnError, type Unsubscribe } from './convert';
import { db } from './firebase';

export type Board = {
  id: string;
  kind: 'topic' | 'city';
  name: string;
  icon: string;
  postCount: number;
};

export function subscribeBoards(onChange: (boards: Board[]) => void, onError: OnError): Unsubscribe {
  return onSnapshot(collection(db, 'boards'), snapshot => onChange(snapshot.docs.map(item => {
    const data = dataOf(item);
    return {
      id: item.id,
      kind: data.kind === 'city' ? 'city' : 'topic',
      name: String(data.name ?? item.id),
      icon: String(data.icon ?? 'grid'),
      postCount: Number(data.postCount ?? 0),
    } satisfies Board;
  })), onError);
}

/** Creates a topic board (Diamond+; the rules check the tier). Fails if the name is taken. Returns the slug. */
export async function createTopicBoard(uid: string, name: string): Promise<string> {
  const id = slugify(name);
  const ref = doc(db, 'boards', id);
  await runTransaction(db, async transaction => {
    if ((await transaction.get(ref)).exists()) throw new Error(`A board called "${name.trim()}" already exists.`);
    transaction.set(ref, {
      kind: 'topic', name: name.trim(), nameLower: name.trim().toLowerCase(), icon: 'grid',
      createdBy: uid, postCount: 0, lastPostAt: null, createdAt: serverTimestamp(),
    });
  });
  return id;
}
