import { LinearGradient } from 'expo-linear-gradient';
import type { BottomTabBarProps } from 'expo-router/tabs';
import { StyleSheet, Text, View } from 'react-native';

import { font, gradients, useTheme } from '@/theme';
import { PressableScale } from './ui';

/** Floating pill-shaped tab bar. The active tab expands to show its label. */
export default function FloatingTabBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const { colors, isDark } = useTheme();
  return (
    <View pointerEvents="box-none" style={[styles.wrap, { bottom: Math.max(insets.bottom, 12) }]}>
      <View
        style={[
          styles.bar,
          { backgroundColor: colors.tabBar, borderColor: colors.border },
          !isDark && styles.shadow,
        ]}
        role="tablist"
      >
        {state.routes.map((route, index) => {
          const focused = index === state.index;
          const { options } = descriptors[route.key];
          const label = typeof options.title === 'string' ? options.title : route.name;
          const badge = options.tabBarBadge;
          const color = focused ? '#fff' : colors.textMuted;
          const icon = options.tabBarIcon?.({ focused, color, size: 22 });

          const onPress = () => {
            const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) navigateToTab(route.key);
          };

          return (
            <PressableScale
              key={route.key}
              onPress={onPress}
              onLongPress={() => emitter.emit({ type: 'tabLongPress', target: route.key })}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={badge ? `${label}, ${badge} unread` : label}
              scaleTo={0.92}
              style={focused ? styles.activeWrap : styles.item}
            >
              {focused ? (
                <LinearGradient colors={gradients.brandSoft} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.active}>
                  {icon}
                  <Text style={styles.activeLabel} numberOfLines={1}>
                    {label}
                  </Text>
                </LinearGradient>
              ) : (
                <View style={styles.iconOnly}>
                  {icon}
                  {badge !== undefined ? (
                    <View style={[styles.badge, { backgroundColor: colors.danger, borderColor: colors.card }]}>
                      <Text style={styles.badgeText}>{badge}</Text>
                    </View>
                  ) : null}
                </View>
              )}
            </PressableScale>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 16, right: 16, alignItems: 'center' },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: 460,
    padding: 7,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
  },
  shadow: { shadowColor: '#312E81', shadowOpacity: 0.16, shadowRadius: 24, shadowOffset: { width: 0, height: 10 }, elevation: 12 },
  item: { flex: 1, alignItems: 'center' },
  activeWrap: { flexGrow: 2.2 },
  active: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 48, borderRadius: 999, paddingHorizontal: 14 },
  activeLabel: { color: '#fff', fontFamily: font.bold, fontSize: 13 },
  iconOnly: { height: 48, width: 48, alignItems: 'center', justifyContent: 'center' },
  badge: {
    position: 'absolute',
    top: 6,
    right: 4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  badgeText: { color: '#fff', fontSize: 9, fontFamily: font.extrabold },
});
