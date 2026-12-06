import { useState } from 'react';
import { slugify } from '@/domain/trade';
import { router, useLocalSearchParams } from 'expo-router';
import { Text } from 'react-native';
import { Button, Field, Header, Screen, ui } from '@/components/PrototypeUI';
import { useDemo } from '@/demo/DemoState';
import { perksForMmr } from '@/domain/tiers';

export default function SuggestBoardScreen() {
  const params = useLocalSearchParams<{ name?: string }>();
  const demo = useDemo();
  const [name, setName] = useState(params.name ?? '');
  const [sent, setSent] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const canCreate = perksForMmr(demo.mmr).canCreateBoards;
  const id = slugify(name);
  const duplicate = demo.boards.some(board => board.id === id || board.name.toLowerCase() === name.trim().toLowerCase()) || demo.suggestions.includes(id);
  return <Screen header={<Header title={canCreate ? 'New topic board' : 'Suggest a board'} back />}>
    {sent ? <>
      <Text accessibilityLiveRegion="polite" style={[ui.card, ui.mint, ui.label]}>Suggestion saved for this demo.</Text>
      <Button label="Back to Boards" onPress={() => router.replace('/(tabs)/boards')} />
    </> : <>
      {!canCreate && <Text style={[ui.card, ui.notice, ui.text]}>Board creation unlocks at Diamond. You can suggest a new topic here.</Text>}
      <Field label="Board name" value={name} onChangeText={setName} maxLength={30}
        error={duplicate ? 'This board already exists or has been suggested.' : error ?? undefined} />
      {canCreate && <Field label="Board ID" value={id} editable={false} />}
      <Button label={canCreate ? 'Create board' : 'Send suggestion'} disabled={name.trim().length < 3 || !id || duplicate || saving} onPress={() => {
        if (canCreate) {
          setSaving(true);
          setError(null);
          demo.createBoard(name).then(
            created => router.replace({ pathname: '/board/[id]', params: { id: created } }),
            (reason: Error) => { setError(reason.message); setSaving(false); });
        } else {
          demo.setSuggestions(current => [...current, id]);
          setSent(true);
        }
      }} />
    </>}
  </Screen>;
}
