import { subscribeBoards, type Board } from '@/services/boards';
import { subscribeOpenPosts, type Post } from '@/services/posts';
import { subscribeLedger, subscribeMyTrades, type LedgerEntry, type Trade } from '@/services/trades';
import { subscribeUsers, type User } from '@/services/users';

import { useSubscription } from './useSubscription';

const noUsers: User[] = [];
const noBoards: Board[] = [];
const noPosts: Post[] = [];
const noTrades: Trade[] = [];
const noLedger: LedgerEntry[] = [];

/** Every live collection the app reads, for the signed-in member `uid` (null until signed in). */
export function useCommunity(uid: string | null) {
  const users = useSubscription(uid && 'users', uid ? subscribeUsers : null, noUsers);
  const boards = useSubscription(uid && 'boards', uid ? subscribeBoards : null, noBoards);
  const posts = useSubscription(uid && 'posts', uid ? subscribeOpenPosts : null, noPosts);
  const trades = useSubscription(uid && `trades:${uid}`,
    uid ? (onChange, onError) => subscribeMyTrades(uid, onChange, onError) : null, noTrades);
  const ledger = useSubscription(uid && `ledger:${uid}`,
    uid ? (onChange, onError) => subscribeLedger(uid, onChange, onError) : null, noLedger);

  const all = [users, boards, posts, trades, ledger];
  return {
    users: users.value, boards: boards.value, posts: posts.value, trades: trades.value, ledger: ledger.value,
    loaded: all.every(item => item.loaded),
    error: all.find(item => item.error)?.error ?? null,
  };
}
