import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useState, type ComponentProps, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
  type PressableProps,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Pet } from '@/data/types';
import { font, gradients, radius, space, TAB_BAR_SPACE, useTheme } from '@/theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];

/** Pressable that gently shrinks while pressed. */
export function PressableScale({
  style,
  children,
  scaleTo = 0.97,
  ...rest
}: Omit<PressableProps, 'style' | 'children'> & { style?: StyleProp<ViewStyle>; scaleTo?: number; children: ReactNode }) {
  const [scale] = useState(() => new Animated.Value(1));
  const to = (v: number) => Animated.spring(scale, { toValue: v, useNativeDriver: true, speed: 40, bounciness: 6 }).start();
  return (
    <Pressable
      {...rest}
      onPressIn={(e) => {
        to(scaleTo);
        rest.onPressIn?.(e);
      }}
      onPressOut={(e) => {
        to(1);
        rest.onPressOut?.(e);
      }}
    >
      <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>
    </Pressable>
  );
}

export function Screen({
  title,
  subtitle,
  right,
  children,
  scroll = true,
  tabScreen = true,
}: {
  title: string;
  subtitle?: string;
  right?: ReactNode;
  children: ReactNode;
  scroll?: boolean;
  tabScreen?: boolean;
}) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const header = (
    <View style={styles.header}>
      <View style={{ flex: 1 }}>
        {subtitle ? <Text style={[styles.subtitle, { color: colors.textMuted }]}>{subtitle}</Text> : null}
        <Text style={[styles.title, { color: colors.text }]} accessibilityRole="header">
          {title}
        </Text>
      </View>
      {right}
    </View>
  );
  if (!scroll) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top + space.md }}>
        <View style={{ paddingHorizontal: space.lg }}>{header}</View>
        {children}
      </View>
    );
  }
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{
        paddingTop: insets.top + space.md,
        paddingHorizontal: space.lg,
        paddingBottom: (tabScreen ? TAB_BAR_SPACE : space.xl) + insets.bottom,
        gap: space.lg,
      }}
      contentInsetAdjustmentBehavior="never"
      showsVerticalScrollIndicator={false}
    >
      {header}
      {children}
    </ScrollView>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { colors, isDark } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }, !isDark && styles.cardShadow, style]}>
      {children}
    </View>
  );
}

export function SectionTitle({ children, action }: { children: string; action?: ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={styles.sectionRow}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>{children}</Text>
      {action}
    </View>
  );
}

export function PetAvatar({ pet, size = 44, ring = false }: { pet: Pick<Pet, 'color' | 'species'>; size?: number; ring?: boolean }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: pet.color,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: ring ? 3 : 0,
        borderColor: 'rgba(255,255,255,0.85)',
      }}
    >
      <MaterialCommunityIcons name={pet.species === 'dog' ? 'dog' : 'cat'} size={size * 0.56} color="#fff" />
    </View>
  );
}

export function Pill({ label, color, bg, icon }: { label: string; color: string; bg: string; icon?: IconName }) {
  return (
    <View style={[styles.pill, { backgroundColor: bg }]}>
      {icon ? <Ionicons name={icon} size={13} color={color} /> : <View style={[styles.dot, { backgroundColor: color }]} />}
      <Text style={[styles.pillText, { color }]}>{label}</Text>
    </View>
  );
}

export function StatTile({ icon, iconColor, label, value, hint }: { icon: IconName; iconColor: string; label: string; value: string; hint?: string }) {
  const { colors } = useTheme();
  return (
    <Card style={styles.tile}>
      <View style={styles.tileTop}>
        <View style={[styles.tileIcon, { backgroundColor: iconColor + '1F' }]}>
          <Ionicons name={icon} size={18} color={iconColor} />
        </View>
        <Text style={[styles.tileLabel, { color: colors.textMuted }]} numberOfLines={1}>
          {label}
        </Text>
      </View>
      <Text style={[styles.tileValue, { color: colors.text }]} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      {hint ? (
        <Text style={[styles.tileHint, { color: colors.textMuted }]} numberOfLines={1}>
          {hint}
        </Text>
      ) : null}
    </Card>
  );
}

