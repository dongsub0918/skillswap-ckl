import { Timestamp, type DocumentSnapshot } from 'firebase/firestore';

/** Firestore Timestamp (or a pending serverTimestamp) to Date. */
export function toDate(value: unknown): Date | null {
  return value instanceof Timestamp ? value.toDate() : null;
}

/** Document data with pending server timestamps estimated, so fresh writes sort correctly. */
export function dataOf(snapshot: DocumentSnapshot): Record<string, unknown> {
  return snapshot.data({ serverTimestamps: 'estimate' }) ?? {};
}

export type Unsubscribe = () => void;
export type OnError = (error: Error) => void;
