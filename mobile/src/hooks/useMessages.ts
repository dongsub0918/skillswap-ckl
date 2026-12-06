import { subscribeMessages, type Message } from '@/services/trades';

import { useSubscription } from './useSubscription';

const none: Message[] = [];

/** Live messages of one trade thread, oldest first. */
export function useMessages(tradeId: string | null) {
  return useSubscription(tradeId && `messages:${tradeId}`,
    tradeId ? (onChange, onError) => subscribeMessages(tradeId, onChange, onError) : null, none);
}
