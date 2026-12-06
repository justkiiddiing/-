import { Jua_400Regular } from '@expo-google-fonts/jua';
import { useFonts } from 'expo-font';
import * as Haptics from 'expo-haptics';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AccountCorner } from '@/components/home/account-corner';
import { ArmorPanel } from '@/components/home/armor-panel';
import { CalendarSheet } from '@/components/home/calendar-sheet';
import { EnergyLines } from '@/components/home/energy-lines';
import { MechDock, type DockTab } from '@/components/home/mech-dock';
import { NeonMark } from '@/components/home/neon-mark';
import { ReviewSheet } from '@/components/home/review-sheet';
import { RockerSwitch } from '@/components/home/rocker-switch';
import { ShortsScanner } from '@/components/home/shorts-scanner';
import { WrongSheet } from '@/components/home/wrong-sheet';
import { startAccount } from '@/lib/account';
import { loadStudyState } from '@/lib/study-store';

const LETS_SIZE = 72;
const GO_SIZE = 124;

function stageSize(windowWidth: number) {
  const switchWidth = Math.round(Math.min(230, Math.max(210, windowWidth * 0.48)));
  const switchHeight = Math.round(Math.min(310, Math.max(280, switchWidth * 1.35)));
  const sideRoom = (windowWidth - switchWidth) / 2;
  const sideFont = Math.round(Math.min(38, Math.max(20, sideRoom / 3.6)));
  return { switchWidth, switchHeight, sideFont };
}

function SideWord({
  text,
  progress,
  size,
}: {
  text: string;
  progress: SharedValue<number>;
  size: number;
}) {
  return (
    <View style={styles.side}>
      <NeonMark text={text} progress={progress} size={size} rotate="0deg" lit="#4ADE80" glow="#22C55E" />
    </View>
  );
}

export default function HomeScreen() {
  'use no memo';
  const [fontsLoaded, fontError] = useFonts({ Jua_400Regular });
  const insets = useSafeAreaInsets();
  const [mounted, setMounted] = useState(false);
  const [isOn, setIsOn] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [dockTab, setDockTab] = useState<DockTab | null>(null);
  const scannerTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const progress = useSharedValue(0);
  const tilt = useSharedValue(0);

  const { width: windowWidth } = useWindowDimensions();
  const { switchWidth, switchHeight, sideFont } = stageSize(windowWidth);
  const dark = useAnimatedStyle(() => ({ opacity: 1 - progress.value }));
  const stackInset = { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 96 };

  useEffect(() => {
    setMounted(true);
    void loadStudyState();
    startAccount();
    return () => {
      if (scannerTimer.current) clearTimeout(scannerTimer.current);
    };
  }, []);

  if ((!fontsLoaded && !fontError) || !mounted) {
    return <View style={styles.root} />;
  }

  const powerDown = () => {
    if (scannerTimer.current) clearTimeout(scannerTimer.current);
    setScannerOpen(false);
    setIsOn(false);
    progress.value = withTiming(0, { duration: 350, easing: Easing.out(Easing.cubic) });
    tilt.value = withSpring(0, { damping: 16, stiffness: 260, mass: 0.6 });
  };

  const toggle = () => {
    const next = !isOn;
    if (scannerTimer.current) clearTimeout(scannerTimer.current);
    setIsOn(next);
    progress.value = withTiming(next ? 1 : 0, {
      duration: 350,
      easing: Easing.out(Easing.cubic),
    });
    tilt.value = withSpring(next ? 1 : 0, { damping: 16, stiffness: 260, mass: 0.6 });
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => undefined);
    if (next) {
      scannerTimer.current = setTimeout(() => setScannerOpen(true), 400);
    } else {
      setScannerOpen(false);
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <ArmorPanel />
      <View pointerEvents="none" style={[styles.stack, stackInset]}>
        <NeonMark text="Let's" progress={progress} size={LETS_SIZE} rotate="-3deg" lit="#ECFDF5" glow="#22C55E" />
        <View style={[styles.midRow, { height: switchHeight }]}>
          <EnergyLines switchWidth={switchWidth} switchHeight={switchHeight} />
          <SideWord text="Short" progress={progress} size={sideFont} />
          <View style={{ width: switchWidth }} />
          <SideWord text="Learn" progress={progress} size={sideFont} />
        </View>
        <NeonMark text="GO!" progress={progress} size={GO_SIZE} rotate="-2deg" lit="#ECFDF5" glow="#22C55E" />
      </View>
      <Animated.View pointerEvents="none" style={[styles.dark, dark]} />
      <View pointerEvents="box-none" style={[styles.stack, styles.switchLayer, stackInset]}>
        <View style={styles.letsGap} />
        <RockerSwitch
          isOn={isOn}
          progress={progress}
          tilt={tilt}
          onToggle={toggle}
          width={switchWidth}
          height={switchHeight}
        />
        <View style={styles.goGap} />
      </View>
      <AccountCorner />
      <MechDock progress={progress} onOpen={setDockTab} />
      <ShortsScanner visible={scannerOpen} onDismiss={() => setScannerOpen(false)} onFinish={powerDown} />
      <CalendarSheet visible={dockTab === 'calendar'} onClose={() => setDockTab(null)} />
      <ReviewSheet visible={dockTab === 'review'} onClose={() => setDockTab(null)} />
      <WrongSheet visible={dockTab === 'wrong'} onClose={() => setDockTab(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000000',
  },
  stack: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
    zIndex: 2,
  },
  midRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
  },
  side: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  letsGap: {
    height: LETS_SIZE,
  },
  goGap: {
    height: GO_SIZE,
  },
  dark: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000000',
    zIndex: 5,
  },
  switchLayer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 6,
  },
});
