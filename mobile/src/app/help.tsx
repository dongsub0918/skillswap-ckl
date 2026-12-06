import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, useFonts } from '@expo-google-fonts/inter';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Button, color, Field, ScreenSafeArea, TierBadge, ui } from '@/components/PrototypeUI';
import { useDemo } from '@/demo/DemoState';

const steps = [
  'Help someone: answer a request, or post a skill you can share',
  'Meet up or call, both mark done, and you earn the credits',
  "Spend them on someone else's skill",
];

const previewTiers = [
  { mmr: 0, label: 'Bronze · you' },
  { mmr: 800 },
  { mmr: 1100 },
  { mmr: 1400 },
  { mmr: 1700 },
  { mmr: 2000 },
];

export default function HelpScreen() {
  const demo = useDemo();
  const [fontsLoaded, fontError] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold });

  return <ScreenSafeArea style={styles.page}>
    {(fontsLoaded || fontError) && <>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <Text accessibilityRole="header" style={[styles.semibold, styles.title]}>How SkillSwap works</Text>
        <View style={[styles.card, styles.credits]}>
          <View style={ui.row}>
            <Icon name="coins" size={22} />
            <Text style={[styles.semibold, styles.creditTitle]}>You start with 0 credits</Text>
          </View>
          <Text style={[styles.regular, styles.small, styles.creditCopy]}>
            Earn credits by helping a neighbor, then spend them on anyone&apos;s skill. 1 credit is about 1 hour of help.
          </Text>
        </View>
        <Text style={[styles.semibold, styles.small]}>How to get started</Text>
        <View style={styles.steps}>
          {steps.map((step, index) => <View key={step} style={styles.step}>
            <View style={[ui.center, styles.stepNumber]}><Text style={[styles.semibold, styles.numberText]}>{index + 1}</Text></View>
            <Text style={[styles.regular, ui.grow]}>{step}</Text>
          </View>)}
        </View>
        <View style={[styles.card, styles.reputation]}>
          <View style={ui.row}>
            <Icon name="trophy" size={20} />
            <Text style={styles.semibold}>Reputation and tiers</Text>
          </View>
          <Text style={[styles.regular, styles.small]}>
            Good ratings raise your reputation. Higher tiers unlock more posts a day, higher prices, and creating boards.
          </Text>
          <View style={styles.tiers}>
            {previewTiers.map(tier => <TierBadge key={tier.mmr} {...tier} />)}
            <Text style={[styles.medium, styles.badgeText, styles.moreTiers]}>and up</Text>
          </View>
        </View>
        <Field label="Your city (typed, never tracked)" icon="pin" value={demo.homeCity} autoCapitalize="words" returnKeyType="done"
          labelStyle={[styles.medium, styles.small, styles.creditCopy]} frameStyle={styles.cityField}
          iconStyle={{ left: 15 }} style={[styles.regular, styles.cityInput]}
          onChangeText={value => { demo.setHomeCity(value); demo.setCity(value); }} />
        <View style={styles.spacer} />
        <Button label="Browse skills near you" style={styles.action} labelStyle={styles.buttonText}
          onPress={() => router.replace('/(tabs)/boards')} />
        <Button label="Post a skill you can share" secondary style={[styles.action, styles.secondary]}
          labelStyle={[styles.buttonText, styles.secondaryText]} onPress={() => router.push('/post/new')} />
      </ScrollView>
    </>}
  </ScreenSafeArea>;
}

const styles = StyleSheet.create({
  page: { backgroundColor: color.white },
  content: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 24, gap: 12 },
  regular: { fontFamily: 'Inter_400Regular', fontSize: 16, lineHeight: 24, color: color.ink },
  medium: { fontFamily: 'Inter_500Medium', fontSize: 16, lineHeight: 24, color: color.ink },
  semibold: { fontFamily: 'Inter_600SemiBold', fontSize: 16, lineHeight: 24, color: color.ink },
  title: { fontSize: 24, lineHeight: 32 },
  small: { fontSize: 14, lineHeight: 20, color: '#525252' },
  card: { borderWidth: 1, borderRadius: 16, padding: 16 },
  credits: { backgroundColor: '#E6F2F1', borderColor: '#9FC9C4', gap: 6 },
  creditTitle: { fontSize: 18, lineHeight: 28, color: '#0B3B37', flexShrink: 1 },
  creditCopy: { color: '#404040' },
  steps: { gap: 8 },
  step: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepNumber: { width: 28, height: 28, borderRadius: 14, backgroundColor: color.teal },
  numberText: { color: color.white, fontSize: 14, lineHeight: 20 },
  reputation: { backgroundColor: color.white, borderColor: '#E5E5E5', gap: 8, boxShadow: '0 1px 2px #0000000d' },
  tiers: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 6, rowGap: 6, paddingTop: 4 },
  badgeText: { fontSize: 12, lineHeight: 18 },
  moreTiers: { color: '#737373' },
  cityField: { borderColor: '#D4D4D4', boxShadow: '0 1px 2px #0000000d' },
  cityInput: { paddingLeft: 42, paddingVertical: 8 },
  spacer: { flexGrow: 1, minHeight: 1 },
  action: { paddingHorizontal: 16, paddingVertical: 9 },
  secondary: { borderColor: '#D4D4D4' },
  buttonText: { fontFamily: 'Inter_600SemiBold', fontWeight: 'normal' },
  secondaryText: { color: '#1F2937' },
});
