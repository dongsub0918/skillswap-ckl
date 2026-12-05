import { Icon, type IconName } from '@/components/Icon';
import { useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
  type StyleProp, type TextInputProps, type TextStyle, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { tierForMmr, type TierId } from '@/domain/tiers';

export const color = {
  teal: '#0F766E', mint: '#E6F2F1', pale: '#CFE8E5', ink: '#171717',
  muted: '#525252', line: '#E5E5E5', paper: '#FDFDFD', white: '#FFFFFF',
  gray: '#F5F5F5', yellow: '#FEF3C7', gold: '#D4A017', red: '#B42318',
};

export const ui = StyleSheet.create({
  page: { flex: 1, backgroundColor: color.paper, paddingTop: Platform.OS === 'web' ? 47 : 0 },
  body: { padding: 16, gap: 14, flexGrow: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  split: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' },
  grow: { flex: 1 },
  title: { fontSize: 26, lineHeight: 32, fontWeight: '700', color: color.ink },
  heading: { fontSize: 18, lineHeight: 26, fontWeight: '700', color: color.ink },
  label: { fontSize: 16, lineHeight: 24, fontWeight: '600', color: color.ink },
  text: { fontSize: 16, lineHeight: 24, color: color.ink },
  small: { fontSize: 14, lineHeight: 20, color: color.muted },
  card: { padding: 16, gap: 8, borderRadius: 16, borderWidth: 1, borderColor: color.line, backgroundColor: color.white },
  mint: { backgroundColor: color.mint, borderColor: '#9ACBC6' },
  notice: { backgroundColor: color.yellow, borderColor: color.yellow, borderRadius: 10 },
  line: { borderTopWidth: 1, borderColor: color.line },
  footer: { padding: 16, gap: 8, borderTopWidth: 1, borderColor: color.line, backgroundColor: color.paper },
  center: { alignItems: 'center', justifyContent: 'center' },
  link: { color: color.teal, fontWeight: '700', paddingVertical: 8 },
  chip: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start', backgroundColor: color.mint },
});

export function ScreenSafeArea({ children, tab = false, style }: {
  children: ReactNode; tab?: boolean; style?: StyleProp<ViewStyle>;
}) {
  return <SafeAreaView style={[ui.page, style]} testID="screen-safe-area"
    edges={{ top: 'maximum', left: 'additive', right: 'additive', bottom: tab ? 'off' : 'additive' }}>
    <KeyboardAvoidingView style={ui.grow} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {children}
    </KeyboardAvoidingView>
  </SafeAreaView>;
}

export function Screen({ children, header, footer, bottom, tab, bodyStyle, footerStyle }: {
  children?: ReactNode; header?: ReactNode; footer?: ReactNode; bottom?: ReactNode; tab?: boolean; bodyStyle?: StyleProp<ViewStyle>;
  footerStyle?: StyleProp<ViewStyle>;
}) {
  return <ScreenSafeArea tab={tab || !!bottom}>
    {header}
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[ui.body, bodyStyle]}>{children}</ScrollView>
    {footer && <View style={[ui.footer, footerStyle]}>{footer}</View>}
    {bottom}
  </ScreenSafeArea>;
}

export function BackButton({ floating = false, onPress }: { floating?: boolean; onPress?: () => void }) {
  return <Pressable accessibilityRole="button" accessibilityLabel="Go back" hitSlop={{ left: 6, right: 6 }}
    onPress={onPress ?? (() => router.canGoBack() ? router.back() : router.replace('/(tabs)/boards'))}
    style={[ui.center, styles.backButton, floating && styles.floatingBack]}>
    <Icon name="left" tint={color.ink} />
  </Pressable>;
}

export function Header({ title, back, detail, right, onBack }: {
  title: string; back?: boolean; detail?: ReactNode; right?: ReactNode; onBack?: () => void;
}) {
  return <View style={[styles.header, back && styles.subpageHeader, !!detail && styles.detailHeader]} testID="screen-header">
    {back && <BackButton onPress={onBack} />}
    <View style={styles.headerContent}>
      <Text accessibilityRole="header" style={[
        styles.headerTitle, back && styles.subpageTitle, !!detail && styles.detailTitle,
      ]}>{title}</Text>
      {detail}
    </View>
    {right}
  </View>;
}

export function Button({ label, onPress, secondary, disabled, icon, style, labelStyle }: {
  label: string; onPress: () => void; secondary?: boolean; disabled?: boolean; icon?: IconName;
  style?: StyleProp<ViewStyle>; labelStyle?: StyleProp<TextStyle>;
}) {
  const [focused, setFocused] = useState(false);
  const foreground = disabled ? '#737373' : secondary ? '#1F2937' : color.white;
  return <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!disabled }} disabled={disabled}
    onPress={onPress} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
    style={({ pressed }) => [
      styles.button, secondary && styles.secondary, style,
      pressed && !disabled && styles.buttonPressed,
      focused && !disabled && styles.focusRing,
      disabled && (secondary ? styles.secondaryDisabled : styles.primaryDisabled),
    ]}>
    {icon && <Icon name={icon} tint={foreground} />}
    <Text style={[styles.buttonText, { color: foreground }, labelStyle, disabled && styles.disabledText]}>{label}</Text>
  </Pressable>;
}

