import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { color, ui } from '@/components/PrototypeUI';

export function CityChip({ label, onPress }: { label: string; onPress: () => void }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={styles.city}>
    <Icon name="pin" size={16} />
    <Text style={styles.cityLabel}>{label}</Text>
    <Icon name="down" size={16} tint={color.ink} />
  </Pressable>;
}

export function RadioOption({ label, detail, selected, onPress }: {
  label: string; detail?: string; selected: boolean; onPress: () => void;
}) {
  return <Pressable accessibilityRole="radio" aria-checked={selected} accessibilityState={{ checked: selected }} onPress={onPress}
    style={[styles.radioOption, selected && styles.radioSelected]}>
    <View style={[styles.radio, selected && styles.radioChecked]} />
    <View style={styles.optionContent}>
      <Text style={styles.optionLabel}>{label}</Text>
      {!!detail && <Text style={styles.detail}>{detail}</Text>}
    </View>
  </Pressable>;
}

export function Checkbox({ label, checked, onPress }: { label: string; checked: boolean; onPress: () => void }) {
  return <Pressable accessibilityRole="checkbox" accessibilityLabel={label} aria-checked={checked} accessibilityState={{ checked }} onPress={onPress}
    style={styles.checkboxRow}>
    <View style={[ui.center, styles.checkbox, checked && styles.checkboxChecked]}>
      {checked && <Icon name="check" size={14} tint={color.white} />}
    </View>
    <Text style={styles.optionLabel}>{label}</Text>
  </Pressable>;
}

const styles = StyleSheet.create({
  city: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 6,
    borderWidth: 1, borderColor: '#D4D4D4', borderRadius: 999, backgroundColor: color.white, boxShadow: '0 1px 1px #0000000d' },
  cityLabel: { fontFamily: 'Inter_600SemiBold', fontSize: 14, lineHeight: 20, color: color.ink },
  radioOption: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 12,
    borderWidth: 1, borderColor: '#E5E5E5', borderRadius: 12, backgroundColor: color.white },
  radioSelected: { borderColor: color.teal, backgroundColor: color.mint, boxShadow: '0 0 0 1px #0F766E inset' },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, borderColor: '#D4D4D4', backgroundColor: color.white },
  radioChecked: { borderWidth: 6, borderColor: color.teal },
  optionContent: { flex: 1, minWidth: 0, gap: 2 },
  optionLabel: { fontFamily: 'Inter_500Medium', fontSize: 16, lineHeight: 24, color: color.ink },
  detail: { fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20, color: color.muted },
  checkboxRow: { flexDirection: 'row', alignItems: 'center', minHeight: 44, gap: 10 },
  checkbox: { width: 20, height: 20, borderRadius: 6, borderWidth: 1, borderColor: '#D4D4D4', backgroundColor: color.white },
  checkboxChecked: { borderColor: color.teal, backgroundColor: color.teal },
});