export function Button({
  label,
  icon,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  style,
}: {
  label: string;
  icon?: IconName;
  onPress: () => void;
  variant?: 'primary' | 'soft' | 'danger' | 'outline' | 'light' | 'ghost';
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors } = useTheme();
  const fg =
    variant === 'soft'
      ? colors.primary
      : variant === 'outline'
        ? colors.text
        : variant === 'light'
          ? '#4338CA'
          : '#fff';
  const content = loading ? (
    <ActivityIndicator color={fg} />
  ) : (
    <>
      {icon ? <Ionicons name={icon} size={18} color={fg} /> : null}
      <Text style={[styles.buttonText, { color: fg }]}>{label}</Text>
    </>
  );
  const inactive = disabled || loading;
  return (
    <PressableScale
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: inactive, busy: loading }}
      style={[{ opacity: disabled ? 0.55 : 1, borderRadius: radius.sm }, style]}
    >
      {variant === 'primary' || variant === 'danger' ? (
        <LinearGradient
          colors={variant === 'primary' ? gradients.brandSoft : gradients.danger}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.button, variant === 'primary' ? styles.buttonGlow : styles.dangerGlow]}
        >
          {content}
        </LinearGradient>
      ) : (
        <View
          style={[
            styles.button,
            variant === 'soft' && { backgroundColor: colors.primarySoft },
            variant === 'light' && { backgroundColor: '#fff' },
            variant === 'ghost' && { backgroundColor: 'rgba(255,255,255,0.14)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.35)' },
            variant === 'outline' && { borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.card },
          ]}
        >
          {content}
        </View>
      )}
    </PressableScale>
  );
}

export function IconButton({ icon, onPress, label, color, bg }: { icon: IconName; onPress: () => void; label: string; color?: string; bg?: string }) {
  const { colors } = useTheme();
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      style={[styles.iconBtn, { backgroundColor: bg ?? colors.card, borderColor: colors.border }]}
    >
      <Ionicons name={icon} size={20} color={color ?? colors.text} />
    </PressableScale>
  );
}

export function TextField({
  label,
  icon,
  error,
  secure,
  ...input
}: TextInputProps & { label: string; icon?: IconName; error?: string | null; secure?: boolean }) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);
  const borderColor = error ? colors.danger : focused ? colors.primary : colors.border;
  return (
    <View style={{ gap: 6 }}>
      <Text style={[styles.fieldLabel, { color: colors.text }]}>{label}</Text>
      <View style={[styles.field, { borderColor, backgroundColor: colors.card }, (focused || !!error) && { borderWidth: 1.5 }]}>
        {icon ? <Ionicons name={icon} size={18} color={focused ? colors.primary : colors.textMuted} /> : null}
        <TextInput
          {...input}
          secureTextEntry={secure && hidden}
          onFocus={(e) => {
            setFocused(true);
            input.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            input.onBlur?.(e);
          }}
          placeholderTextColor={colors.textMuted}
          style={[styles.fieldInput, { color: colors.text }]}
          accessibilityLabel={label}
        />
        {secure ? (
          <Pressable onPress={() => setHidden((h) => !h)} hitSlop={10} accessibilityLabel={hidden ? 'Show password' : 'Hide password'}>
            <Ionicons name={hidden ? 'eye-outline' : 'eye-off-outline'} size={20} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>
      {error ? <Text style={{ color: colors.danger, fontSize: 12, fontFamily: font.medium }}>{error}</Text> : null}
    </View>
  );
}

export function PetSwitcher({ pets, selectedId, onSelect }: { pets: Pet[]; selectedId: string; onSelect: (id: string) => void }) {
  const { colors } = useTheme();
  return (
    <View style={styles.switcher}>
      {pets.map((p) => {
        const active = p.id === selectedId;
        return (
          <PressableScale
            key={p.id}
            onPress={() => onSelect(p.id)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={[
              styles.switchChip,
              { borderColor: active ? p.color : colors.border, backgroundColor: active ? p.color + '18' : colors.card },
            ]}
          >
            <PetAvatar pet={p} size={28} />
            <Text style={[styles.switchText, { color: active ? colors.text : colors.textMuted }]}>{p.name}</Text>
          </PressableScale>
        );
      })}
    </View>
  );
}

export function SettingRow({
  icon,
  label,
  hint,
  value,
  onValueChange,
  onPress,
  right,
  danger,
}: {
  icon: IconName;
  label: string;
  hint?: string;
  value?: boolean;
  onValueChange?: (v: boolean) => void;
  onPress?: () => void;
  right?: ReactNode;
  danger?: boolean;
}) {
  const { colors } = useTheme();
  const tint = danger ? colors.danger : colors.primary;
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [styles.settingRow, pressed && { opacity: 0.6 }]}
      accessibilityRole={onValueChange ? 'switch' : onPress ? 'button' : undefined}
    >
      <View style={[styles.settingIcon, { backgroundColor: danger ? colors.dangerSoft : colors.primarySoft }]}>
        <Ionicons name={icon} size={18} color={tint} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.settingLabel, { color: danger ? colors.danger : colors.text }]}>{label}</Text>
        {hint ? <Text style={[styles.settingHint, { color: colors.textMuted }]}>{hint}</Text> : null}
      </View>
      {onValueChange ? (
        <Switch value={value} onValueChange={onValueChange} trackColor={{ true: colors.primarySolid, false: colors.border }} thumbColor="#fff" {...({ activeThumbColor: '#fff' } as object)} />
      ) : null}
      {right}
      {onPress && !right && !danger ? <Ionicons name="chevron-forward" size={18} color={colors.textMuted} /> : null}
    </Pressable>
  );
}