// React Native Web accepts the CSS outline reset; native uses the field border.
const webInputStyle = Platform.select({ web: { outlineStyle: 'none', outlineWidth: 0 } }) as unknown as TextInputProps['style'];

export function Field({ label, icon, onFocus, onBlur, labelStyle, frameStyle, iconStyle, error, ...props }: TextInputProps & {
  label?: string; icon?: IconName; labelStyle?: StyleProp<TextStyle>; frameStyle?: StyleProp<ViewStyle>; iconStyle?: StyleProp<ViewStyle>; error?: string;
}) {
  const [focused, setFocused] = useState(false);
  const disabled = props.editable === false || props.readOnly;
  return <View style={{ gap: 6 }}>
    {label && <Text style={[styles.inputLabel, labelStyle]}>{label}</Text>}
    <View style={[styles.inputRow, frameStyle, focused && !error && !disabled && styles.inputFocused,
      !!error && !disabled && styles.inputError, disabled && styles.inputDisabled]}>
      <TextInput showSoftInputOnFocus {...props} accessibilityLabel={props.accessibilityLabel ?? label ?? props.placeholder}
        accessibilityHint={error ?? props.accessibilityHint} accessibilityState={{ ...props.accessibilityState, disabled }}
        placeholderTextColor="#737373" underlineColorAndroid="transparent"
        onFocus={event => { setFocused(true); onFocus?.(event); }}
        onBlur={event => { setFocused(false); onBlur?.(event); }}
        style={[styles.input, icon && styles.inputWithIcon, props.multiline && styles.multilineInput, props.style, disabled && styles.inputDisabledText, webInputStyle]} />
      {icon && <View pointerEvents="none" style={[styles.inputIcon, iconStyle]}><Icon name={icon} tint={color.muted} /></View>}
    </View>
    {!!error && !disabled && <Text accessibilityLiveRegion="polite" style={styles.errorText}>{error}</Text>}
  </View>;
}

export function Pill({ label, background = color.mint, foreground = color.teal, inline = false, border }: {
  label: string; background?: string; foreground?: string; inline?: boolean; border?: string;
}) {
  return <View style={[styles.pill, { backgroundColor: background }, inline && styles.inlinePill,
    border && { borderWidth: 1, borderColor: border }]}>
    <Text style={[styles.pillText, { color: foreground }]}>{label}</Text>
  </View>;
}

const tierColors: Record<TierId, { background: string; foreground?: string; border?: string }> = {
  bronze: { background: '#A0612B', foreground: color.white },
  silver: { background: '#8E9AA6' },
  gold: { background: '#D4A017' },
  platinum: { background: '#9FD3D1', border: '#3FA7A3' },
  emerald: { background: '#19864C', foreground: color.white },
  diamond: { background: '#3472D8', foreground: color.white },
  master: { background: '#8457EA', foreground: color.white },
  grandmaster: { background: '#DC2626', foreground: color.white },
  challenger: { background: '#F59E0B' },
};

export function TierBadge({ mmr, label }: { mmr: number; label?: string }) {
  const tier = tierForMmr(mmr);
  return <Pill inline foreground="#1F2937" label={label ?? tier.label} {...tierColors[tier.id]} />;
}

