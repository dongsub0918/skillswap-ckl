import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { BoardsTabBar } from '@/components/BoardsTabBar';
import { Icon } from '@/components/Icon';
import { PostCard } from '@/components/PostCard';
import { Avatar, Button, color, Header, Screen, TierBadge, ui } from '@/components/PrototypeUI';
import { profileReviews } from '@/demo/data';
import { useDemo } from '@/demo/DemoState';

export default function PublicProfile() {
  const { id, postId } = useLocalSearchParams<{ id: string; postId?: string }>();
  const demo = useDemo();
  const [opening, setOpening] = useState(false);
  const person = demo.people[id];
  if (!person) return <Screen header={<Header title="Profile unavailable" back />} />;

  const mmr = person.mmr;
  const posts = demo.posts.filter(post => post.author === id);
  const messagePost = posts.find(post => post.id === postId) ?? posts[0];
  const reviews = profileReviews[id] ?? [];
  const location = id === demo.me ? demo.homeCity : person.city;
  const memberDetails = [location, person.joined && `Member since ${person.joined}`].filter(Boolean).join(' · ');

  return <Screen header={<Header title="Profile" back />} bottom={<BoardsTabBar />} bodyStyle={styles.body} footerStyle={styles.footer}
    footer={id !== demo.me && messagePost && <Button label={`Message ${person.name}`}
      labelStyle={styles.buttonLabel} disabled={opening} onPress={() => {
        setOpening(true);
        demo.openTrade(messagePost.id).then(tradeId => router.push({ pathname: '/trade/[id]', params: { id: tradeId } }))
          .catch((reason: Error) => Alert.alert('Couldn’t open the chat', reason.message))
          .finally(() => setOpening(false));
      }} />}>
    <View style={[ui.row, styles.identity]}>
      <Avatar name={person.name} size={60} />
      <View style={ui.grow}>
        <View style={ui.row}>
          <Text style={styles.name}>{person.name}</Text><TierBadge mmr={mmr} />
        </View>
        {!!memberDetails && <View style={ui.row}>
          {location && <Icon name="pin" size={14} tint={color.muted} />}
          <Text style={[styles.copy, ui.grow]}>{memberDetails}</Text>
        </View>}
      </View>
    </View>
    <View style={ui.row}>
      <Stat label="rating" value={person.rating} star />
      <Stat label="swaps" value={String(person.swaps)} />
      <Stat label="reputation" value={mmr.toLocaleString('en-US')} />
    </View>
    <Text accessibilityRole="header" style={styles.sectionTitle}>Active posts</Text>
    {posts.length ? posts.map(post => <PostCard key={post.id} post={post} />) :
      <Text style={styles.copy}>No active posts yet.</Text>}
    <Text accessibilityRole="header" style={styles.sectionTitle}>Reviews</Text>
    {reviews.length ? reviews.map(review =>
      <View key={review.author} style={styles.review}>
        <View style={ui.split}>
          <View style={ui.row}>
            <Avatar name={review.author} size={28} />
            <Text style={styles.reviewer}>{review.author}</Text><TierBadge mmr={review.mmr} />
          </View>
          <View style={styles.stars} accessible accessibilityLabel={`${review.stars} out of 5 stars`}>
            {Array.from({ length: review.stars }, (_, index) => <Icon key={index} name="star" size={12} tint={color.gold} />)}
          </View>
        </View>
        <Text style={styles.copy}>{review.text}</Text>
      </View>
    ) : <Text style={styles.copy}>No reviews yet.</Text>}
  </Screen>;
}

function Stat({ label, value, star = false }: { label: string; value: string; star?: boolean }) {
  return <View style={[ui.center, styles.stat]}>
    <View style={[ui.row, { gap: 4 }]}>
      {star && <Icon name="star" size={16} tint={color.gold} />}
      <Text style={styles.statValue}>{value}</Text>
    </View>
    <Text style={styles.statLabel}>{label}</Text>
  </View>;
}

const styles = StyleSheet.create({
  body: { gap: 12, paddingTop: 14 },
  footer: { paddingVertical: 12 },
  identity: { gap: 14 },
  name: { fontFamily: 'Inter_600SemiBold', fontSize: 20, lineHeight: 30, color: color.ink },
  copy: { fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20, color: color.muted },
  stat: { flex: 1, minHeight: 72, borderRadius: 12, backgroundColor: '#F7F7F7', gap: 4, paddingHorizontal: 4, paddingVertical: 8 },
  statValue: { fontFamily: 'Inter_600SemiBold', fontSize: 18, lineHeight: 24, color: color.ink },
  statLabel: { fontFamily: 'Inter_400Regular', fontSize: 12, lineHeight: 18, color: color.muted },
  sectionTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 16, lineHeight: 24, color: color.ink },
  review: { padding: 12, gap: 6, borderWidth: 1, borderColor: color.line, borderRadius: 16,
    backgroundColor: color.white, boxShadow: '0 1px 2px #0000000d' },
  reviewer: { fontFamily: 'Inter_600SemiBold', fontSize: 14, lineHeight: 20, color: color.ink },
  stars: { flexDirection: 'row' },
  buttonLabel: { fontFamily: 'Inter_600SemiBold', fontWeight: 'normal' },
});