export function Divider() {
  const { colors } = useTheme();
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.border, marginVertical: space.xs, marginLeft: 50 }} />;
}

export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
}: {
  options: { label: string; value: T }[];
  value: T;
  onChange: (v: T) => void;
}) {
  const { colors, isDark } = useTheme();
  return (
    <View style={[styles.segment, { backgroundColor: colors.cardAlt }]}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={String(o.value)}
            onPress={() => onChange(o.value)}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            style={[styles.segmentItem, active && { backgroundColor: colors.card }, active && !isDark && styles.segmentShadow]}
          >
            <Text style={{ color: active ? colors.text : colors.textMuted, fontFamily: active ? font.bold : font.medium, fontSize: 13 }}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'flex-end', gap: space.md, marginBottom: space.xs },
  title: { fontSize: 30, fontFamily: font.extrabold, letterSpacing: -0.8 },
  subtitle: { fontSize: 14, fontFamily: font.medium, marginBottom: 2 },
  card: { borderRadius: radius.md, padding: space.lg, borderWidth: StyleSheet.hairlineWidth },
  cardShadow: {
    shadowColor: '#312E81',
    shadowOpacity: 0.07,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: -space.xs, marginTop: space.xs },
  sectionTitle: { fontSize: 18, fontFamily: font.bold, letterSpacing: -0.3 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 11, paddingVertical: 6, borderRadius: radius.pill, alignSelf: 'flex-start' },
  dot: { width: 7, height: 7, borderRadius: 4 },
  pillText: { fontSize: 12, fontFamily: font.bold },
  tile: { flex: 1, padding: space.md + 2, gap: 6, minWidth: 0 },
  tileTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  tileIcon: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  tileLabel: { fontSize: 12, fontFamily: font.semibold, flex: 1 },
  tileValue: { fontSize: 22, fontFamily: font.extrabold, letterSpacing: -0.5, marginTop: 4 },
  tileHint: { fontSize: 11, fontFamily: font.medium },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
    paddingHorizontal: 18,
    borderRadius: radius.sm,
    minHeight: 52,
  },
  buttonGlow: { shadowColor: '#5B4BF5', shadowOpacity: 0.35, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 4 },
  dangerGlow: { shadowColor: '#DC2626', shadowOpacity: 0.3, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 4 },
  buttonText: { fontSize: 15, fontFamily: font.bold },
  iconBtn: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth },
  field: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderRadius: radius.sm, paddingHorizontal: 14, minHeight: 52 },
  fieldInput: { flex: 1, fontSize: 15, fontFamily: font.medium, paddingVertical: 12 },
  fieldLabel: { fontSize: 13, fontFamily: font.semibold },
  switcher: { flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' },
  switchChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
    paddingLeft: 6,
    paddingRight: 16,
    borderRadius: radius.pill,
    borderWidth: 1.5,
  },
  switchText: { fontSize: 14, fontFamily: font.bold },
  settingRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: 10 },
  settingIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  settingLabel: { fontSize: 15, fontFamily: font.semibold },
  settingHint: { fontSize: 12, fontFamily: font.regular, marginTop: 2 },
  segment: { flexDirection: 'row', borderRadius: radius.sm, padding: 4 },
  segmentItem: { flex: 1, alignItems: 'center', paddingVertical: 9, borderRadius: 9 },
  segmentShadow: { shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 4, shadowOffset: { width: 0, height: 1 }, elevation: 1 },
});
