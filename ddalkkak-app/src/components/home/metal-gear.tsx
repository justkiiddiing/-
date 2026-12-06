import { Alert, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

const SIZE = 58;
const TEETH = 10;

function gearPath() {
  const cx = 32;
  const cy = 32;
  const inner = 18;
  const outer = 26;
  let path = '';

  for (let tooth = 0; tooth < TEETH; tooth += 1) {
    const base = (tooth / TEETH) * Math.PI * 2 - Math.PI / 2;
    const bite = (Math.PI / TEETH) * 0.46;
    const points = [
      { angle: base - bite * 1.25, radius: inner },
      { angle: base - bite * 0.42, radius: outer },
      { angle: base + bite * 0.42, radius: outer },
      { angle: base + bite * 1.25, radius: inner },
    ];
    points.forEach((point, index) => {
      const x = cx + Math.cos(point.angle) * point.radius;
      const y = cy + Math.sin(point.angle) * point.radius;
      const command = tooth === 0 && index === 0 ? 'M' : 'L';
      path += `${command} ${x.toFixed(2)} ${y.toFixed(2)} `;
    });
  }

  return `${path}Z`;
}

const GEAR = gearPath();

export function MetalGear() {
  'use no memo';
  const insets = useSafeAreaInsets();
  const rotation = useSharedValue(0);
  const spinStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="설정"
      hitSlop={8}
      onPress={() => {
        rotation.value = withTiming(rotation.value + 45, {
          duration: 260,
          easing: Easing.out(Easing.cubic),
        });
        Alert.alert('설정 준비 중');
      }}
      style={[styles.hit, { top: insets.top + 10 }]}>
      <View style={styles.shadow} />
      <Animated.View style={spinStyle}>
        <Svg width={SIZE} height={SIZE} viewBox="0 0 64 64">
          <Defs>
            <LinearGradient id="gear-metal" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#E4E4E7" />
              <Stop offset="0.46" stopColor="#71717A" />
              <Stop offset="1" stopColor="#27272A" />
            </LinearGradient>
            <LinearGradient id="gear-bore" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#52525B" />
              <Stop offset="1" stopColor="#18181B" />
            </LinearGradient>
          </Defs>
          <Path d={GEAR} fill="url(#gear-metal)" stroke="#09090B" strokeWidth="1" />
          <Circle cx="32" cy="32" r="12" fill="url(#gear-bore)" stroke="#A1A1AA" strokeWidth="1.6" />
          <Circle cx="32" cy="32" r="8.5" fill="none" stroke="#27272A" strokeWidth="1.4" />
          <Rect x="26.5" y="30.4" width="11" height="3.2" rx="1" fill="#09090B" />
          <Circle cx="24" cy="22" r="2.2" fill="rgba(255,255,255,0.45)" />
        </Svg>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hit: {
    position: 'absolute',
    right: 16,
    width: SIZE,
    height: SIZE,
    zIndex: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shadow: {
    position: 'absolute',
    width: 40,
    height: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(0,0,0,0.55)',
    bottom: 4,
    transform: [{ scaleX: 1.2 }],
  },
});
