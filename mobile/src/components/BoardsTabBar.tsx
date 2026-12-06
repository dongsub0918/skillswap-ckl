import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/Icon';
import { color, ui } from '@/components/PrototypeUI';
import { useApp } from '@/state/AppState';

const tabs = [
  { name: 'boards', label: 'Boards', icon: 'grid', href: '/(tabs)/boards' },
  { name: 'inbox', label: 'Inbox', icon: 'msg', href: '/(tabs)/inbox' },
  { name: 'profile', label: 'Profile', icon: 'user', href: '/(tabs)/profile' },
] as const;

type TabName = (typeof tabs)[number]['name'];

export function BottomTabs({ activeTab, onSelect }: { activeTab: string; onSelect: (name: TabName) => void }) {
  const { bottom } = useSafeAreaInsets();
  const { hasUnread } = useApp();
  return <View accessibilityRole="tablist" style={[styles.bar, { paddingBottom: Math.max(bottom, 16) }]}>
    {tabs.map(tab => {
      const active = activeTab === tab.name;
      const dot = tab.name === 'inbox' && hasUnread;
      return <Pressable key={tab.name} accessibilityRole="tab" aria-selected={active} accessibilityState={{ selected: active }}
        accessibilityLabel={dot ? `${tab.label}, new messages` : tab.label} onPress={() => onSelect(tab.name)} style={[ui.center, styles.tab]}>
        <View>
          <Icon name={tab.icon} size={24} tint={active ? color.teal : '#98A2B3'} />
          {dot && <View testID="inbox-unread-dot" style={styles.dot} />}
        </View>
        <Text style={[styles.label, active && styles.active]}>{tab.label}</Text>
      </Pressable>;
    })}
  </View>;
}

export function BoardsTabBar() {
  return <BottomTabs activeTab="boards" onSelect={name => {
    const target = tabs.find(tab => tab.name === name);
    if (target) router.dismissTo(target.href);
  }} />;
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#E5E5E5', backgroundColor: color.white },
  tab: { flex: 1, minHeight: 55, gap: 4, paddingTop: 4 },
  label: { fontFamily: 'Inter_500Medium', fontSize: 12, lineHeight: 18, color: '#737373' },
  active: { fontFamily: 'Inter_600SemiBold', color: color.teal },
  dot: { position: 'absolute', top: -3, right: -5, width: 12, height: 12, borderRadius: 6,
    backgroundColor: color.red, borderWidth: 2, borderColor: color.white },
});
