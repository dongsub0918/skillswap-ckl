import { CityChip } from '@/components/SelectionControls';
import { BoardsTabBar } from '@/components/BoardsTabBar';
import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { Button, Header, Pill, Screen, ui } from '@/components/PrototypeUI';
import { PostCard } from '@/components/PostCard';
import { CITY_FEED_ID, people, postCountLabel } from '@/demo/data';
import { useDemo } from '@/demo/DemoState';

export default function BoardFeed() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const demo = useDemo();
  const [tierFirst, setTierFirst] = useState(false);
  const cityFeed = id === CITY_FEED_ID;
  const board = demo.boards.find(item => item.id === id);
  const title = cityFeed ? `Everything in ${demo.city}` : board?.name ?? 'Board';
  const posts = demo.postsForBoard(id);
  if (tierFirst) posts.sort((a, b) => (b.author === demo.me ? demo.mmr : people[b.author].mmr) - (a.author === demo.me ? demo.mmr : people[a.author].mmr));
  return <Screen bottom={<BoardsTabBar />} header={<Header title={title} back
    detail={cityFeed ? <Text style={ui.small}>{postCountLabel(posts.length)} across every topic</Text> : undefined} />} footer={<Button label={board ? `Post in ${board.name}` : 'Create a post'} icon="plus"
    onPress={() => router.push({ pathname: '/post/new', params: { topic: board?.id } })} />}>
    <View style={ui.split}>
      <CityChip label={demo.city + (demo.remote ? ' + remote' : '')} onPress={() => router.push('/board/city')} />
      <Pressable accessibilityRole="button" accessibilityLabel="Change sort order" onPress={() => setTierFirst(current => !current)}>
        <Pill label={tierFirst ? 'Tier' : 'Newest'} />
      </Pressable>
    </View>
    {posts.length ? posts.map(post => <PostCard key={post.id} post={post} />) : <Text style={ui.text}>No posts here yet.</Text>}
  </Screen>;
}
