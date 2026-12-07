import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { usePetGuard } from '@/context/PetGuardContext';
import { font, useTheme } from '@/theme';
import { alertVisual } from './alertVisual';

/** In-app banner for the newest alert. Auto-hides after 4 s. */
export default function Toast() {
  const { toast, dismissToast, select } = usePetGuard();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [y] = useState(() => new Animated.Value(-160));

  useEffect(() => {
    if (!toast) return;
    Animated.spring(y, { toValue: 0, useNativeDriver: true, friction: 8 }).start();
    const t = setTimeout(() => {
      Animated.timing(y, { toValue: -160, duration: 220, useNativeDriver: true }).start(() => dismissToast());
    }, 4000);
    return () => clearTimeout(t);
  }, [toast, y, dismissToast]);

  if (!toast) return null;
  const v = alertVisual(toast, colors);

  return (
    <Animated.View pointerEvents="box-none" style={[styles.wrap, { top: insets.top + 8, transform: [{ translateY: y }] }]}>
      <Pressable
        accessibilityRole="alert"
        onPress={() => {
          select(toast.petId);
          dismissToast();
          router.push(toast.type.startsWith('geofence') ? '/map' : '/alerts');
        }}
        style={[styles.toast, { backgroundColor: colors.card, borderColor: v.color }]}
      >
        <View style={[styles.icon, { backgroundColor: v.bg }]}>
          <Ionicons name={v.icon} size={20} color={v.color} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
            {toast.title}
          </Text>
          <Text style={{ color: colors.textMuted, fontFamily: font.medium, fontSize: 13 }} numberOfLines={2}>
            {toast.message}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 12, right: 12, zIndex: 100 },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 16,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  icon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 15, fontFamily: font.bold },
});
