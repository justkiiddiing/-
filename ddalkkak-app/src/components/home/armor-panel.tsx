import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet } from 'react-native';

export function ArmorPanel() {
  return (
    <LinearGradient
      colors={['#12141A', '#0B0D11']}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
    />
  );
}
