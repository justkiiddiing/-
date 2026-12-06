import { Platform, StyleSheet, View, type TextStyle } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

const FONT = 'Jua_400Regular';
const labelLock: TextStyle = Platform.OS === 'web' ? { userSelect: 'none' } : {};

type NeonMarkProps = {
  text: string;
  progress: SharedValue<number>;
  size: number;
  rotate: string;
  lit: string;
  glow: string;
};

export function NeonMark({ text, progress, size, rotate, lit, glow }: NeonMarkProps) {
  'use no memo';
  const off = useAnimatedStyle(() => ({ opacity: 1 - progress.value }));
  const on = useAnimatedStyle(() => ({ opacity: progress.value }));

  return (
    <View style={{ height: size, justifyContent: 'center', transform: [{ rotate }] }}>
      <Animated.Text
        selectable={false}
        style={[styles.base, labelLock, { fontSize: size, lineHeight: size, color: '#2D1A1E' }, off]}>
        {text}
      </Animated.Text>
      <Animated.Text
        selectable={false}
        style={[
          styles.base,
          labelLock,
          styles.lit,
          {
            fontSize: size,
            lineHeight: size,
            color: lit,
            textShadowColor: glow,
          },
          on,
        ]}>
        {text}
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    fontFamily: FONT,
    textAlign: 'center',
    includeFontPadding: false,
    textShadowColor: 'rgba(255,255,255,0.22)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 2,
  },
  lit: {
    position: 'absolute',
    left: 0,
    right: 0,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 28,
  },
});
