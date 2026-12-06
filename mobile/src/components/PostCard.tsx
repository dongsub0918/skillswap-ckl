import { Icon } from '@/components/Icon';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Avatar, color, Pill, TierBadge, ui } from '@/components/PrototypeUI';
import { credits, people, type Post } from '@/demo/data';
import { useDemo } from '@/demo/DemoState';

export function PostCard({ post }: { post: Post }) {
  const demo = useDemo();
  const author = people[post.author];
  return <Pressable accessibilityRole="button" style={[ui.card, styles.card]} onPress={() => router.push({ pathname: '/post/[id]', params: { id: post.id } })}>
    <View style={ui.split}>
      <Pill label={post.kind} background={post.kind === 'Request' ? color.yellow : color.mint} foreground={post.kind === 'Request' ? color.ink : color.teal} />
      {post.ageLabel && <Text style={styles.age}>{post.ageLabel}</Text>}
    </View>
    <Text style={styles.title}>{post.title}</Text>
    <View style={ui.row}><Icon name="coins" size={16} /><Text style={styles.price}>{credits(post.price)}</Text>
      {post.location !== 'Private' && <><Text style={styles.separator}>·</Text><Icon name={post.location === 'Remote' ? 'globe' : 'pin'} size={16} tint={color.muted} /><Text style={ui.small}>{post.location}</Text></>}</View>
    <View style={ui.row}><Avatar name={author.name} size={24} /><Text style={ui.small}>{author.name}</Text><TierBadge mmr={post.author === demo.me ? demo.mmr : author.mmr} /></View>
  </Pressable>;
}

const styles = StyleSheet.create({
  card: { borderRadius: 12 },
  title: { fontFamily: 'Inter_600SemiBold', color: '#1F2937', fontSize: 16, lineHeight: 24 },
  price: { fontFamily: 'Inter_600SemiBold', color: '#1F2937', fontSize: 14, lineHeight: 20 },
  separator: { color: '#737373' },
  age: { fontFamily: 'Inter_400Regular', color: '#737373', fontSize: 12, lineHeight: 18 },
});
