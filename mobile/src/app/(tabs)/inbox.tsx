import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { Avatar, Header, Pill, Screen, TierBadge, TradeStatusPill, ui } from '@/components/PrototypeUI';
import { people } from '@/demo/data';
import { useDemo } from '@/demo/DemoState';

export default function InboxScreen() {
  const demo = useDemo();
  const threads = [...new Set([...Object.keys(demo.trades).reverse(), 'tune-up', 'python'])];
  return <Screen tab header={<Header title="Inbox" />}>
    {threads.map(id => {
      const post = demo.posts.find(item => item.id === id);
      if (!post) return null;
      const trade = demo.tradeFor(id);
      const person = people[post.author];
      const preview = trade.messages.at(-1)?.text ?? (id === 'tune-up' ? 'Perfect, see you then.' : id === 'python' ? 'Thanks! Same time Thursday?' : 'Conversation started');
      return <Pressable key={id} accessibilityRole="button" style={[ui.card, !demo.trades[id] && ui.mint]}
        onPress={() => { if (!demo.trades[id]) demo.updateTrade(id, { price: post.price }); router.push({ pathname: '/trade/[id]', params: { id } }); }}>
        <View style={ui.row}><Avatar name={person.name} size={36} />
          <View style={ui.grow}><Text style={ui.label}>{post.title}</Text>
            <View style={ui.row}><Text style={ui.small}>{person.name}</Text><TierBadge mmr={person.mmr} /></View></View>
          {!demo.trades[id] && <Pill label="1" />}
        </View>
        <Text numberOfLines={1} style={ui.text}>{preview}</Text>
        <TradeStatusPill status={trade.status} label={`${trade.status} · You ${post.kind === 'Offer' ? 'pay' : 'earn'} ${trade.price || post.price}`} />
      </Pressable>;
    })}
  </Screen>;
}
