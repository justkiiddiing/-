import { LinearGradient } from 'expo-linear-gradient';
import { Platform, Pressable, StyleSheet, Text, View, type TextStyle } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

const FONT = 'Jua_400Regular';

type RockerSwitchProps = {
  isOn: boolean;
  progress: SharedValue<number>;
  tilt: SharedValue<number>;
  onToggle: () => void;
  width: number;
  height: number;
};

const labelLock: TextStyle = Platform.OS === 'web' ? { userSelect: 'none' } : {};

type GradientColors = readonly [string, string, string];

function CapFace({
  colors,
  raised,
}: {
  colors: GradientColors;
  raised: 'top' | 'bottom';
}) {
  const topRaised = raised === 'top';

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient
        colors={colors}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.topHalf}>
        {topRaised ? <View style={styles.glossTop} /> : <View style={styles.insetTop} />}
        <Text selectable={false} style={[styles.label, labelLock, { opacity: topRaised ? 1 : 0.72 }]}>
          ON
        </Text>
      </View>
      <View style={styles.bottomHalf}>
        {topRaised ? <View style={styles.insetBottom} /> : <View style={styles.glossBottom} />}
        <Text selectable={false} style={[styles.label, labelLock, { opacity: topRaised ? 0.72 : 1 }]}>
          OFF
        </Text>
      </View>
      {topRaised ? <View style={styles.lipDown} /> : <View style={styles.lipUp} />}
    </View>
  );
}

export function RockerSwitch({ isOn, progress, tilt, onToggle, width, height }: RockerSwitchProps) {
  'use no memo';
  const pressed = useSharedValue(1);

  const pressStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pressed.value }],
  }));
  const tiltStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 900 },
      { rotateX: `${interpolate(tilt.value, [0, 1], [-13, 13])}deg` },
    ],
  }));
  const offFaceStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 1], [1, 0], 'clamp'),
  }));
  const onFaceStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 1], [0, 1], 'clamp'),
  }));
  const plateOffStyle = useAnimatedStyle(() => ({
    opacity: interpolate(tilt.value, [0, 1], [1, 0], 'clamp'),
    transform: [{ translateY: 8 }],
  }));
  const plateOnStyle = useAnimatedStyle(() => ({
    opacity: interpolate(tilt.value, [0, 1], [0, 1], 'clamp'),
    transform: [{ translateY: -8 }],
  }));

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel="전원 스위치"
      accessibilityState={{ checked: isOn }}
      onPress={onToggle}
      onPressIn={() => {
        pressed.value = withTiming(0.975, { duration: 70 });
      }}
      onPressOut={() => {
        pressed.value = withSpring(1, { damping: 14, stiffness: 240 });
      }}
      style={[styles.hit, { width, height }]}>
      <Animated.View style={[styles.shell, pressStyle]}>
        <Animated.View pointerEvents="none" style={[styles.plate, styles.plateOff, plateOffStyle]} />
        <Animated.View pointerEvents="none" style={[styles.plate, styles.plateOn, plateOnStyle]} />
        <LinearGradient
          colors={['#5C6370', '#1C1F26', '#09090B']}
          locations={[0, 0.18, 1]}
          style={styles.bezel}>
          <Animated.View style={[styles.faceSlot, tiltStyle]}>
            <View style={styles.faceClip} importantForAccessibility="no-hide-descendants">
              <Animated.View style={[StyleSheet.absoluteFill, offFaceStyle]}>
                <CapFace colors={['#FF2E2E', '#DC2626', '#7F1D1D']} raised="top" />
              </Animated.View>
              <Animated.View style={[StyleSheet.absoluteFill, onFaceStyle]}>
                <CapFace colors={['#064E3B', '#16A34A', '#4ADE80']} raised="bottom" />
              </Animated.View>
              <View style={styles.hinge} />
            </View>
          </Animated.View>
        </LinearGradient>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hit: {},
  shell: {
    flex: 1,
    borderRadius: 28,
    shadowColor: '#000',
    shadowOpacity: 0.75,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 14 },
    elevation: 18,
  },
  bezel: {
    flex: 1,
    borderRadius: 28,
    padding: 9,
    borderTopWidth: 2,
    borderTopColor: '#52525B',
    borderLeftWidth: 1,
    borderLeftColor: '#3F3F46',
    borderRightWidth: 2,
    borderRightColor: '#18181B',
    borderBottomWidth: 7,
    borderBottomColor: '#000',
  },
  plate: {
    position: 'absolute',
    left: 16,
    right: 16,
    top: 16,
    bottom: 16,
    borderRadius: 10,
  },
  plateOff: {
    backgroundColor: '#7F1D1D',
  },
  plateOn: {
    backgroundColor: '#14532D',
  },
  faceSlot: {
    flex: 1,
  },
  faceClip: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#1A0505',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  topHalf: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '50%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 10,
  },
  bottomHalf: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '50%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 10,
  },
  label: {
    fontFamily: FONT,
    fontSize: 58,
    color: '#FFFFFF',
    letterSpacing: 1,
    includeFontPadding: false,
    textShadowColor: 'rgba(255,255,255,0.65)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
    zIndex: 2,
  },
  glossTop: {
    position: 'absolute',
    top: 10,
    left: '12%',
    right: '12%',
    height: 22,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.28)',
  },
  glossBottom: {
    position: 'absolute',
    bottom: 12,
    left: '12%',
    right: '12%',
    height: 22,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.24)',
  },
  insetTop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.28)',
  },
  insetBottom: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.34)',
  },
  lipDown: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '50%',
    marginTop: -7,
    height: 8,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  lipUp: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '50%',
    marginTop: -1,
    height: 8,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  hinge: {
    position: 'absolute',
    top: '50%',
    marginTop: -5,
    left: '6%',
    right: '6%',
    height: 10,
    borderRadius: 2,
    backgroundColor: '#0A0A0C',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.28)',
    borderBottomWidth: 2,
    borderBottomColor: '#000',
    zIndex: 5,
  },
});
