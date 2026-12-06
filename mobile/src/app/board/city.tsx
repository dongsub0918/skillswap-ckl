import { Checkbox, RadioOption } from '@/components/SelectionControls';
import { useState } from 'react';
import { router } from 'expo-router';
import { Text } from 'react-native';
import { Button, Field, Header, Screen, ui } from '@/components/PrototypeUI';
import { useApp } from '@/state/AppState';

export default function CityScreen() {
  const app = useApp();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(app.city);
  const [remote, setRemote] = useState(app.remote);
  return <Screen header={<Header title="Show posts from" back />} footer={<Button label="Apply" onPress={() => { app.setCity(selected); app.setRemote(remote); router.back(); }} />}>
    <Text style={ui.small}>This only changes what you see. Your home city stays {app.homeCity}.</Text>
    <Field icon="search" placeholder="Search cities" value={query} onChangeText={setQuery} />
    {app.cities.filter(city => city.toLowerCase().startsWith(query.trim().toLowerCase())).map(city =>
      <RadioOption key={city} label={city} selected={city === selected}
        detail={city === app.homeCity ? 'Your home city' : undefined} onPress={() => setSelected(city)} />)}
    <Checkbox label="Include remote posts" checked={remote} onPress={() => setRemote(current => !current)} />
  </Screen>;
}
