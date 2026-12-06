import { CityChip } from '@/components/SelectionControls';
import { Icon } from '@/components/Icon';
import { useState } from 'react';
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { Button, color, Field, Header, Screen, ui } from '@/components/PrototypeUI';
import { CITY_FEED_ID, credits, postCountLabel } from '@/demo/data';
import { useDemo } from '@/demo/DemoState';
import { perksForMmr } from '@/domain/tiers';

export default function BoardsScreen() {
  const demo = useDemo();
  const [query, setQuery] = useState('');
  const topics = demo.boards.filter(board => board.name.toLowerCase().includes(query.trim().toLowerCase()));
  const count = demo.postsForBoard(CITY_FEED_ID).length;

  return <Screen tab header={<Header title="Boards" right={<Pressable accessibilityRole="button" onPress={() => router.push('/(tabs)/profile')}>
      <View style={[ui.row, ui.chip]}><Icon name="coins" size={16} /><Text style={ui.link}>{credits(demo.available)}</Text></View>
    </Pressable>} />}>
    <View style={ui.row}>
      <Text style={ui.small}>Showing</Text>
      <CityChip label={demo.city + (demo.remote ? ' + remote' : '')} onPress={() => router.push('/board/city')} />
    </View>
    <Field icon="search" placeholder="Search topics" value={query} onChangeText={setQuery} />
    {!query.trim() && <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/board/[id]', params: { id: CITY_FEED_ID } })}
      style={[ui.card, ui.row, { backgroundColor: color.teal, borderColor: color.teal }]}>
      <View style={[ui.center, { width: 44, height: 44, borderRadius: 12, backgroundColor: '#103E39' }]}><Icon name="pin" size={22} tint={color.white} /></View>
      <View style={ui.grow}><Text style={[ui.heading, { color: color.white }]}>Everything in {demo.city}</Text>
        <Text style={[ui.small, { color: color.pale }]}>{postCountLabel(count)} across every topic</Text></View>
      <Icon name="right" tint={color.white} />
    </Pressable>}
    <Text style={ui.small}>Topics</Text>
    {topics.length ? <View style={[ui.card, { padding: 0, gap: 0 }]}>
      {topics.map((board, index) => <Pressable key={board.id} accessibilityRole="button"
        onPress={() => router.push({ pathname: '/board/[id]', params: { id: board.id } })}
        style={[ui.row, { padding: 14 }, index > 0 && ui.line]}>
        <View style={[ui.center, { width: 40, height: 40, backgroundColor: color.mint, borderRadius: 10 }]}><Icon name={board.icon} /></View>
        <View style={ui.grow}><Text style={ui.label}>{board.name}</Text><Text style={ui.small}>{postCountLabel(demo.postsForBoard(board.id).length)}</Text></View>
        <Icon name="right" tint={color.muted} />
      </Pressable>)}
    </View> : <Text style={ui.text}>No topics match “{query.trim()}”.</Text>}
    {perksForMmr(demo.mmr).canCreateBoards && <Button label="Create a board" secondary icon="plus"
      onPress={() => router.push({ pathname: '/board/suggest', params: { name: query.trim() } })} />}
  </Screen>;
}
