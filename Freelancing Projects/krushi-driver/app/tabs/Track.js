
// File: app/(tabs)/Track.js
import { StyleSheet, Text, View } from 'react-native';

export default function Track() {
  return (
    <View style={styles.container}>
      <Text>Track Screen</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
