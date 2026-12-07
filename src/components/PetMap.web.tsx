// Web fallback: react-native-maps has no web support, so draw the safe zone,
// trail and pet position as a vector "radar" view instead.
import { useState } from 'react';
import { Text, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, G, Line, Polyline, Text as SvgText } from 'react-native-svg';

import type { LatLng } from '@/data/types';
import { font, useTheme } from '@/theme';
import type { PetMapProps } from './PetMap';

export default function PetMap({ pet, live, height, flat = false }: PetMapProps) {
  const { colors } = useTheme();
  const [size, setSize] = useState({ w: 320, h: height ?? 320 });
  const onLayout = (e: LayoutChangeEvent) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height });

  const cx = size.w / 2;
  const cy = flat ? size.h * 0.45 : size.h / 2;
  const pxPerM = Math.max(0, Math.min(size.w, size.h) / 2 - 16) / (pet.safeRadius * 2);
  const mPerDegLat = 111_320;
  const mPerDegLon = 111_320 * Math.cos((pet.home.latitude * Math.PI) / 180);
  const project = (p: LatLng) => ({
    x: cx + (p.longitude - pet.home.longitude) * mPerDegLon * pxPerM,
    y: cy - (p.latitude - pet.home.latitude) * mPerDegLat * pxPerM,
  });
  const zone = live.insideZone ? colors.success : colors.danger;
  const pos = project(live.location);
  const trail = live.path.map(project).map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <View onLayout={onLayout} style={[{ borderRadius: flat ? 0 : 20, overflow: 'hidden', backgroundColor: colors.cardAlt }, height ? { height } : { flex: 1 }]}>
      {size.w > 40 && size.h > 40 ? (
      <Svg width={size.w} height={size.h}>
        {[1, 2, 3, 4].map((i) => (
          <Circle key={i} cx={cx} cy={cy} r={pet.safeRadius * pxPerM * (i / 2)} stroke={colors.border} strokeWidth={1} fill="none" />
        ))}
        <Line x1={cx} x2={cx} y1={0} y2={size.h} stroke={colors.border} />
        <Line x1={0} x2={size.w} y1={cy} y2={cy} stroke={colors.border} />
        <Circle cx={cx} cy={cy} r={pet.safeRadius * pxPerM} stroke={zone} strokeWidth={2} fill={zone} fillOpacity={0.12} />
        <SvgText x={cx + 8} y={cy - 8} fill={colors.primary} fontSize={11} fontWeight="700" fontFamily="system-ui, sans-serif">
          Home
        </SvgText>
        <Circle cx={cx} cy={cy} r={5} fill={colors.primary} />
        {live.path.length > 1 ? <Polyline points={trail} stroke={pet.color} strokeWidth={2.5} strokeDasharray="6 4" fill="none" /> : null}
        <G>
          <Circle cx={pos.x} cy={pos.y} r={16} fill={pet.color} fillOpacity={0.25} />
          <Circle cx={pos.x} cy={pos.y} r={9} fill={pet.color} stroke="#fff" strokeWidth={3} />
        </G>
        {flat ? null : (
          <SvgText x={12} y={size.h - 12} fill={colors.textMuted} fontSize={10} fontFamily="system-ui, sans-serif">
          N ↑ · ring = {pet.safeRadius} m
        </SvgText>
        )}
      </Svg>
      ) : null}
      {flat ? null : <Text style={{ position: 'absolute', top: 10, left: 12, color: colors.textMuted, fontSize: 11, fontFamily: font.medium }}>Map preview (web)</Text>}
    </View>
  );
}
