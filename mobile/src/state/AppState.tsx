import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Text, View } from 'react-native';

import { isIconName } from '@/components/Icon';
import { perksForMmr, postsLeftToday } from '@/domain/tiers';
import { isUnread, otherParticipant, relativeAge, viewFor, type TradeView } from '@/domain/trade';
import { useCommunity } from '@/hooks/useCommunity';
import { signInAsPersona } from '@/services/auth';
import { createTopicBoard } from '@/services/boards';
import * as postService from '@/services/posts';
import * as tradeService from '@/services/trades';
import { setHomeCity as saveHomeCity } from '@/services/users';

import { CITY_FEED_ID, DEMO_USER, type Person, type Post, type TopicBoard } from './models';

// App-wide state, backed by live Firestore listeners (see hooks/useCommunity).

export type UiTrade = {
  id: string;
  postId: string;
  postTitle: string;
  otherId: string;
  payer: boolean;
  status: TradeView;
  price: number;
  preview: string;
  /** The other person wrote since I last had this chat open. */
  unread: boolean;
  raw: tradeService.Trade;
};

function useAppState(uid: string) {
  const community = useCommunity(uid);
  const [cityChoice, setCity] = useState<string | null>(null);
  const [remote, setRemote] = useState(true);
  const [typedHomeCity, setTypedHomeCity] = useState<string | null>(null);

  const cityBoards = useMemo(() => community.boards.filter(board => board.kind === 'city')
    .sort((a, b) => a.name.localeCompare(b.name)), [community.boards]);
  const boards: TopicBoard[] = useMemo(() => community.boards.filter(board => board.kind === 'topic')
    .sort((a, b) => b.postCount - a.postCount || a.name.localeCompare(b.name))
    .map(board => ({ id: board.id, name: board.name, icon: isIconName(board.icon) ? board.icon : 'grid' })), [community.boards]);
  const cities = cityBoards.map(board => board.name);

  const people = useMemo(() => Object.fromEntries(community.users.map(user => [user.id, {
    name: user.displayName,
    mmr: user.mmr,
    rating: user.ratingCount ? (user.ratingSum / user.ratingCount).toFixed(1) : 'New',
    swaps: user.ratingCount,
    bio: user.bio,
    city: cityBoards.find(board => board.id === user.homeCityId)?.name,
    joined: user.createdAt?.getFullYear(),
  } satisfies Person])), [community.users, cityBoards]);

  const meUser = community.users.find(user => user.id === uid);
  const homeCity = typedHomeCity ?? cityBoards.find(board => board.id === meUser?.homeCityId)?.name ?? cities[0] ?? '';
  const city = cityChoice ?? homeCity;

  const posts: Post[] = useMemo(() => [...community.posts]
    .sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0))
    .map(post => ({
      id: post.id,
      topic: post.boardId,
      kind: post.kind === 'request' ? 'Request' : 'Offer',
      title: post.title,
      description: post.description,
      price: post.price,
      location: post.cityId === 'remote' ? 'Remote' : post.cityId === null ? 'Private' : post.cityName ?? 'Private',
      author: post.authorId,
      ageLabel: post.createdAt ? relativeAge(post.createdAt) : undefined,
    })), [community.posts]);

  const trades: UiTrade[] = useMemo(() => [...community.trades]
    .sort((a, b) => (b.lastMessage?.at?.getTime() ?? 0) - (a.lastMessage?.at?.getTime() ?? 0))
    .map(trade => ({
      id: trade.id,
      postId: trade.postId,
      postTitle: trade.postTitle,
      otherId: otherParticipant(trade, uid),
      payer: trade.buyerId === uid,
      status: viewFor(trade, uid),
      price: trade.price,
      preview: trade.lastMessage?.text ?? '',
      unread: isUnread(trade.lastMessage, trade.lastReadAt[uid], uid),
      raw: trade,
    })), [community.trades, uid]);

  const history = useMemo(() => [...community.ledger]
    .sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0))
    .map(entry => {
      const name = entry.counterpartId ? people[entry.counterpartId]?.name ?? 'a member' : '';
      const title = { escrow: `Paid ${name}`, release: `Earned from ${name}`, refund: `Refund from ${name}` }[entry.kind];
      const when = entry.createdAt?.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      return { id: entry.id, title, post: [entry.postTitle, when].filter(Boolean).join(' · '), amount: entry.amount };
    }), [community.ledger, people]);

  function postsForBoard(boardId: string) {
    const isCityFeed = boardId === CITY_FEED_ID;
    return posts.filter(post => {
      if (!isCityFeed && post.topic !== boardId) return false;
      if (post.location === 'Private') return !isCityFeed;
      if (post.location === 'Remote') return remote;
      return post.location === city;
    });
  }

  async function savePost(post: Omit<Post, 'id' | 'author'>, existingId?: string): Promise<string> {
    const cityBoard = cityBoards.find(board => board.name === post.location);
    const input: postService.PostInput = {
      boardId: post.topic,
      boardName: boards.find(board => board.id === post.topic)?.name ?? post.topic,
      cityId: post.location === 'Remote' ? 'remote' : cityBoard?.id ?? null,
      cityName: post.location === 'Remote' ? 'Remote' : cityBoard?.name ?? null,
      kind: post.kind === 'Request' ? 'request' : 'offer',
      title: post.title,
      description: post.description,
      price: post.price,
    };
    if (existingId) {
      await postService.updatePost(existingId, input);
      return existingId;
    }
    return postService.createPost({ id: uid, name: meUser?.displayName ?? '', mmr: meUser?.mmr ?? 0 }, input);
  }

  function setHomeCity(name: string) {
    setTypedHomeCity(name);
    const match = cityBoards.find(board => board.name.toLowerCase() === name.trim().toLowerCase());
    if (match) void saveHomeCity(uid, match.id);
  }

  async function openTrade(postId: string): Promise<string> {
    const post = community.posts.find(item => item.id === postId);
    if (!post) throw new Error('This post is no longer available.');
    return tradeService.openTrade(post, uid);
  }

  return {
    me: uid,
    people,
    person: (id: string): Person => people[id] ?? { name: 'Member', mmr: 0, rating: 'New', swaps: 0, bio: '' },
    boards,
    cities,
    posts,
    postsForBoard,
    savePost,
    deletePost: postService.deletePost,
    createBoard: (name: string) => createTopicBoard(uid, name),
    city, setCity, remote, setRemote, homeCity, setHomeCity,
    mmr: meUser?.mmr ?? 0,
    available: meUser?.credits ?? 0,
    held: meUser?.escrowed ?? 0,
    history,
    /** How many more posts the tier's daily cap allows today. */
    postsLeftToday: postsLeftToday(community.posts.filter(post => post.authorId === uid).map(post => post.createdAt),
      perksForMmr(meUser?.mmr ?? 0).postsPerDay),
    trades,
    tradeFor: (id: string) => trades.find(trade => trade.id === id),
    /** Lights up the Inbox tab. */
    hasUnread: trades.some(trade => trade.unread),
    markRead: (tradeId: string) => tradeService.markRead(tradeId, uid),
    openTrade,
    sendMessage: (tradeId: string, text: string) => tradeService.sendMessage(tradeId, uid, text),
    proposePrice: (tradeId: string, price: number) => tradeService.proposePrice(tradeId, uid, price),
    lockIn: (tradeId: string) => tradeService.lockIn(tradeId, uid),
    markDone: (tradeId: string) => tradeService.markDone(tradeId, uid),
    cancelTrade: (tradeId: string) => tradeService.cancelTrade(tradeId, uid),
    rateTrade: (tradeId: string, stars: number, comment: string) => tradeService.rateTrade(tradeId, uid, stars, comment),
    loaded: community.loaded && Boolean(meUser),
    error: community.error,
  };
}

