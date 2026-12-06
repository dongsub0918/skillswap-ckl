import { collection, onSnapshot, query, where } from 'firebase/firestore';

import { dataOf, toDate, type OnError, type Unsubscribe } from './convert';
import { db } from './firebase';

/** A public review: one per rater per trade, written with the rating (see rateTrade). */
export type Review = {
  id: string;
  subjectId: string;
  reviewerId: string;
  stars: number;
  comment: string;
  postTitle: string;
  createdAt: Date | null;
};

/** Reviews of one member, newest first. */
export function subscribeReviewsOf(uid: string, onChange: (reviews: Review[]) => void, onError: OnError): Unsubscribe {
  return onSnapshot(query(collection(db, 'reviews'), where('subjectId', '==', uid)), snapshot => onChange(snapshot.docs
    .map(item => {
      const data = dataOf(item);
      return {
        id: item.id,
        subjectId: String(data.subjectId),
        reviewerId: String(data.reviewerId),
        stars: Number(data.stars ?? 0),
        comment: String(data.comment ?? ''),
        postTitle: String(data.postTitle ?? ''),
        createdAt: toDate(data.createdAt),
      };
    })
    .sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0))), onError);
}
