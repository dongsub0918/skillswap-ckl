import { subscribeReviewsOf, type Review } from '@/services/reviews';

import { useSubscription } from './useSubscription';

const none: Review[] = [];

/** Live reviews of one member, newest first. */
export function useReviews(uid: string | null) {
  return useSubscription(uid && `reviews:${uid}`,
    uid ? (onChange, onError) => subscribeReviewsOf(uid, onChange, onError) : null, none);
}
