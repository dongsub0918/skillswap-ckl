import { collection, doc, onSnapshot, updateDoc } from 'firebase/firestore';

import { dataOf, toDate, type OnError, type Unsubscribe } from './convert';
import { db } from './firebase';

export type User = {
  id: string;
  displayName: string;
  bio: string;
  homeCityId: string | null;
  credits: number;
  escrowed: number;
  mmr: number;
  ratingSum: number;
  ratingCount: number;
  createdAt: Date | null;
};

function toUser(id: string, data: Record<string, unknown>): User {
  return {
    id,
    displayName: String(data.displayName ?? 'Member'),
    bio: String(data.bio ?? ''),
    homeCityId: (data.homeCityId as string | null) ?? null,
    credits: Number(data.credits ?? 0),
    escrowed: Number(data.escrowed ?? 0),
    mmr: Number(data.mmr ?? 0),
    ratingSum: Number(data.ratingSum ?? 0),
    ratingCount: Number(data.ratingCount ?? 0),
    createdAt: toDate(data.createdAt),
  };
}

/** Every member. The demo community is small, so the whole collection is one cheap listener. */
export function subscribeUsers(onChange: (users: User[]) => void, onError: OnError): Unsubscribe {
  return onSnapshot(collection(db, 'users'),
    snapshot => onChange(snapshot.docs.map(item => toUser(item.id, dataOf(item)))), onError);
}

export function setHomeCity(uid: string, cityId: string | null): Promise<void> {
  return updateDoc(doc(db, 'users', uid), { homeCityId: cityId });
}
