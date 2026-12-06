// Trade rules that don't depend on Firebase or React. See README "Trades".

export type PostKind = 'offer' | 'request';

export type TradeStatus = 'inquiry' | 'proposed' | 'countered' | 'accepted' | 'completed' | 'closed' | 'cancelled';

/** What the trade looks like to one participant. These are the labels the trade screen and Inbox show. */
export type TradeView = 'Chatting' | 'Locked in' | 'Waiting' | 'Completed' | 'Rated' | 'Cancelled';

export type TradeState = {
  status: TradeStatus;
  sellerId: string;
  buyerId: string;
  sellerDone: boolean;
  buyerDone: boolean;
  /** Keyed by the rater's uid. mmrBefore/mmrAfter are the rated person's MMR around this rating. */
  ratings: Record<string, { stars: number; comment?: string; mmrBefore?: number; mmrAfter?: number }>;
};

/** One thread per post per interested member: `{postId}_{interestedUid}`. */
export function tradeIdFor(postId: string, interestedUid: string): string {
  return `${postId}_${interestedUid}`;
}

/** On an offer the author sells; on a request the author buys. */
export function rolesFor(kind: PostKind, authorId: string, interestedId: string): { sellerId: string; buyerId: string } {
  return kind === 'offer'
    ? { sellerId: authorId, buyerId: interestedId }
    : { sellerId: interestedId, buyerId: authorId };
}

export function otherParticipant(trade: Pick<TradeState, 'sellerId' | 'buyerId'>, me: string): string {
  return trade.sellerId === me ? trade.buyerId : trade.sellerId;
}

export function isOpen(status: TradeStatus): boolean {
  return status === 'inquiry' || status === 'proposed' || status === 'countered';
}

export function viewFor(trade: TradeState, me: string): TradeView {
  if (trade.status === 'cancelled' || trade.status === 'closed') return 'Cancelled';
  if (trade.status === 'completed') return trade.ratings[me] ? 'Rated' : 'Completed';
  if (trade.status === 'accepted') {
    const iAmDone = trade.sellerId === me ? trade.sellerDone : trade.buyerDone;
    return iAmDone ? 'Waiting' : 'Locked in';
  }
  return 'Chatting';
}

/** "2 hr ago"-style label for feeds. */
export function relativeAge(then: Date, now: Date = new Date()): string {
  const minutes = Math.max(0, Math.floor((now.getTime() - then.getTime()) / 60000));
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? '' : 's'} ago`;
}

/** Board doc IDs are slugs of their names, so names are unique by construction. */
export function slugify(name: string): string {
  return name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/**
 * A thread is unread when its latest message came from the other person (not me, not the system)
 * after I last had the thread open. A message whose time is still pending counts as new.
 */
export function isUnread(lastMessage: { senderId: string; at: Date | null } | null, lastReadAt: Date | null | undefined, me: string): boolean {
  if (!lastMessage || lastMessage.senderId === me || lastMessage.senderId === 'system') return false;
  if (!lastReadAt || !lastMessage.at) return true;
  return lastMessage.at.getTime() > lastReadAt.getTime();
}
