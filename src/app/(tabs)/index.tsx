import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import PetMap from '@/components/PetMap';
import { Card, IconButton, PetAvatar, PetSwitcher, PressableScale, Screen, SectionTitle, StatTile, type IconName } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { usePetGuard } from '@/context/PetGuardContext';
import { VITALS } from '@/data/mock';
import { formatNumber, formatTemp, timeAgo } from '@/lib/format';
import { distanceM, formatDistance } from '@/lib/geo';
import { font, gradients, radius, space, useTheme } from '@/theme';

function useNow(ms = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}

function greeting(h: number) {
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

export default function HomeScreen() {
  const { pets, pet, live, select, settings, lostMode, toggleLost, sendCommand, unreadCount } = usePetGuard();
  const { user } = useAuth();
  const { colors } = useTheme();
  const router = useRouter();
  const now = useNow();
  const v = VITALS[pet.species];
  const fromHome = distanceM(pet.home, live.location);
  const lost = !!lostMode[pet.id];
  const hrHigh = live.heartRate > v.hrAlert;
  const tempHigh = live.temperature > v.tempAlert;
  const firstName = user?.name.split(' ')[0] ?? 'there';
  const goalPct = Math.min(100, Math.round((live.steps / pet.dailyStepGoal) * 100));

  return (
    <Screen
      title={`Hi, ${firstName}`}
      subtitle={`${greeting(new Date(now).getHours())} 👋`}
      right={
        <View>
          <IconButton icon="notifications-outline" label="Open alerts" onPress={() => router.push('/alerts')} />
          {unreadCount > 0 ? <View style={[styles.bellDot, { backgroundColor: colors.danger, borderColor: colors.bg }]} /> : null}
        </View>
      }
    >
      <PetSwitcher pets={pets} selectedId={pet.id} onSelect={select} />

      {/* Hero */}
      <LinearGradient colors={lost ? gradients.danger : gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
        <View style={[styles.heroBlob, { top: -50, right: -40 }]} />
        <View style={[styles.heroBlob, { bottom: -70, left: -30, width: 160, height: 160 }]} />

        <View style={styles.heroTop}>
          <PetAvatar pet={pet} size={60} ring />
          <View style={{ flex: 1 }}>
            <Text style={styles.heroName}>{pet.name}</Text>
            <Text style={styles.heroSub} numberOfLines={1}>
              {pet.breed} · {pet.ageYears} yrs · {pet.weightKg} kg
            </Text>
          </View>
          <Pressable onPress={() => router.push('/pet/edit')} accessibilityLabel={`Edit ${pet.name}`} hitSlop={10} style={styles.glassIcon}>
            <Ionicons name="create-outline" size={18} color="#fff" />
          </Pressable>
        </View>

        <View style={styles.statusRow}>
          <View style={styles.statusChip}>
            <View style={[styles.statusDot, { backgroundColor: live.insideZone ? '#4ADE80' : '#FCA5A5' }]} />
            <Text style={styles.statusText}>
              {lost ? 'Lost mode active' : live.insideZone ? 'Safe at home' : `Outside zone · ${formatDistance(fromHome)}`}
            </Text>
          </View>
          <Text style={styles.heroMeta}>{live.activity[0].toUpperCase() + live.activity.slice(1)}</Text>
        </View>

        <View style={styles.glassRow}>
          <Glass icon={live.battery < 20 ? 'battery-dead' : live.battery < 60 ? 'battery-half' : 'battery-full'} label="Battery" value={`${Math.round(live.battery)}%`} />
          <Glass icon="cellular" label="Signal" value={`${live.signal}/4`} />
          <Glass icon="time-outline" label="Updated" value={timeAgo(live.updatedAt, now)} />
        </View>
      </LinearGradient>

      {/* Map preview */}
      <PressableScale onPress={() => router.push('/map')} accessibilityLabel="Open live map" scaleTo={0.985}>
        <PetMap pet={pet} live={live} height={200} />
        <View style={[styles.mapCta, { backgroundColor: colors.card }]}>
          <Ionicons name="navigate" size={14} color={colors.primary} />
          <Text style={{ color: colors.text, fontFamily: font.bold, fontSize: 13 }}>Live map</Text>
        </View>
      </PressableScale>

      <SectionTitle
        action={
          <Pressable onPress={() => router.push('/health')} hitSlop={8}>
            <Text style={{ color: colors.primary, fontFamily: font.semibold, fontSize: 13 }}>See health</Text>
          </Pressable>
        }
      >
        Right now
      </SectionTitle>
      <View style={styles.grid}>
        <StatTile icon="heart" iconColor={hrHigh ? colors.danger : colors.heart} label="Heart rate" value={`${live.heartRate} bpm`} hint={hrHigh ? 'Above normal' : `Normal ${v.hrMin}–${v.hrMax}`} />
        <StatTile icon="thermometer" iconColor={tempHigh ? colors.danger : colors.warning} label="Temperature" value={formatTemp(live.temperature, settings.tempUnit)} hint={tempHigh ? 'Running warm' : 'Normal range'} />
      </View>
      <View style={styles.grid}>
        <StatTile icon="footsteps" iconColor={colors.primary} label="Steps" value={formatNumber(live.steps)} hint={`${goalPct}% of daily goal`} />
        <StatTile icon="map" iconColor={colors.success} label="Distance" value={`${live.distanceKm.toFixed(2)} km`} hint="Today" />
      </View>

      <SectionTitle>{`Find ${pet.name}`}</SectionTitle>
      <Card style={{ flexDirection: 'row', gap: space.md, padding: space.md }}>
        <Action icon="volume-high" label="Buzz" tint={colors.primary} bg={colors.primarySoft} onPress={() => sendCommand(pet.id, 'buzz')} />
        <Action icon="flashlight" label="Light" tint={colors.warning} bg={colors.warningSoft} onPress={() => sendCommand(pet.id, 'light')} />
        <Action
          icon={lost ? 'checkmark-circle' : 'alert-circle'}
          label={lost ? 'Found' : 'Lost mode'}
          tint={lost ? colors.success : colors.danger}
          bg={lost ? colors.successSoft : colors.dangerSoft}
          onPress={() => toggleLost(pet.id)}
        />
      </Card>
    </Screen>
  );
}

function Glass({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  return (
    <View style={styles.glass}>
      <Ionicons name={icon} size={16} color="#fff" />
      <Text style={styles.glassValue} numberOfLines={1}>
        {value}
      </Text>
      <Text style={styles.glassLabel}>{label}</Text>
    </View>
  );
}

function Action({ icon, label, tint, bg, onPress }: { icon: IconName; label: string; tint: string; bg: string; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <PressableScale onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={{ flex: 1 }} scaleTo={0.94}>
      <View style={[styles.action, { backgroundColor: bg }]}>
        <Ionicons name={icon} size={22} color={tint} />
        <Text style={{ color: colors.text, fontFamily: font.bold, fontSize: 13 }}>{label}</Text>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  bellDot: { position: 'absolute', top: 8, right: 9, width: 10, height: 10, borderRadius: 5, borderWidth: 2 },
  hero: { borderRadius: radius.lg, padding: space.lg + 2, gap: space.lg, overflow: 'hidden' },
  heroBlob: { position: 'absolute', width: 180, height: 180, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.09)' },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  heroName: { color: '#fff', fontFamily: font.extrabold, fontSize: 24, letterSpacing: -0.5 },
  heroSub: { color: 'rgba(255,255,255,0.78)', fontFamily: font.medium, fontSize: 13 },
  glassIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
  statusRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  statusChip: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(255,255,255,0.18)', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { color: '#fff', fontFamily: font.bold, fontSize: 13 },
  heroMeta: { color: 'rgba(255,255,255,0.85)', fontFamily: font.semibold, fontSize: 13 },
  glassRow: { flexDirection: 'row', gap: space.sm },
  glass: { flex: 1, backgroundColor: 'rgba(255,255,255,0.14)', borderRadius: 16, padding: 12, gap: 4, borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)' },
  glassValue: { color: '#fff', fontFamily: font.extrabold, fontSize: 16 },
  glassLabel: { color: 'rgba(255,255,255,0.72)', fontFamily: font.medium, fontSize: 11 },
  grid: { flexDirection: 'row', gap: space.md },
  mapCta: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 3,
  },
  action: { alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 16, borderRadius: 16 },
});
