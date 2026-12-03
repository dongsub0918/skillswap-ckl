import { StyleSheet, View } from 'react-native';
import { Searchbar, Text } from 'react-native-paper';
import { useState } from 'react';

export default function BoardsScreen() {
  const [query, setQuery] = useState('');
  return (
    <View style={styles.container}>
      <Text variant="headlineMedium">Boards</Text>
      <Searchbar placeholder="Search boards" value={query} onChangeText={setQuery} />
      <Text variant="bodyLarge">Board list will live here..</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
});
