import { createContext, useContext, useState, type ReactNode } from 'react';
import { CITY_FEED_ID, DEMO_USER, initialPosts, people, topics, type Post } from './data';

type Trade = {
  status: 'Chatting' | 'Locked in' | 'Waiting' | 'Completed' | 'Rated' | 'Cancelled' | 'In review';
  price: number;
  rating?: { stars: number; comment: string };
  report?: { reason: string; details: string };
  messages: { text: string; mine: boolean }[];
};
const emptyTrade: Trade = { status: 'Chatting', price: 0, messages: [] };

function useDemoState() {
  const [posts, setPosts] = useState(initialPosts);
  const [boards, setBoards] = useState(topics);
  const [homeCity, setHomeCity] = useState('Ann Arbor');
  const [city, setCity] = useState('Ann Arbor');
  const [remote, setRemote] = useState(true);
  const [trades, setTrades] = useState<Record<string, Trade>>({});
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const held = posts.reduce((sum, post) => sum + (post.kind === 'Offer' && ['Locked in', 'Waiting', 'In review'].includes(trades[post.id]?.status) ? trades[post.id].price : 0), 0);
  const history = posts.flatMap(post => {
    const trade = trades[post.id];
    if (!trade || !['Completed', 'Rated'].includes(trade.status)) return [];
    const earned = post.kind === 'Request';
    return [{ title: `${earned ? 'Earned from' : 'Paid'} ${people[post.author].name}`, post: post.title, amount: earned ? trade.price : -trade.price }];
  });
  const available = history.reduce((sum, entry) => sum + entry.amount, 5 - held);
  const me = DEMO_USER;
  // Maya's tier-up after her first rated trade is part of the Golden Path.
  const mmr = me === 'maya' && Object.values(trades).some(trade => trade.status === 'Rated') ? 1140 : people[me].mmr;

  function postsForBoard(boardId: string) {
    const isCityFeed = boardId === CITY_FEED_ID;
    return posts.filter(post => {
      if (!isCityFeed && post.topic !== boardId) return false;
      if (post.location === 'Private') return !isCityFeed;
      if (post.location === 'Remote') return remote;
      return post.location === city;
    });
  }

  function savePost(post: Post) {
    setPosts(current => current.some(item => item.id === post.id) ? current.map(item => item.id === post.id ? post : item) : [post, ...current]);
  }

  return {
    me, posts, postsForBoard, savePost, deletePost: (id: string) => setPosts(current => current.filter(post => post.id !== id)),
    boards, setBoards, city, setCity, homeCity, setHomeCity, remote, setRemote, trades, available, held, history, mmr,
    suggestions, setSuggestions,
    tradeFor: (id: string) => trades[id] ?? emptyTrade,
    updateTrade: (id: string, update: Partial<Trade>) => setTrades(current => ({
      ...current, [id]: { ...(current[id] ?? emptyTrade), ...update },
    })),
  };
}

const DemoContext = createContext<ReturnType<typeof useDemoState> | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
  const state = useDemoState();
  return <DemoContext.Provider value={state}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const state = useContext(DemoContext);
  if (!state) throw new Error('DemoProvider is missing');
  return state;
}
