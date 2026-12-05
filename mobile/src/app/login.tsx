import { Icon } from '@/components/Icon';
import { useState } from 'react';
import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { Button, color, Field, Screen, ui } from '@/components/PrototypeUI';

export default function LoginScreen() {
  const [email, setEmail] = useState('maya@example.com');
  const [password, setPassword] = useState('demo-preview');
  return <Screen footer={<Text style={[ui.small, { textAlign: 'center' }]}>New here? <Text style={ui.link} onPress={() => router.push('/welcome')}>Create an account</Text></Text>}>
    <View style={[ui.center, { paddingTop: 48, paddingBottom: 18, gap: 12 }]}>
      <View style={[ui.center, { width: 72, height: 72, borderRadius: 20, backgroundColor: color.teal }]}><Icon name="repeat" size={36} tint={color.white} /></View>
      <Text style={[ui.title, { fontSize: 36, lineHeight: 44 }]}>SkillSwap</Text>
      <Text style={[ui.text, { textAlign: 'center' }]}>Neighbors trade skills for time-credits, not cash</Text>
    </View>
    <Field label="Email" icon="mail" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
    <Field label="Password" icon="lock" value={password} onChangeText={setPassword} secureTextEntry />
    <Button label="Log in" disabled={!email.trim() || !password} onPress={() => router.replace('/(tabs)/boards')} />
  </Screen>;
}
