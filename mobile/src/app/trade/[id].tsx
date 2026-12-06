import { ChatBubble, MessageBar, SafetyNotice } from '@/components/TradeControls';
import { TradeSheet } from '@/components/TradeSheet';
import { RadioOption } from '@/components/SelectionControls';
import { Icon } from '@/components/Icon';
import { TierUpCelebration } from '@/components/TierUpCelebration';
import { useCallback, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Avatar, Button, color, Field, Header, Screen, ScreenSafeArea, StatusPill, TierBadge, TradeStatusPill, ui } from '@/components/PrototypeUI';
import { credits, people } from '@/demo/data';
import { useDemo } from '@/demo/DemoState';

type Sheet = 'confirm' | 'price' | 'report' | 'cancel' | null;
const tuneUpChat = [
  { text: 'Hi! Is Saturday morning OK?', mine: true },
  { text: 'Sure, after 10. Meet at the bike rack outside Kerrytown Market?', mine: false },
  { text: 'Perfect, see you then.', mine: true },
];
const flatTireChat = [
  { text: 'I can swap the tube for you. Thursday evening work?', mine: true },
  { text: 'Yes! Thursday 6pm outside the downtown library?', mine: false },
  { text: 'See you there.', mine: true },
];


export default function TradeRoom() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const demo = useDemo();
  const [draft, setDraft] = useState('');
  const [sheet, setSheet] = useState<Sheet>(null);
  const closeSheet = useCallback(() => setSheet(null), []);
  const [proposed, setProposed] = useState('');
  const validPrice = /^\d+$/.test(proposed) && Number(proposed) >= 1;
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [stars, setStars] = useState(0);
  const [review, setReview] = useState('');
  const [celebrate, setCelebrate] = useState(false);
  const post = demo.posts.find(item => item.id === id);
  if (!post || post.author === demo.me) return <Screen header={<Header title="Trade unavailable" back />} />;
  const person = people[post.author];
  const payer = post.kind === 'Offer';
  const trade = demo.tradeFor(id);
  const price = trade.price || post.price;
  const status = trade.status;
  const insufficient = payer && demo.available < price;
  const ratingRequired = status === 'Completed';
  const sampleChat = id === 'tune-up' ? tuneUpChat : id === 'flat-tire' ? flatTireChat : [];
  const messages = [...sampleChat, ...trade.messages];

  function addMessage(text: string, mine = true) {
    demo.updateTrade(id, { messages: [...trade.messages, { text, mine }] });
  }

  function lockIn() {
    if (status !== 'Chatting' || insufficient) return;
    demo.updateTrade(id, { status: 'Locked in', price });
    setSheet(null);
  }

  if (celebrate) return <TierUpCelebration ratedBy={person.name}
    onContinue={() => router.replace('/(tabs)/profile')} />;

  return <ScreenSafeArea>
    <Header title={post.title} back detail={<View style={styles.tradeHeader}>
      <Text style={styles.tradeMeta}>{person.name}</Text>
      <TierBadge mmr={person.mmr} />
      <TradeStatusPill inline status={status} />
      <Text style={styles.tradeMeta}>{payer ? 'You pay' : 'You earn'} {price}</Text>
    </View>} />
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[ui.body, styles.messages]}>
      <SafetyNotice />
      {messages.map((message, index) => <ChatBubble key={index} message={message.text} mine={message.mine} />)}
      <View style={ui.grow} />
      {status === 'Chatting' && <View style={[ui.card, ui.mint]}>
        <View style={ui.row}><Icon name="coins" /><Text style={[ui.heading, ui.grow]}>{payer ? `${person.name}’s price: ` : 'You’d earn '}{credits(price)}</Text></View>
        <Text style={ui.small}>{payer ? 'Locking in holds your credits until you both mark done.' : `${person.name} locks in the credits before you start.`}</Text>
        {insufficient && <Text style={ui.small}>You have {credits(demo.available)} available. Find a request on Boards to earn more.</Text>}
        <Button label={payer ? `Lock in ${credits(price)}` : `Simulate ${person.name} locking in`} disabled={insufficient}
          onPress={() => payer ? setSheet('confirm') : lockIn()} />
        <Button label="Suggest a different price" secondary onPress={() => { setProposed(String(price)); setSheet('price'); }} />
      </View>}
      {status === 'Locked in' && <View style={[ui.card, ui.mint]}>
        <View style={ui.row}><Icon name="lock" /><Text style={[ui.heading, ui.grow]}>Locked in: {credits(price)} held</Text></View>
        <Text style={ui.small}>{payer ? `Your balance: ${demo.available} available · ${demo.held} held` : `${credits(price)} held for you`}</Text>
        <Text style={ui.small}>Both of you mark done, then {payer ? person.name : 'you'} get {credits(price)}.</Text>
        <Button label="Mark done" onPress={() => demo.updateTrade(id, { status: 'Waiting' })} />
        <View style={ui.split}><Text style={ui.link} onPress={() => setSheet('report')}>Report a problem</Text>
          <Text style={ui.link} onPress={() => setSheet('cancel')}>Cancel trade</Text></View>
      </View>}
      {status === 'Waiting' && <View style={ui.card}>
        <View style={ui.row}><Icon name="clock" tint={color.ink} /><Text style={[ui.heading, ui.grow]}>You marked done. Waiting on {person.name}.</Text></View>
        <View style={ui.split}><Text style={ui.label}>You</Text><StatusPill label="Done" tone="done" /></View>
        <View style={ui.split}><Text style={ui.label}>{person.name}</Text><StatusPill label="Not yet" tone="neutral" /></View>
        <Button label={`Simulate ${person.name} marking done`} onPress={() => demo.updateTrade(id, { status: 'Completed' })} />
        <Text style={ui.link} onPress={() => setSheet('report')}>Report a problem</Text>
      </View>}
      {status === 'Rated' && <View style={ui.card}>
        <View style={ui.row}><Icon name="checkc" /><Text style={ui.heading}>Trade complete</Text></View>
        <Text style={ui.text}>{payer ? 'You paid' : 'You earned'} {credits(price)}.</Text>
        <Text style={ui.small}>Your balance: {demo.available} available · {demo.held} held</Text>
      </View>}
      {status === 'Cancelled' && <Text style={[ui.card, ui.label]}>Trade cancelled. Credits returned to the payer.</Text>}
      {status === 'In review' && <Text style={[ui.card, ui.notice, ui.text]}>Report saved for this demo. Credits remain held.</Text>}
    </ScrollView>
    {['Chatting', 'Locked in', 'Waiting'].includes(status) && <MessageBar recipient={person.name} draft={draft} onChange={setDraft}
      onSend={() => { addMessage(draft.trim()); setDraft(''); }} />}
    <TradeSheet visible={sheet !== null || ratingRequired} dismissible={!ratingRequired} onDismiss={closeSheet}>
      {dismiss => <>
        {sheet === 'confirm' && <>
          <Text style={ui.title}>Lock in this trade?</Text>
          <Text style={ui.text}>Your credits are held until you both mark done.</Text>
          <View style={[ui.card, { backgroundColor: color.gray }]}>
            <View style={ui.split}><Text style={ui.small}>Skill</Text><Text style={ui.label}>{post.title}</Text></View>
            <View style={ui.split}><Text style={ui.small}>You pay</Text><Text style={ui.label}>{credits(price)}</Text></View>
            <View style={ui.split}><Text style={ui.small}>{person.name} earns</Text><Text style={ui.label}>{credits(price)}</Text></View>
            <View style={ui.split}><Text style={ui.small}>Your balance</Text><Text style={ui.label}>{demo.available} → {demo.available - price} available, {demo.held + price} held</Text></View>
          </View>
          <View style={ui.row}><Icon name="info" size={16} tint={color.muted} /><Text style={[ui.small, ui.grow]}>If you cancel before either person marks done, your credits are returned.</Text></View>
          <Button label={`Lock in ${credits(price)}`} disabled={insufficient} onPress={lockIn} />
        </>}
        {sheet === 'price' && <>
          <Text style={ui.title}>Suggest a different price</Text>
          <Field label="Credits" keyboardType="number-pad" value={proposed} onChangeText={setProposed} maxLength={2}
            error={proposed !== '' && !validPrice ? 'Enter a whole number greater than zero.' : undefined} />
          <Button label="Simulate price agreement" disabled={!validPrice} onPress={() => {
            const agreed = Number(proposed);
            demo.updateTrade(id, { price: agreed, messages: [...trade.messages,
              { text: `I suggest ${credits(agreed)}.`, mine: true },
              { text: `${credits(agreed)} works for me.`, mine: false }] });
            setSheet(null);
          }} />
        </>}
        {sheet === 'cancel' && <>
          <Text style={ui.title}>Cancel this trade?</Text>
          <Text style={ui.text}>The held credits will return to the payer.</Text>
          <Button label="Cancel trade and refund" onPress={() => { demo.updateTrade(id, { status: 'Cancelled' }); setSheet(null); }} />
        </>}
        {sheet === 'report' && <>
          <Header title="Report a problem" back onBack={dismiss}
            detail={<Text style={styles.tradeMeta}>{post.title} with {person.name} · {credits(price)} held</Text>} />
          <Text style={ui.label}>What happened?</Text>
          {['The other person did not show up', 'It wasn’t what we agreed', 'The other person stopped replying', 'Something else'].map(option =>
            <RadioOption label={option} key={option} selected={reason === option} onPress={() => setReason(option)} />)}
          <Field label="Details (optional)" value={details} onChangeText={setDetails} multiline />
          <View style={[ui.card, ui.notice, ui.row]}><Icon name="lock" tint={color.ink} /><Text style={[ui.small, ui.grow]}>The credits stay held while the trade is in review.</Text></View>
          <Button label="Send demo report" disabled={!reason} onPress={() => { demo.updateTrade(id, { status: 'In review', report: { reason, details: details.trim() } }); setSheet(null); }} />
        </>}
        {sheet && sheet !== 'report' && <Button label="Go back" secondary onPress={dismiss} />}
        {ratingRequired && <>
          <View style={[ui.center, { gap: 8 }]}>
            <Text style={ui.heading}>{payer ? `You paid ${credits(price)}` : `You earned ${credits(price)}`}</Text>
            <Text style={ui.small}>Balance: {demo.available} available · {demo.held} held</Text>
            <Avatar name={person.name} size={56} />
            <Text style={ui.title}>Rate {person.name}</Text>
            <Text style={ui.text}>How was your swap?</Text>
          </View>
          <View style={[ui.row, { justifyContent: 'center' }]}>{[1, 2, 3, 4, 5].map(value =>
            <Pressable accessibilityRole="radio" accessibilityLabel={`${value} out of 5`} accessibilityState={{ selected: value === stars }} key={value}
              onPress={() => setStars(value)} style={[ui.center, { width: 44, height: 44, borderRadius: 8, backgroundColor: color.paper }]}>
              <Icon name="star" size={32} tint={value <= stars ? color.gold : '#C2C8CF'} />
            </Pressable>)}</View>
          <Field label="Comment (optional)" value={review} onChangeText={setReview} multiline />
          <Button label="Submit rating" disabled={!stars} onPress={() => {
            setCelebrate(demo.mmr < 1100);
            demo.updateTrade(id, { status: 'Rated', rating: { stars, comment: review.trim() } });
          }} />
        </>}
      </>}
    </TradeSheet>
  </ScreenSafeArea>;
}

const styles = StyleSheet.create({
  tradeHeader: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 6, rowGap: 4 },
  tradeMeta: { fontFamily: 'Inter_500Medium', fontSize: 12, lineHeight: 18, color: color.muted },
  messages: { gap: 10, paddingVertical: 12 },
});
