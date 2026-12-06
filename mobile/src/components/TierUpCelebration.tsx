import { Inter_400Regular, Inter_600SemiBold, useFonts } from '@expo-google-fonts/inter';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, ScrollView, StyleSheet, Text, useWindowDimensions, View, type DimensionValue } from 'react-native';

import { Icon } from '@/components/Icon';
import { Button, color, ScreenSafeArea, TierBadge, ui } from '@/components/PrototypeUI';
import { perksForMmr, tierForMmr } from '@/domain/tiers';

const confetti = [
  { x: 36, angle: 0, color: '#D4A017' },
  { x: 333, angle: -30, color: '#3B82F6' },
  { x: 98, angle: -15, color: '#1E9E5A' },
  { x: 300, angle: 0, color: '#D4A017' },
  { x: 184, angle: -20, color: '#3FA7A3' },
  { x: 356, angle: -60, color: '#D4A017' },
  { x: 31, angle: -40, color: '#8B5CF6' },
  { x: 350, angle: 0, color: '#F59E0B' },
  { x: 42, angle: -25, color: '#DC2626' },
  { x: 121, angle: -10, color: '#D4A017' },
  { x: 263, angle: -45, color: '#3B82F6' },
  { x: 340, angle: 0, color: '#1E9E5A' },
];

function Confetti() {
  const { height } = useWindowDimensions();
  const [progress] = useState(() => confetti.map(() => new Animated.Value(0)));
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    let mounted = true;
    const fall = Animated.stagger(58, progress.map((value, index) => Animated.timing(value, {
      toValue: 1,
      duration: 1700 + (index % 4) * 160,
      easing: Easing.in(Easing.quad),
      useNativeDriver: Platform.OS !== 'web',
      isInteraction: false,
    })));

    AccessibilityInfo.isReduceMotionEnabled().then(reduced => {
      if (!mounted) return;
      if (reduced) {
        setFinished(true);
        return;
      }
      fall.start(({ finished: completed }) => { if (mounted && completed) setFinished(true); });
    }).catch(() => { if (mounted) setFinished(true); });

    return () => {
      mounted = false;
      fall.stop();
    };
  }, [progress]);

  if (finished) return null;

  return <View pointerEvents="none" aria-hidden style={styles.confettiLayer}>
    {confetti.map((piece, index) => {
      const value = progress[index];
      const drift = index % 2 === 0 ? 1 : -1;
      return <Animated.View key={piece.x} testID="celebration-confetti"
        style={[styles.confettiPiece, {
          left: `${piece.x / 390 * 100}%` as DimensionValue,
          backgroundColor: piece.color,
          opacity: value.interpolate({ inputRange: [0, 0.06, 0.78, 1], outputRange: [0, 1, 1, 0] }),
          transform: [
            { translateY: value.interpolate({ inputRange: [0, 1], outputRange: [-24, height + 16] }) },
            { translateX: value.interpolate({ inputRange: [0, 0.32, 0.66, 1], outputRange: [0, 18 * drift, -10 * drift, 15 * drift] }) },
            { rotate: value.interpolate({ inputRange: [0, 1], outputRange: [`${piece.angle}deg`, `${piece.angle + 260 * drift}deg`] }) },
          ],
        }]} />;
    })}
  </View>;
}

type Props = { ratedBy: string; stars: number; mmrBefore: number; mmrAfter: number; onContinue: () => void };

const perkText = (mmr: number) => {
  const perks = perksForMmr(mmr);
  const posts = Number.isFinite(perks.postsPerDay) ? `${perks.postsPerDay} posts a day` : 'Unlimited posts';
  const price = Number.isFinite(perks.maxPrice) ? `prices up to ${perks.maxPrice} credits` : 'any price';
  return [posts, price, perks.canCreateBoards && 'create boards'].filter(Boolean).join(', ');
};

export function TierUpCelebration({ ratedBy, stars, mmrBefore, mmrAfter, onContinue }: Props) {
  const [fontsLoaded, fontError] = useFonts({ Inter_400Regular, Inter_600SemiBold });
  const tier = tierForMmr(mmrAfter);
  const format = (mmr: number) => mmr.toLocaleString('en-US');

  return <ScreenSafeArea style={styles.page}>
    {(fontsLoaded || fontError) && <>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[ui.center, styles.medal, { backgroundColor: tier.color }]} testID="tier-medal"><Icon name="tierTrophy" size={52} tint={color.white} /></View>
        <Text style={[styles.semibold, styles.eyebrow]}>TIER UP</Text>
        <Text accessibilityRole="header" style={[styles.semibold, styles.title]}>You reached {tier.label}</Text>
        <View style={[ui.row, styles.tierRow]}>
          <TierBadge mmr={mmrBefore} />
          <Icon name="arrow" tint={color.muted} />
          <TierBadge mmr={mmrAfter} />
        </View>
        <Text style={[styles.semibold, styles.reputation]}>Reputation {format(mmrBefore)} → {format(mmrAfter)}</Text>
        <Text style={[styles.regular, styles.description]}>{ratedBy} rated you {stars} star{stars === 1 ? '' : 's'}, and that pushed you over.</Text>
        <View style={styles.perk}>
          <View style={ui.row}><Icon name="checkc" /><Text style={styles.semibold}>Perk unlocked</Text></View>
          <Text style={[styles.regular, styles.perkDescription]}>{perkText(mmrAfter)}</Text>
        </View>
        <Button label="Continue" style={styles.continueButton} labelStyle={styles.buttonText} onPress={onContinue} />
      </ScrollView>
      <Confetti />
    </>}
  </ScreenSafeArea>;
}

const styles = StyleSheet.create({
  page: { backgroundColor: '#E6F2F1', overflow: 'hidden' },
  content: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28, paddingBottom: 48, gap: 20 },
  medal: { width: 136, height: 136, borderRadius: 68, backgroundColor: color.gold,
    boxShadow: '0 12px 16px -4px #00000014, 0 4px 6px -2px #00000008, 0 2px 2px -1px #0000000a' },
  regular: { fontFamily: 'Inter_400Regular', fontSize: 16, lineHeight: 24, color: '#404040' },
  semibold: { fontFamily: 'Inter_600SemiBold', fontSize: 16, lineHeight: 24, color: color.ink },
  eyebrow: { fontSize: 14, lineHeight: 20, letterSpacing: 2, color: color.teal },
  title: { fontSize: 36, lineHeight: 44, letterSpacing: -0.72, textAlign: 'center' },
  tierRow: { gap: 12 },
  reputation: { fontSize: 20, lineHeight: 30, textAlign: 'center' },
  description: { width: '100%', textAlign: 'center' },
  perk: { alignSelf: 'stretch', padding: 16, gap: 4, borderWidth: 1, borderColor: '#E5E5E5', borderRadius: 16,
    backgroundColor: color.white, boxShadow: '0 1px 2px #0000000d' },
  perkDescription: { fontSize: 14, lineHeight: 20 },
  continueButton: { alignSelf: 'stretch' },
  buttonText: { fontFamily: 'Inter_600SemiBold', fontWeight: 'normal' },
  confettiLayer: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  confettiPiece: { position: 'absolute', top: 0, width: 10, height: 14, borderRadius: 2 },
});