const statusColors = {
  neutral: { background: '#F5F5F5', foreground: '#404040' },
  active: { background: '#E6F2F1', foreground: '#0F766E' },
  attention: { background: '#FEF3C7', foreground: '#171717' },
  done: { background: '#CFE8E5', foreground: '#0B3B37' },
};

const tradeStatusColors = {
  Chatting: 'neutral',
  'Locked in': 'active',
  Waiting: 'attention',
  Completed: 'done',
  Rated: 'done',
  Cancelled: 'neutral',
  'In review': 'attention',
} as const;

export function TradeStatusPill({ status, label, inline }: { status: keyof typeof tradeStatusColors; label?: string; inline?: boolean }) {
  return <StatusPill label={label ?? status} tone={tradeStatusColors[status]} inline={inline} />;
}

export function StatusPill({ label, tone, inline }: { label: string; tone: keyof typeof statusColors; inline?: boolean }) {
  return <Pill label={label} inline={inline} {...statusColors[tone]} />;
}

export function Avatar({ name, size = 44 }: { name: string; size?: number }) {
  const large = size >= 56;
  return <View style={[ui.center, { width: size, height: size, borderRadius: size / 2, backgroundColor: color.pale }]}>
    <Text style={[styles.avatarText, large && styles.avatarLargeText]}>{name[0]}</Text>
  </View>;
}

const styles = StyleSheet.create({
  focusRing: { boxShadow: '0 0 0 4px #CFE8E5' },
  buttonPressed: { opacity: 0.82 },
  buttonText: { fontFamily: 'Inter_600SemiBold', fontSize: 16, lineHeight: 24, textAlign: 'center' },
  primaryDisabled: { backgroundColor: '#F5F5F5', borderColor: '#F5F5F5' },
  secondaryDisabled: { backgroundColor: '#FFFFFF', borderColor: '#E5E5E5' },
  disabledText: { color: '#737373' },
  inputLabel: { fontFamily: 'Inter_500Medium', fontSize: 14, lineHeight: 20, color: '#404040' },
  inputError: { borderColor: '#DC2626' },
  inputDisabled: { backgroundColor: '#FAFAFA', borderColor: '#E5E5E5', boxShadow: 'none' },
  inputDisabledText: { color: '#525252' },
  errorText: { fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20, color: '#DC2626' },
  pill: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
  inlinePill: { alignSelf: 'center' },
  pillText: { fontFamily: 'Inter_600SemiBold', fontSize: 12, lineHeight: 18 },
  avatarText: { fontFamily: 'Inter_600SemiBold', fontSize: 16, lineHeight: 24, color: '#0B3B37' },
  avatarLargeText: { fontSize: 20, lineHeight: 30 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, minHeight: 48, backgroundColor: color.paper },
  subpageHeader: { minHeight: 55, borderBottomWidth: 1, borderBottomColor: color.line },
  detailHeader: { minHeight: 65, paddingVertical: 6 },
  headerContent: { flex: 1, minWidth: 0, gap: 4 },
  headerTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 24, lineHeight: 32, color: color.ink },
  subpageTitle: { fontSize: 18, lineHeight: 28 },
  detailTitle: { fontSize: 16, lineHeight: 24 },
  backButton: { width: 28, minHeight: 44 },
  floatingBack: { width: 40, minHeight: 40, borderRadius: 20, backgroundColor: color.white, boxShadow: '0 2px 4px #0000001a' },
  button: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: color.teal,
    minHeight: 44, paddingVertical: 9, paddingHorizontal: 16, borderRadius: 8, borderWidth: 1, borderColor: color.teal, outlineWidth: 0 },
  secondary: { backgroundColor: color.white, borderColor: '#D4D4D4' },
  inputRow: { borderWidth: 1, borderColor: '#D4D4D4', borderRadius: 8, backgroundColor: color.white, boxShadow: '0 1px 2px #0000000d' },
  inputFocused: { borderColor: color.teal, boxShadow: '0 0 0 1px #0F766E inset, 0 0 0 4px #CFE8E5' },
  input: { minWidth: 0, paddingHorizontal: 14, paddingVertical: 9, minHeight: 42, color: color.ink, fontFamily: 'Inter_400Regular', fontSize: 16, lineHeight: 24 },
  inputWithIcon: { paddingLeft: 42 },
  inputIcon: { position: 'absolute', left: 14, top: 11 },
  multilineInput: { minHeight: 88, textAlignVertical: 'top' },
});
