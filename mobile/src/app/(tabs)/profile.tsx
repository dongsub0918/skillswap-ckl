import { useState } from 'react';
import { Icon } from '@/components/Icon';
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { Avatar, Button, color, Header, Screen, TierBadge, ui } from '@/components/PrototypeUI';
import { PostCard } from '@/components/PostCard';
import { useDemo } from '@/demo/DemoState';
import { people } from '@/demo/data';
import { perksForMmr, tierForMmr, tierProgress } from '@/domain/tiers';

export default function ProfileScreen() {
  const demo = useDemo();
  const [showMenu, setShowMenu] = useState(false);
  const tier = tierForMmr(demo.mmr);
  const perks = perksForMmr(demo.mmr);
  const { next, fraction } = tierProgress(demo.mmr);
  const name = people[demo.me].name;
  const posts = demo.posts.filter(post => post.author === demo.me);
  return <Screen tab header={<Header title="Profile" right={
    <Pressable accessibilityRole="button" accessibilityLabel="Profile options" accessibilityState={{ expanded: showMenu }}
      hitSlop={10} onPress={() => setShowMenu(current => !current)}><Icon name="more" tint={color.muted} /></Pressable>
  } />}>
    {showMenu && <Button label="Demo login" secondary onPress={() => { setShowMenu(false); router.push('/login'); }} />}
    <View style={ui.row}><Avatar name={name} size={60} />
      <View><View style={ui.row}><Text style={ui.heading}>{name}</Text><TierBadge mmr={demo.mmr} /></View>
        <View style={ui.row}><Icon name="pin" size={14} tint={color.muted} /><Text style={ui.small}>Home city: {demo.homeCity}</Text></View></View>
    </View>
    <View style={ui.card}>
      <View style={ui.split}><Text style={ui.heading}>{demo.mmr.toLocaleString('en-US')} reputation</Text>
        <Text style={ui.small}>{next ? `Next: ${next.label} at ${next.minMmr.toLocaleString('en-US')}` : 'Top tier'}</Text></View>
      <View style={{ backgroundColor: color.gray, height: 8, borderRadius: 8, overflow: 'hidden' }}>
        <View style={{ backgroundColor: tier.color, height: 8, width: `${Math.round(fraction * 100)}%` }} />
      </View>
      <View style={ui.row}><Icon name="check" size={16} /><Text style={[ui.small, ui.grow]}>{`${tier.label} perks: ${perks.postsPerDay} posts a day · prices up to ${perks.maxPrice} credits${perks.canCreateBoards ? ' · create boards' : ''}`}</Text></View>
    </View>
    <View style={[ui.card, ui.row]}><View style={[ui.center, { width: 40, height: 40, borderRadius: 8, backgroundColor: color.mint }]}><Icon name="coins" /></View>
      <View><Text style={ui.small}>Balance</Text><Text style={ui.heading}>{demo.available} available · {demo.held} held</Text></View>
    </View>
    <View style={ui.card}><View style={ui.split}><Text style={ui.heading}>My posts</Text>
      <View style={ui.row}><Icon name="plus" size={14} /><Text style={ui.link} onPress={() => router.push('/post/new')}>Post a skill</Text></View></View>
      {!posts.length && <Text style={ui.small}>None yet</Text>}
    </View>
    {posts.map(post => <PostCard key={post.id} post={post} />)}
    <Text style={ui.heading}>Credit history</Text>
    <View style={[ui.card, { padding: 0, gap: 0 }]}>
      {[...demo.history, { title: 'Starter grant', post: 'Welcome to SkillSwap', amount: 5 }].map(entry =>
        <View key={entry.title + entry.post} style={[ui.split, { padding: 12 }, entry.amount !== 5 && ui.line]}>
          <View style={ui.grow}><Text style={ui.label}>{entry.title}</Text><Text style={ui.small}>{entry.post}</Text></View>
          <Text style={[ui.label, { color: entry.amount > 0 ? color.teal : color.red }]}>{entry.amount > 0 ? '+' : ''}{entry.amount}</Text>
        </View>)}
    </View>
    <Button label="View welcome screen" secondary onPress={() => router.push('/welcome')} />
  </Screen>;
}
