import { Icon } from '@/components/Icon';
import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { Avatar, Button, color, Header, Screen, TierBadge, ui } from '@/components/PrototypeUI';
import { PostCard } from '@/components/PostCard';
import { useApp } from '@/state/AppState';
import { perksForMmr, tierForMmr, tierProgress } from '@/domain/tiers';

export default function ProfileScreen() {
  const app = useApp();
  const tier = tierForMmr(app.mmr);
  const perks = perksForMmr(app.mmr);
  const { next, fraction } = tierProgress(app.mmr);
  const name = app.person(app.me).name;
  const posts = app.posts.filter(post => post.author === app.me);
  return <Screen tab header={<Header title="Profile" />}>
    <View style={ui.row}><Avatar name={name} size={60} />
      <View><View style={ui.row}><Text style={ui.heading}>{name}</Text><TierBadge mmr={app.mmr} /></View>
        <View style={ui.row}><Icon name="pin" size={14} tint={color.muted} /><Text style={ui.small}>Home city: {app.homeCity}</Text></View></View>
    </View>
    <View style={ui.card}>
      <View style={ui.split}><Text style={ui.heading}>{app.mmr.toLocaleString('en-US')} reputation</Text>
        <Text style={ui.small}>{next ? `Next: ${next.label} at ${next.minMmr.toLocaleString('en-US')}` : 'Top tier'}</Text></View>
      <View style={{ backgroundColor: color.gray, height: 8, borderRadius: 8, overflow: 'hidden' }}>
        <View style={{ backgroundColor: tier.color, height: 8, width: `${Math.round(fraction * 100)}%` }} />
      </View>
      <View style={ui.row}><Icon name="check" size={16} /><Text style={[ui.small, ui.grow]}>{`${tier.label} perks: ${perks.postsPerDay} posts a day · prices up to ${perks.maxPrice} credits${perks.canCreateBoards ? ' · create boards' : ''}`}</Text></View>
    </View>
    <View style={[ui.card, ui.row]}><View style={[ui.center, { width: 40, height: 40, borderRadius: 8, backgroundColor: color.mint }]}><Icon name="coins" /></View>
      <View><Text style={ui.small}>Balance</Text><Text style={ui.heading}>{app.available} available · {app.held} held</Text></View>
    </View>
    <View style={ui.card}><View style={ui.split}><Text style={ui.heading}>My posts</Text>
      <View style={ui.row}><Icon name="plus" size={14} /><Text style={ui.link} onPress={() => router.push('/post/new')}>Post a skill</Text></View></View>
      {!posts.length && <Text style={ui.small}>None yet</Text>}
    </View>
    {posts.map(post => <PostCard key={post.id} post={post} />)}
    <Text style={ui.heading}>Credit history</Text>
    <View style={[ui.card, { padding: 0, gap: 0 }]}>
      {app.history.map((entry, index) =>
        <View key={entry.id} style={[ui.split, { padding: 12 }, index > 0 && ui.line]}>
          <View style={ui.grow}><Text style={ui.label}>{entry.title}</Text><Text style={ui.small}>{entry.post}</Text></View>
          <Text style={[ui.label, { color: entry.amount > 0 ? color.teal : color.red }]}>{entry.amount > 0 ? '+' : ''}{entry.amount}</Text>
        </View>)}
    </View>
    <Button label="Help" secondary icon="info" onPress={() => router.push('/help')} />
  </Screen>;
}
