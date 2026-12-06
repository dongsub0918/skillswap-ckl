import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, useFonts } from '@expo-google-fonts/inter';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Button, color, Field, ScreenSafeArea, TierBadge, ui } from '@/components/PrototypeUI';
import { TIERS, tierForMmr } from '@/domain/tiers';
import { useApp } from '@/state/AppState';

const steps = [
  'Find a skill on a board, or answer someone’s request',
  'Chat and agree on a price. Locking in holds the credits',
  'Meet up or call. When you both mark done, the credits move',
  'Rate each other. Good ratings raise your reputation',
];

export default function HelpScreen() {
  const app = useApp();
  const [fontsLoaded, fontError] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold });
  const myTier = tierForMmr(app.mmr);

  return <ScreenSafeArea style={styles.page}>
    {(fontsLoaded || fontError) && <>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <Text accessibilityRole="header" style={[styles.semibold, styles.title]}>How SkillSwap works</Text>
        <View style={[styles.card, styles.credits]}>
          <View style={ui.row}>
            <Icon name="coins" size={22} />
            <Text style={[styles.semibold, styles.creditTitle]}>Credits are hours of help</Text>
          </View>
          <Text style={[styles.regular, styles.small, styles.creditCopy]}>
            1 credit is about 1 hour of help. Everyone starts at 0, so you earn credits by helping a neighbor before you spend them on someone else&apos;s skill.
          </Text>
        </View>
        <Text style={[styles.semibold, styles.small]}>How a swap works</Text>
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
            Every trade ends with both people rating each other. Five stars adds 50 reputation and one star takes 50 away. Higher tiers unlock more posts a day, higher prices, and, from Diamond, creating boards.
          </Text>
          <View style={styles.tiers}>
            {TIERS.map(tier => <TierBadge key={tier.id} mmr={tier.minMmr} label={tier.id === myTier.id ? `${tier.label} · you` : undefined} />)}
          </View>
        </View>
        <Field label="Your home city (typed, never tracked)" icon="pin" value={app.homeCity} autoCapitalize="words" returnKeyType="done"
          labelStyle={[styles.medium, styles.small, styles.creditCopy]} frameStyle={styles.cityField}
          iconStyle={{ left: 15 }} style={[styles.regular, styles.cityInput]}
          onChangeText={value => { app.setHomeCity(value); app.setCity(value); }} />
        <View style={styles.spacer} />
        <Button label="Got it" style={styles.action} labelStyle={styles.buttonText} onPress={() => router.back()} />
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
  cityField: { borderColor: '#D4D4D4', boxShadow: '0 1px 2px #0000000d' },
  cityInput: { paddingLeft: 42, paddingVertical: 8 },
  spacer: { flexGrow: 1, minHeight: 1 },
  action: { paddingHorizontal: 16, paddingVertical: 9 },
  buttonText: { fontFamily: 'Inter_600SemiBold', fontWeight: 'normal' },
});