type AppState = ReturnType<typeof useAppState>;
const AppContext = createContext<AppState | null>(null);

function Message({ text }: { text: string }) {
  return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
    <Text style={{ fontSize: 18, lineHeight: 26, textAlign: 'center', color: '#1F2937' }}>{text}</Text>
  </View>;
}

function SignedInProvider({ uid, children }: { uid: string; children: ReactNode }) {
  const state = useAppState(uid);
  if (state.error) return <Message text={`Couldn’t load SkillSwap data: ${state.error.message}`} />;
  if (!state.loaded) return <Message text="Loading SkillSwap…" />;
  return <AppContext.Provider value={state}>{children}</AppContext.Provider>;
}

/** Signs this device in as its demo persona, then provides live app state to every screen. */
export function AppProvider({ children }: { children: ReactNode }) {
  const [uid, setUid] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    signInAsPersona(DEMO_USER).then(setUid, (reason: Error) => setError(reason.message));
  }, []);

  if (error) return <Message text={`Couldn’t sign in as ${DEMO_USER}: ${error}. Has \`npm run seed\` been run?`} />;
  if (!uid) return <Message text={`Signing in as ${DEMO_USER}…`} />;
  return <SignedInProvider uid={uid}>{children}</SignedInProvider>;
}

export function useApp() {
  const state = useContext(AppContext);
  if (!state) throw new Error('AppProvider is missing');
  return state;
}
