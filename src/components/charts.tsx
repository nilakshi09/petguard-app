import { useState } from 'react';
import { Text, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Rect, Stop, Text as SvgText } from 'react-native-svg';

import { font, svgFont, useTheme } from '@/theme';

function useWidth(initial = 300) {
  const [w, setW] = useState(initial);
  const onLayout = (e: LayoutChangeEvent) => setW(Math.max(100, e.nativeEvent.layout.width));
  return { w, onLayout };
}

/** Smooth area line chart with an optional normal-range band. */
export function LineChart({
  data,
  color,
  height = 140,
  band,
  min,
  max,
  gradientId,
}: {
  data: number[];
  color: string;
  height?: number;
  band?: [number, number];
  min?: number;
  max?: number;
  gradientId: string;
}) {
  const { colors } = useTheme();
  const { w, onLayout } = useWidth();
  const pad = 6;
  const rawLo = Math.min(...data, band?.[0] ?? Infinity);
  const rawHi = Math.max(...data, band?.[1] ?? -Infinity);
  const padV = (rawHi - rawLo || 1) * 0.15;
  const lo = min ?? rawLo - padV;
  const hi = max ?? rawHi + padV;
  const span = hi - lo || 1;
  const x = (i: number) => pad + (i / Math.max(1, data.length - 1)) * (w - pad * 2);
  const y = (v: number) => pad + (1 - (v - lo) / span) * (height - pad * 2);

  let d = '';
  data.forEach((v, i) => {
    if (i === 0) d = `M ${x(0)} ${y(v)}`;
    else {
      const cx = (x(i - 1) + x(i)) / 2;
      d += ` C ${cx} ${y(data[i - 1])}, ${cx} ${y(v)}, ${x(i)} ${y(v)}`;
    }
  });
  const area = `${d} L ${x(data.length - 1)} ${height} L ${x(0)} ${height} Z`;
  const last = data[data.length - 1];

  return (
    <View onLayout={onLayout} accessibilityLabel={`Chart, latest value ${last?.toFixed?.(1)}`}>
      <Svg width={w} height={height}>
        <Defs>
          <LinearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={color} stopOpacity={0.28} />
            <Stop offset="1" stopColor={color} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        {band ? (
          <Rect x={0} y={y(band[1])} width={w} height={Math.max(0, y(band[0]) - y(band[1]))} fill={colors.success} opacity={0.08} />
        ) : null}
        {[0.25, 0.5, 0.75].map((f) => (
          <Line key={f} x1={0} x2={w} y1={height * f} y2={height * f} stroke={colors.border} strokeDasharray="4 6" strokeWidth={1} />
        ))}
        {data.length > 1 ? (
          <>
            <Path d={area} fill={`url(#${gradientId})`} />
            <Path d={d} stroke={color} strokeWidth={2.5} fill="none" strokeLinecap="round" />
            <Circle cx={x(data.length - 1)} cy={y(last)} r={5} fill={color} stroke={colors.card} strokeWidth={2} />
          </>
        ) : null}
      </Svg>
    </View>
  );
}

/** Rounded bar chart with labels and an optional goal line. */
export function BarChart({
  data,
  labels,
  color,
  goal,
  height = 150,
  highlightLast = true,
}: {
  data: number[];
  labels: string[];
  color: string;
  goal?: number;
  height?: number;
  highlightLast?: boolean;
}) {
  const { colors } = useTheme();
  const { w, onLayout } = useWidth();
  const labelH = 20;
  const chartH = height - labelH;
  const hi = Math.max(...data, goal ?? 0) * 1.1 || 1;
  const slot = w / data.length;
  const barW = Math.min(28, slot * 0.55);

  return (
    <View onLayout={onLayout}>
      <Svg width={w} height={height}>
        {goal ? (
          <>
            <Line x1={0} x2={w} y1={chartH - (goal / hi) * chartH} y2={chartH - (goal / hi) * chartH} stroke={colors.textMuted} strokeDasharray="5 5" strokeWidth={1} />
            <SvgText x={w - 2} y={chartH - (goal / hi) * chartH - 4} fontSize={10} fontFamily={svgFont} fill={colors.textMuted} textAnchor="end">
              goal
            </SvgText>
          </>
        ) : null}
        {data.map((v, i) => {
          const h = Math.max(4, (v / hi) * chartH);
          const isLast = i === data.length - 1;
          return (
            <Rect
              key={i}
              x={slot * i + (slot - barW) / 2}
              y={chartH - h}
              width={barW}
              height={h}
              rx={barW / 3}
              fill={color}
              opacity={highlightLast && !isLast ? 0.35 : 1}
            />
          );
        })}
        {labels.map((l, i) => (
          <SvgText key={l + i} x={slot * i + slot / 2} y={height - 4} fontSize={11} fontFamily={svgFont} fill={colors.textMuted} textAnchor="middle">
            {l}
          </SvgText>
        ))}
      </Svg>
    </View>
  );
}

/** Circular progress ring with a centred label. */
export function Ring({ progress, size = 96, stroke = 10, color, label, sublabel }: {
  progress: number;
  size?: number;
  stroke?: number;
  color: string;
  label: string;
  sublabel?: string;
}) {
  const { colors } = useTheme();
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const p = Math.min(1, Math.max(0, progress));
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.cardAlt} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={`${c} ${c}`}
          strokeDashoffset={c * (1 - p)}
          strokeLinecap="round"
          rotation={-90}
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      <Text style={{ color: colors.text, fontSize: size * 0.2, fontFamily: font.extrabold }}>{label}</Text>
      {sublabel ? <Text style={{ color: colors.textMuted, fontFamily: font.medium, fontSize: 11 }}>{sublabel}</Text> : null}
    </View>
  );
}
