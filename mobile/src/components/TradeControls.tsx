import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { color, Field, ui } from '@/components/PrototypeUI';

export function ChatBubble({ message, mine }: { message: string; mine: boolean }) {
  return <View style={[styles.bubble, mine && styles.sent]}>
    <Text style={[styles.message, mine && styles.sentText]}>{message}</Text>
  </View>;
}

export function SafetyNotice() {
  return <View style={styles.notice}>
    <Icon name="shield" size={16} tint={color.ink} />
    <Text style={styles.noticeText}>
      Private chat. It&apos;s saved and may be reviewed for safety. Share only what your swap needs.
    </Text>
  </View>;
}

export function MessageBar({ recipient, draft, onChange, onSend }: {
  recipient: string; draft: string; onChange: (text: string) => void; onSend: () => void;
}) {
  const disabled = !draft.trim();
  return <View style={styles.messageBar}>
    <View style={ui.grow}>
      <Field placeholder={`Message ${recipient}`} value={draft} onChangeText={onChange} maxLength={1000}
        frameStyle={styles.messageField} style={styles.messageInput} />
    </View>
    <Pressable accessibilityRole="button" accessibilityLabel="Send" accessibilityState={{ disabled }} disabled={disabled}
      onPress={onSend} style={[ui.center, styles.send]}>
      <Icon name="send" tint={color.white} />
    </Pressable>
  </View>;
}

const styles = StyleSheet.create({
  bubble: { alignSelf: 'flex-start', maxWidth: '78%', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 16,
    borderBottomLeftRadius: 4, backgroundColor: '#F5F5F5' },
  sent: { alignSelf: 'flex-end', backgroundColor: color.teal, borderBottomLeftRadius: 16, borderBottomRightRadius: 4 },
  message: { fontFamily: 'Inter_400Regular', fontSize: 16, lineHeight: 24, color: color.ink },
  sentText: { color: color.white },
  notice: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 10,
    borderRadius: 10, backgroundColor: '#FEF3C7' },
  noticeText: { flex: 1, fontFamily: 'Inter_400Regular', fontSize: 12, lineHeight: 18, color: color.ink },
  messageBar: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 12,
    borderTopWidth: 1, borderColor: '#E5E5E5', backgroundColor: color.white },
  messageField: { backgroundColor: '#FAFAFA', borderColor: '#E5E5E5', borderRadius: 999, boxShadow: 'none' },
  messageInput: { paddingHorizontal: 16 },
  send: { width: 44, height: 44, borderRadius: 22, backgroundColor: color.teal },
});
