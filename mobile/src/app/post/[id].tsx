import { BoardsTabBar } from '@/components/BoardsTabBar';
import { Icon } from '@/components/Icon';
import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Alert, Pressable, Text, View } from 'react-native';
import { Avatar, BackButton, Button, color, Header, Pill, Screen, TierBadge, ui } from '@/components/PrototypeUI';
import { credits } from '@/demo/data';
import { useDemo } from '@/demo/DemoState';

export default function PostDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const demo = useDemo();
  const [confirm, setConfirm] = useState(false);
  const [opening, setOpening] = useState(false);
  const post = demo.posts.find(item => item.id === id);
  if (!post) return <Screen header={<Header title="Post unavailable" back />} />;
  const author = demo.person(post.author);
  const own = post.author === demo.me;
  const request = post.kind === 'Request';

  return <Screen bottom={<BoardsTabBar />} bodyStyle={{ padding: 20, gap: 12 }} footerStyle={{ paddingVertical: 12 }}
    header={request ? <Header title="Request" back /> : <View style={[ui.center, { height: 200, backgroundColor: color.pale }]}>
      <Icon name={demo.boards.find(board => board.id === post.topic)?.icon ?? 'grid'} size={96} />
      <View style={{ position: 'absolute', left: 16, top: 12 }}><BackButton floating /></View>
    </View>} footer={own ? <>
    <Button label="Edit post" onPress={() => router.push({ pathname: '/post/new', params: { edit: id } })} />
    <Button label={confirm ? 'Confirm delete' : 'Delete post'} secondary onPress={() => {
      if (!confirm) setConfirm(true);
      else { void demo.deletePost(id); router.replace('/(tabs)/profile'); }
    }} />
  </> : <Button label={request ? 'Offer to help' : `Message ${author.name}`} disabled={opening} onPress={() => {
    setOpening(true);
    demo.openTrade(id).then(tradeId => router.push({ pathname: '/trade/[id]', params: { id: tradeId } }))
      .catch((reason: Error) => Alert.alert('Couldn’t open the chat', reason.message))
      .finally(() => setOpening(false));
  }} />}>
    <Pill label={post.kind} background={request ? color.yellow : color.mint} foreground={request ? color.ink : color.teal} />
    <Text accessibilityRole="header" style={[ui.title, { fontFamily: 'Inter_600SemiBold', fontWeight: 'normal', fontSize: 24 }]}>{post.title}</Text>
    <View style={ui.row}><Icon name="coins" size={16} />
      <Text style={ui.label}>{request ? `${author.name} pays ` : ''}{credits(post.price)}</Text>
      {post.location !== 'Private' && <>
        <Icon name={post.location === 'Remote' ? 'globe' : 'pin'} size={16} tint={color.muted} />
        <Text style={ui.small}>{post.location}</Text>
      </>}
    </View>
    <Text style={ui.text}>{post.description}</Text>
    <Pressable accessibilityRole="button" style={[ui.card, ui.row]} onPress={() => router.push({ pathname: '/user/[id]', params: { id: post.author, postId: post.id } })}>
      <Avatar name={author.name} />
      <View style={ui.grow}><View style={ui.row}><Text style={ui.label}>{author.name}</Text><TierBadge mmr={author.mmr} /></View>
        <View style={ui.row}><Icon name="star" size={14} tint={color.gold} /><Text style={ui.small}>{author.rating} · {author.swaps} swaps</Text></View></View>
      <Text style={ui.link}>View profile</Text><Icon name="right" size={14} />
    </Pressable>
    <View style={[ui.card, request && ui.mint]}>
      {request ? <><View style={ui.row}><Icon name="coins" size={20} /><Text style={ui.label}>You’d earn {credits(post.price)}</Text></View><Text style={ui.small}>The person paying locks in the credits. They’re released when both people mark done.</Text></>
        : <View style={ui.row}><Icon name="shield" tint={color.muted} /><Text style={[ui.small, ui.grow]}>Meet somewhere public. Share the exact meeting spot in private chat.</Text></View>}
    </View>
  </Screen>;
}
