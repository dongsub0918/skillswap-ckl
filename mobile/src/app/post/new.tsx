import { Icon, type IconName } from '@/components/Icon';
import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { Button, Field, Header, Screen, TierBadge, ui } from '@/components/PrototypeUI';
import { credits, type Post } from '@/demo/data';
import { useDemo } from '@/demo/DemoState';
import { perksForMmr } from '@/domain/tiers';

export default function PostForm() {
  const { topic, edit } = useLocalSearchParams<{ topic?: string; edit?: string }>();
  const demo = useDemo();
  const existing = demo.posts.find(post => post.id === edit && post.author === demo.me);
  const [board, setBoard] = useState(existing?.topic ?? topic ?? 'languages');
  const [showBoards, setShowBoards] = useState(false);
  const [kind, setKind] = useState<Post['kind']>(existing?.kind ?? 'Offer');
  const [title, setTitle] = useState(existing?.title ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [price, setPrice] = useState(existing?.price ?? 1);
  const [location, setLocation] = useState(existing?.location ?? demo.homeCity);
  const [cityQuery, setCityQuery] = useState(existing?.location ?? demo.homeCity);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { maxPrice: cap, postsPerDay } = perksForMmr(demo.mmr);
  const locationIcons: Record<string, IconName> = { Remote: 'globe', Private: 'eyeoff' };
  const remaining = Math.max(0, postsPerDay - demo.posts.filter(post => post.author === demo.me).length);

  return <Screen header={<Header title={existing ? 'Edit post' : 'New post'} back />} footer={<>
    <Button label={existing ? 'Save changes' : 'Post'} disabled={!title.trim() || !description.trim() || price > cap || (!existing && !remaining) || saving}
      onPress={() => {
        setSaving(true);
        setError(null);
        demo.savePost({ topic: board, kind, title: title.trim(), description: description.trim(), price, location }, existing?.id).then(
          id => router.replace({ pathname: '/post/[id]', params: { id } }),
          (reason: Error) => { setError(reason.message); setSaving(false); });
      }} />
    {error && <Text style={[ui.small, { textAlign: 'center' }]}>Couldn’t save: {error}</Text>}
    {!existing && <Text style={[ui.small, { textAlign: 'center' }]}>{remaining} of {postsPerDay} posts left today</Text>}
  </>}>
    <Text style={ui.small}>Topic</Text>
    <Button label={demo.boards.find(item => item.id === board)?.name ?? 'Choose a topic'} secondary icon="down" onPress={() => setShowBoards(!showBoards)} />
    {showBoards && demo.boards.map(item => <Button key={item.id} label={item.name} secondary onPress={() => { setBoard(item.id); setShowBoards(false); }} />)}
    <View style={ui.split}>
      <Button label="Offer: I can help" secondary={kind !== 'Offer'} onPress={() => setKind('Offer')} />
      <Button label="Request: I need help" secondary={kind !== 'Request'} onPress={() => setKind('Request')} />
    </View>
    <Field label="Title" value={title} onChangeText={setTitle} maxLength={80} placeholder="Spanish conversation practice" />
    <Field label="Description" value={description} onChangeText={setDescription} multiline placeholder="Describe the skill or help you need" />
    <Text style={ui.small}>{kind === 'Offer' ? 'You earn' : 'You pay'}</Text>
    <View style={ui.row}>
      <Button label="−" secondary disabled={price <= 1} onPress={() => setPrice(price - 1)} />
      <Icon name="coins" size={20} /><Text style={ui.heading}>{credits(price)}</Text>
      <Button label="+" secondary disabled={price >= cap} onPress={() => setPrice(price + 1)} />
    </View>
    <View style={ui.row}><Text style={ui.small}>Up to {credits(cap)} as</Text><TierBadge mmr={demo.mmr} /></View>
    <Text style={ui.small}>Location</Text>
    <View style={ui.split}>
      {[demo.homeCity, 'Remote', 'Private'].map(choice => <Button key={choice} label={choice === 'Private' ? 'Don’t disclose' : choice}
        icon={locationIcons[choice] ?? 'pin'} secondary={choice !== location} onPress={() => setLocation(choice)} />)}
    </View>
    {location !== 'Remote' && location !== 'Private' && <>
      <Field label="Choose another city" value={cityQuery} onChangeText={setCityQuery} />
      {demo.cities.filter(city => city !== location && city.toLowerCase().startsWith(cityQuery.trim().toLowerCase())).map(city =>
        <Pressable accessibilityRole="button" key={city} onPress={() => { setLocation(city); setCityQuery(city); }}><Text style={ui.link}>{city}</Text></Pressable>)}
    </>}
  </Screen>;
}
