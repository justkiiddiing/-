import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

type EnergyLinesProps = {
  switchWidth: number;
  switchHeight: number;
};

export function EnergyLines({ switchWidth, switchHeight }: EnergyLinesProps) {
  const [frame, setFrame] = useState({ width: 0, height: 0 });
  const { width, height } = frame;
  const ready = width > 0 && height > 0;

  const cx = width / 2;
  const cy = height / 2;
  const left = cx - switchWidth / 2;
  const right = cx + switchWidth / 2;
  const top = cy - switchHeight / 2;
  const bottom = cy + switchHeight / 2;
  const gap = 14;
  const arm = 36;

  const lines = ready
    ? [
        `M ${left - gap} ${top + 36} L ${left - gap - arm} ${top + 8}`,
        `M ${left - gap} ${bottom - 36} L ${left - gap - arm} ${bottom - 8}`,
        `M ${right + gap} ${top + 36} L ${right + gap + arm} ${top + 8}`,
        `M ${right + gap} ${bottom - 36} L ${right + gap + arm} ${bottom - 8}`,
        `M ${left - gap} ${cy - 16} H ${left - gap - 22}`,
        `M ${left - gap} ${cy + 16} H ${left - gap - 22}`,
        `M ${right + gap} ${cy - 16} H ${right + gap + 22}`,
        `M ${right + gap} ${cy + 16} H ${right + gap + 22}`,
      ].join(' ')
    : '';

  return (
    <View
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      onLayout={(event) => {
        const next = event.nativeEvent.layout;
        setFrame((current) =>
          current.width === next.width && current.height === next.height
            ? current
            : { width: next.width, height: next.height },
        );
      }}>
      {ready ? (
        <Svg width={width} height={height}>
          <Path d={lines} fill="none" stroke="#22C55E" strokeWidth={6} strokeOpacity={0.22} strokeLinecap="round" />
          <Path d={lines} fill="none" stroke="#22C55E" strokeWidth={1.5} strokeLinecap="round" />
        </Svg>
      ) : null}
    </View>
  );
}
