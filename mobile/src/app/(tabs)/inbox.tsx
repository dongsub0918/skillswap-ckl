import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { Avatar, Header, Pill, Screen, TierBadge, TradeStatusPill, ui } from '@/components/PrototypeUI';
import { useApp } from '@/state/AppState';

export default function InboxScreen() {
  const app = useApp();
  return <Screen tab header={<Header title="Inbox" />}>
    {!app.trades.length && <Text style={ui.text}>No conversations yet. Message someone from a post on Boards.</Text>}
    {app.trades.map(trade => {
      const person = app.person(trade.otherId);
      // Unread = the latest message came from the other person.
      const unread = trade.raw.lastMessage?.senderId === trade.otherId;
      return <Pressable key={trade.id} accessibilityRole="button" style={[ui.card, unread && ui.mint]}
        onPress={() => router.push({ pathname: '/trade/[id]', params: { id: trade.id } })}>
        <View style={ui.row}><Avatar name={person.name} size={36} />
          <View style={ui.grow}><Text style={ui.label}>{trade.postTitle}</Text>
            <View style={ui.row}><Text style={ui.small}>{person.name}</Text><TierBadge mmr={person.mmr} /></View></View>
          {unread && <Pill label="New" />}
        </View>
        <Text numberOfLines={1} style={ui.text}>{trade.preview}</Text>
        <TradeStatusPill status={trade.status} label={`${trade.status} · You ${trade.payer ? 'pay' : 'earn'} ${trade.price}`} />
      </Pressable>;
    })}
  </Screen>;
}
