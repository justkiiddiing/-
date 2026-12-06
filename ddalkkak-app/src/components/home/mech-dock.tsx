import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { BookOpen, Calendar, FileWarning } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const FONT = 'Jua_400Regular';

export type DockTab = 'review' | 'calendar' | 'wrong';

type MechDockProps = {
  progress: SharedValue<number>;
  onOpen: (tab: DockTab) => void;
};

const TABS = [
  { key: 'review', label: '복습노트', Icon: BookOpen },
  { key: 'calendar', label: '캘린더', Icon: Calendar },
  { key: 'wrong', label: '오답노트', Icon: FileWarning },
] as const;

function StatusLed({ progress }: { progress: SharedValue<number> }) {
  'use no memo';
  const offStyle = useAnimatedStyle(() => ({ opacity: 1 - progress.value }));
  const onStyle = useAnimatedStyle(() => ({ opacity: progress.value }));

  return (
    <View style={styles.ledSlot} pointerEvents="none">
      <Animated.View style={[styles.led, styles.ledOff, offStyle]} />
      <Animated.View style={[styles.led, styles.ledOn, onStyle]} />
    </View>
  );
}

function MechKey({
  label,
  Icon,
  progress,
  onPress,
}: {
  label: string;
  Icon: (typeof TABS)[number]['Icon'];
  progress: SharedValue<number>;
  onPress: () => void;
}) {
  return (
    <View style={styles.slot}>
      <View style={styles.lip} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={onPress}
        style={({ pressed }) => [styles.key, pressed && styles.keyDown]}>
        <LinearGradient colors={['#323238', '#27272A', '#18181B']} style={StyleSheet.absoluteFill} />
        <StatusLed progress={progress} />
        <View style={styles.keyBody}>
          <Icon color="#E4E4E7" size={20} strokeWidth={2.2} />
          <Text style={styles.label}>{label}</Text>
        </View>
      </Pressable>
    </View>
  );
}

export function MechDock({ progress, onOpen }: MechDockProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.row, { bottom: insets.bottom + 14 }]}>
      {TABS.map((tab) => (
        <MechKey
          key={tab.key}
          label={tab.label}
          Icon={tab.Icon}
          progress={progress}
          onPress={() => onOpen(tab.key)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    position: 'absolute',
    left: 14,
    right: 14,
    zIndex: 8,
    flexDirection: 'row',
    gap: 10,
  },
  slot: {
    flex: 1,
    paddingBottom: 4,
  },
  lip: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 8,
    backgroundColor: '#09090B',
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
  },
  key: {
    minHeight: 70,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: '#3F3F46',
    borderTopColor: '#71717A',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    overflow: 'hidden',
    paddingTop: 8,
    paddingBottom: 6,
  },
  keyDown: {
    transform: [{ translateY: 4 }],
  },
  keyBody: {
    zIndex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  label: {
    fontFamily: FONT,
    fontSize: 13,
    color: '#E4E4E7',
    includeFontPadding: false,
  },
  ledSlot: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 8,
    height: 8,
  },
  led: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  ledOff: {
    backgroundColor: '#EF4444',
    shadowColor: '#EF4444',
    shadowOpacity: 0.95,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 0 },
  },
  ledOn: {
    backgroundColor: '#22C55E',
    shadowColor: '#22C55E',
    shadowOpacity: 0.95,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 0 },
  },
});
