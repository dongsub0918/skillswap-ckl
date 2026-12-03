import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

export default function InboxScreen() {
  return (
    <View style={styles.container}>
      <Text variant="headlineMedium">Inbox</Text>
      <Text variant="bodyLarge">Your chats will live here.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
});
