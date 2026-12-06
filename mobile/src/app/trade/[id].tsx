import { ChatBubble, MessageBar, SafetyNotice } from '@/components/TradeControls';
import { TradeSheet } from '@/components/TradeSheet';
import { RadioOption } from '@/components/SelectionControls';
import { Icon } from '@/components/Icon';
import { TierUpCelebration } from '@/components/TierUpCelebration';
import { useCallback, useEffect, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Avatar, Button, color, Field, Header, Screen, ScreenSafeArea, StatusPill, TierBadge, TradeStatusPill, ui } from '@/components/PrototypeUI';
import { credits } from '@/state/models';
import { useApp } from '@/state/AppState';
import { tierForMmr, TIERS } from '@/domain/tiers';
import { useMessages } from '@/hooks/useMessages';

type Sheet = 'confirm' | 'price' | 'report' | 'cancel' | null;

function showError(reason: unknown) {
  Alert.alert('Something went wrong', reason instanceof Error ? reason.message : String(reason));
}


export default function TradeRoom() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const app = useApp();
  const [draft, setDraft] = useState('');
  const [sheet, setSheet] = useState<Sheet>(null);
  const closeSheet = useCallback(() => setSheet(null), []);
  const [proposed, setProposed] = useState('');
  const validPrice = /^\d+$/.test(proposed) && Number(proposed) >= 1;
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [stars, setStars] = useState(0);
  const [review, setReview] = useState('');
  const [busy, setBusy] = useState(false);
  const [reported, setReported] = useState(false);
  const [celebrated, setCelebrated] = useState(false);
  const { value: chat } = useMessages(id ?? null);
  const trade = app.tradeFor(id);
  // While this chat is open, anything new in it counts as read.
  const unread = trade?.unread ?? false;
  useEffect(() => {
    if (unread && id) app.markRead(id).catch(() => undefined);
    // Runs once each time the thread turns unread; `app` is a new object on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unread, id]);
  if (!trade) return <Screen header={<Header title="Trade unavailable" back />} />;
  const person = app.person(trade.otherId);
  const payer = trade.payer;
  const price = trade.price;
  const status = reported && ['Locked in', 'Waiting'].includes(trade.status) ? 'In review' : trade.status;
  const insufficient = payer && app.available < price;
  const ratingRequired = status === 'Completed';
  const otherDone = trade.raw.sellerId === trade.otherId ? trade.raw.sellerDone : trade.raw.buyerDone;
  const theirRating = trade.raw.ratings[trade.otherId];
  const messages = chat.filter(message => message.type !== 'disclaimer')
    .map(message => ({ id: message.id, text: message.text, mine: message.senderId === app.me }));
  // Their rating stored my MMR before and after it. If that crossed into a higher tier, celebrate once.
  const mmrBefore = theirRating?.mmrBefore ?? app.mmr;
  const mmrAfter = theirRating?.mmrAfter ?? app.mmr;
  const tieredUp = status === 'Rated' && TIERS.indexOf(tierForMmr(mmrAfter)) > TIERS.indexOf(tierForMmr(mmrBefore));

  function run(action: () => Promise<unknown>, after?: () => void) {
    setBusy(true);
    action().then(() => after?.(), showError).finally(() => setBusy(false));
  }

  function lockIn() {
    if (status !== 'Chatting' || insufficient) return;
    run(() => app.lockIn(id), () => setSheet(null));
  }

  if (tieredUp && theirRating && !celebrated) return <TierUpCelebration ratedBy={person.name}
    stars={theirRating.stars} mmrBefore={mmrBefore} mmrAfter={mmrAfter}
    onContinue={() => { setCelebrated(true); router.replace('/(tabs)/profile'); }} />;

  return <ScreenSafeArea>
    <Header title={trade.postTitle} back detail={<View style={styles.tradeHeader}>
      <Text style={styles.tradeMeta}>{person.name}</Text>
      <TierBadge mmr={person.mmr} />
      <TradeStatusPill inline status={status} />
      <Text style={styles.tradeMeta}>{payer ? 'You pay' : 'You earn'} {price}</Text>
    </View>} />
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[ui.body, styles.messages]}>
      <SafetyNotice />
      {messages.map(message => <ChatBubble key={message.id} message={message.text} mine={message.mine} />)}
      <View style={ui.grow} />
      {status === 'Chatting' && <View style={[ui.card, ui.mint]}>
        <View style={ui.row}><Icon name="coins" /><Text style={[ui.heading, ui.grow]}>{payer ? `${person.name}’s price: ` : 'You’d earn '}{credits(price)}</Text></View>
        <Text style={ui.small}>{payer ? 'Locking in holds your credits until you both mark done.' : `${person.name} locks in the credits before you start.`}</Text>
        {insufficient && <Text style={ui.small}>You have {credits(app.available)} available. Find a request on Boards to earn more.</Text>}
        {payer ? <Button label={`Lock in ${credits(price)}`} disabled={insufficient || busy} onPress={() => setSheet('confirm')} />
          : <Text style={ui.small}>Waiting for {person.name} to lock in.</Text>}
        <Button label="Suggest a different price" secondary onPress={() => { setProposed(String(price)); setSheet('price'); }} />
      </View>}
      {status === 'Locked in' && <View style={[ui.card, ui.mint]}>
        <View style={ui.row}><Icon name="lock" /><Text style={[ui.heading, ui.grow]}>Locked in: {credits(price)} held</Text></View>
        <Text style={ui.small}>{payer ? `Your balance: ${app.available} available · ${app.held} held` : `${credits(price)} held for you`}</Text>
        <Text style={ui.small}>Both of you mark done, then {payer ? person.name : 'you'} get {credits(price)}.</Text>
        {otherDone && <Text style={ui.small}>{person.name} marked done.</Text>}
        <Button label="Mark done" disabled={busy} onPress={() => run(() => app.markDone(id))} />
        <View style={ui.split}><Text style={ui.link} onPress={() => setSheet('report')}>Report a problem</Text>
          <Text style={ui.link} onPress={() => setSheet('cancel')}>Cancel trade</Text></View>
      </View>}
      {status === 'Waiting' && <View style={ui.card}>
        <View style={ui.row}><Icon name="clock" tint={color.ink} /><Text style={[ui.heading, ui.grow]}>You marked done. Waiting on {person.name}.</Text></View>
        <View style={ui.split}><Text style={ui.label}>You</Text><StatusPill label="Done" tone="done" /></View>
        <View style={ui.split}><Text style={ui.label}>{person.name}</Text><StatusPill label="Not yet" tone="neutral" /></View>
        <Text style={ui.link} onPress={() => setSheet('report')}>Report a problem</Text>
      </View>}
      {status === 'Rated' && <View style={ui.card}>
        <View style={ui.row}><Icon name="checkc" /><Text style={ui.heading}>Trade complete</Text></View>
        <Text style={ui.text}>{payer ? 'You paid' : 'You earned'} {credits(price)}.</Text>
        <Text style={ui.small}>Your balance: {app.available} available · {app.held} held</Text>
        {!theirRating && <Text style={ui.small}>Waiting for {person.name}’s rating.</Text>}
      </View>}
      {status === 'Cancelled' && <Text style={[ui.card, ui.label]}>Trade cancelled. Credits returned to the payer.</Text>}
      {status === 'In review' && <Text style={[ui.card, ui.notice, ui.text]}>Report saved for this demo. Credits remain held.</Text>}
    </ScrollView>
    {['Chatting', 'Locked in', 'Waiting'].includes(status) && <MessageBar recipient={person.name} draft={draft} onChange={setDraft}
      onSend={() => { const text = draft.trim(); if (!text) return; setDraft(''); app.sendMessage(id, text).catch(showError); }} />}
    <TradeSheet visible={sheet !== null || ratingRequired} dismissible={!ratingRequired} onDismiss={closeSheet}>
      {dismiss => <>
        {sheet === 'confirm' && <>
          <Text style={ui.title}>Lock in this trade?</Text>
          <Text style={ui.text}>Your credits are held until you both mark done.</Text>
          <View style={[ui.card, { backgroundColor: color.gray }]}>
            <View style={ui.split}><Text style={ui.small}>Skill</Text><Text style={ui.label}>{trade.postTitle}</Text></View>
            <View style={ui.split}><Text style={ui.small}>You pay</Text><Text style={ui.label}>{credits(price)}</Text></View>
            <View style={ui.split}><Text style={ui.small}>{person.name} earns</Text><Text style={ui.label}>{credits(price)}</Text></View>
            <View style={ui.split}><Text style={ui.small}>Your balance</Text><Text style={ui.label}>{app.available} → {app.available - price} available, {app.held + price} held</Text></View>
          </View>
          <View style={ui.row}><Icon name="info" size={16} tint={color.muted} /><Text style={[ui.small, ui.grow]}>If you cancel before either person marks done, your credits are returned.</Text></View>
          <Button label={`Lock in ${credits(price)}`} disabled={insufficient} onPress={lockIn} />
        </>}
        {sheet === 'price' && <>
          <Text style={ui.title}>Suggest a different price</Text>
          <Field label="Credits" keyboardType="number-pad" value={proposed} onChangeText={setProposed} maxLength={2}
            error={proposed !== '' && !validPrice ? 'Enter a whole number greater than zero.' : undefined} />
          <Button label="Send price" disabled={!validPrice || busy}
            onPress={() => run(() => app.proposePrice(id, Number(proposed)), () => setSheet(null))} />
        </>}
        {sheet === 'cancel' && <>
          <Text style={ui.title}>Cancel this trade?</Text>
          <Text style={ui.text}>The held credits will return to the payer.</Text>
          <Button label="Cancel trade and refund" disabled={busy} onPress={() => run(() => app.cancelTrade(id), () => setSheet(null))} />
        </>}
        {sheet === 'report' && <>
          <Header title="Report a problem" back onBack={dismiss}
            detail={<Text style={styles.tradeMeta}>{trade.postTitle} with {person.name} · {credits(price)} held</Text>} />
          <Text style={ui.label}>What happened?</Text>
          {['The other person did not show up', 'It wasn’t what we agreed', 'The other person stopped replying', 'Something else'].map(option =>
            <RadioOption label={option} key={option} selected={reason === option} onPress={() => setReason(option)} />)}
          <Field label="Details (optional)" value={details} onChangeText={setDetails} multiline />
          <View style={[ui.card, ui.notice, ui.row]}><Icon name="lock" tint={color.ink} /><Text style={[ui.small, ui.grow]}>The credits stay held while the trade is in review.</Text></View>
          <Button label="Send demo report" disabled={!reason} onPress={() => { setReported(true); setSheet(null); }} />
        </>}
        {sheet && sheet !== 'report' && <Button label="Go back" secondary onPress={dismiss} />}
        {ratingRequired && <>
          <View style={[ui.center, { gap: 8 }]}>
            <Text style={ui.heading}>{payer ? `You paid ${credits(price)}` : `You earned ${credits(price)}`}</Text>
            <Text style={ui.small}>Balance: {app.available} available · {app.held} held</Text>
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
          <Button label="Submit rating" disabled={!stars || busy} onPress={() => run(() => app.rateTrade(id, stars, review.trim()))} />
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
