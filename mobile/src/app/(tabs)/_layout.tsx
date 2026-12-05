import { Tabs } from 'expo-router';

import { BottomTabs } from '@/components/BoardsTabBar';

export default function TabsLayout() {
  return <Tabs screenOptions={{ headerShown: false }}
    tabBar={({ state, emitter, navigateToTab }) => <BottomTabs activeTab={state.routes[state.index].name} onSelect={name => {
      const route = state.routes.find(item => item.name === name);
      if (!route) return;
      const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
      if (!event.defaultPrevented && state.routes[state.index].key !== route.key) navigateToTab(route.key);
    }} />}>
    <Tabs.Screen name="boards" options={{ title: 'Boards' }} />
    <Tabs.Screen name="inbox" options={{ title: 'Inbox' }} />
    <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
  </Tabs>;
}
