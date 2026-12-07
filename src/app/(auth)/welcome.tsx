import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, type IconName } from '@/components/ui';
import { font, gradients, space } from '@/theme';

const FEATURES: { icon: IconName; title: string; text: string }[] = [
  { icon: 'navigate', title: 'Live GPS tracking', text: 'See where your pet is, right now' },
  { icon: 'pulse', title: 'Health vitals', text: 'Heart rate, temperature and activity' },
  { icon: 'shield-checkmark', title: 'Safe-zone alerts', text: 'Know the moment they wander off' },
];

export default function WelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [pulse] = useState(() => new Animated.Value(0));
  const [enter] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(enter, { toValue: 1, duration: 700, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    const loop = Animated.loop(
      Animated.timing(pulse, { toValue: 1, duration: 2400, easing: Easing.out(Easing.quad), useNativeDriver: true }),
    );
    loop.start();
    return () => loop.stop();
  }, [enter, pulse]);

  const ring = (delay: number) => {
    const p = Animated.modulo(Animated.add(pulse, delay), 1);
    return {
      opacity: p.interpolate({ inputRange: [0, 1], outputRange: [0.45, 0] }),
      transform: [{ scale: p.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1.7] }) }],
    };
  };
  const rise = {
    opacity: enter,
    transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }],
  };

  return (
    <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.fill}>
      <StatusBar style="light" />
      <View style={[styles.blob, { top: -80, right: -60, width: 260, height: 260 }]} />
      <View style={[styles.blob, { bottom: 140, left: -90, width: 220, height: 220 }]} />

      <View style={[styles.content, { paddingTop: insets.top + space.xl, paddingBottom: insets.bottom + space.xl }]}>
        <View style={styles.brandRow}>
          <View style={styles.brandMark}>
            <Ionicons name="paw" size={16} color="#fff" />
          </View>
          <Text style={styles.brandText}>PetGuard</Text>
        </View>

        <View style={styles.hero}>
          <Animated.View style={[styles.ring, ring(0)]} />
          <Animated.View style={[styles.ring, ring(0.5)]} />
          <View style={styles.heroCircle}>
            <MaterialCommunityIcons name="dog-side" size={76} color="#fff" />
          </View>
          <View style={[styles.badge, { top: 18, right: 22 }]}>
            <Ionicons name="location" size={14} color="#4338CA" />
            <Text style={styles.badgeText}>120 m from home</Text>
          </View>
          <View style={[styles.badge, { bottom: 24, left: 14 }]}>
            <Ionicons name="heart" size={14} color="#E11D48" />
            <Text style={styles.badgeText}>92 bpm</Text>
          </View>
        </View>

        <Animated.View style={[{ gap: space.lg }, rise]}>
          <Text style={styles.headline}>Never lose sight of your best friend.</Text>
          <View style={{ gap: space.md }}>
            {FEATURES.map((f) => (
              <View key={f.title} style={styles.feature}>
                <View style={styles.featureIcon}>
                  <Ionicons name={f.icon} size={18} color="#fff" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.featureTitle}>{f.title}</Text>
                  <Text style={styles.featureText}>{f.text}</Text>
                </View>
              </View>
            ))}
          </View>
          <View style={{ gap: space.md, marginTop: space.sm }}>
            <Button label="Create an account" variant="light" onPress={() => router.push('/signup')} />
            <Button label="I already have an account" variant="ghost" onPress={() => router.push('/login')} />
          </View>
        </Animated.View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { flex: 1, paddingHorizontal: space.xl, justifyContent: 'space-between' },
  blob: { position: 'absolute', borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.08)' },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brandMark: { width: 30, height: 30, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  brandText: { color: '#fff', fontFamily: font.extrabold, fontSize: 18, letterSpacing: -0.3 },
  hero: { alignSelf: 'center', width: 260, height: 240, alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', width: 190, height: 190, borderRadius: 95, borderWidth: 2, borderColor: '#fff' },
  heroCircle: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  badgeText: { fontFamily: font.bold, fontSize: 12, color: '#0F172A' },
  headline: { color: '#fff', fontFamily: font.extrabold, fontSize: 32, lineHeight: 38, letterSpacing: -0.8 },
  feature: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  featureIcon: { width: 40, height: 40, borderRadius: 13, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center' },
  featureTitle: { color: '#fff', fontFamily: font.bold, fontSize: 15 },
  featureText: { color: 'rgba(255,255,255,0.75)', fontFamily: font.medium, fontSize: 13 },
});
