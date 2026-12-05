import { Checkbox, RadioOption } from '@/components/SelectionControls';
import { useState } from 'react';
import { router } from 'expo-router';
import { Text } from 'react-native';
import { Button, Field, Header, Screen, ui } from '@/components/PrototypeUI';
import { cities } from '@/demo/data';
import { useDemo } from '@/demo/DemoState';

export default function CityScreen() {
  const demo = useDemo();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(demo.city);
  const [remote, setRemote] = useState(demo.remote);
  return <Screen header={<Header title="Show posts from" back />} footer={<Button label="Apply" onPress={() => { demo.setCity(selected); demo.setRemote(remote); router.back(); }} />}>
    <Text style={ui.small}>This only changes what you see. Your home city stays {demo.homeCity}.</Text>
    <Field icon="search" placeholder="Search cities" value={query} onChangeText={setQuery} />
    {cities.filter(city => city.toLowerCase().startsWith(query.trim().toLowerCase())).map(city =>
      <RadioOption key={city} label={city} selected={city === selected}
        detail={city === demo.homeCity ? 'Your home city' : undefined} onPress={() => setSelected(city)} />)}
    <Checkbox label="Include remote posts" checked={remote} onPress={() => setRemote(current => !current)} />
  </Screen>;
}
