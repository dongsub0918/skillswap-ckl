import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Text } from 'react-native';
import { Button, Field, Header, Screen, ui } from '@/components/PrototypeUI';
import { slugify } from '@/domain/trade';
import { perksForMmr } from '@/domain/tiers';
import { useApp } from '@/state/AppState';

/** Create a topic board. Only Diamond+ members see the entry point on Boards; the rules enforce it too. */
export default function CreateBoardScreen() {
  const params = useLocalSearchParams<{ name?: string }>();
  const app = useApp();
  const [name, setName] = useState(params.name ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const id = slugify(name);
  const duplicate = app.boards.some(board => board.id === id || board.name.toLowerCase() === name.trim().toLowerCase());

  if (!perksForMmr(app.mmr).canCreateBoards) return <Screen header={<Header title="New topic board" back />}>
    <Text style={[ui.card, ui.notice, ui.text]}>Creating boards unlocks at Diamond.</Text>
    <Button label="Back to Boards" onPress={() => router.replace('/(tabs)/boards')} />
  </Screen>;

  return <Screen header={<Header title="New topic board" back />}>
    <Field label="Board name" value={name} onChangeText={setName} maxLength={30}
      error={duplicate ? 'This board already exists.' : error ?? undefined} />
    <Field label="Board ID" value={id} editable={false} />
    <Button label="Create board" disabled={name.trim().length < 3 || !id || duplicate || saving} onPress={() => {
      setSaving(true);
      setError(null);
      app.createBoard(name).then(
        created => router.replace({ pathname: '/board/[id]', params: { id: created } }),
        (reason: Error) => { setError(reason.message); setSaving(false); });
    }} />
  </Screen>;
}
