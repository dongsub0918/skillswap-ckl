import { StyleSheet, View } from 'react-native';
import { Chip, Text } from 'react-native-paper';

import { STARTING_MMR, tierForMmr } from '@/domain/tiers';

export default function ProfileScreen() {
  const tier = tierForMmr(STARTING_MMR);
  return (
    <View style={styles.container}>
      <Text variant="headlineMedium">Your Profile</Text>
      <Chip style={{ alignSelf: 'flex-start', backgroundColor: tier.color }} textStyle={styles.chip}>
        {tier.label} · {STARTING_MMR} MMR
      </Chip>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  chip: { color: '#fff', fontWeight: '700' },
});
