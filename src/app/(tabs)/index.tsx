import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import PetMap from '@/components/PetMap';
import { Button, Card, PetAvatar, PetSwitcher, Pill, Screen, SectionTitle, StatTile } from '@/components/ui';
import { usePetGuard } from '@/context/PetGuardContext';
import { VITALS } from '@/data/mock';
import { formatNumber, formatTemp, timeAgo } from '@/lib/format';
import { distanceM, formatDistance } from '@/lib/geo';
import { space, useTheme } from '@/theme';

function useNow(ms = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}

export default function HomeScreen() {
  const { pets, pet, live, select, settings, lostMode, toggleLost, sendCommand } = usePetGuard();
  const { colors } = useTheme();
  const router = useRouter();
  const now = useNow();
  const v = VITALS[pet.species];
  const fromHome = distanceM(pet.home, live.location);
  const lost = !!lostMode[pet.id];
  const batteryColor = live.battery < 20 ? colors.danger : live.battery < 50 ? colors.warning : colors.success;
  const hrHigh = live.heartRate > v.hrAlert;
  const tempHigh = live.temperature > v.tempAlert;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <Screen title="PetGuard" subtitle={`${greeting} 👋`}>
      <PetSwitcher pets={pets} selectedId={pet.id} onSelect={select} />

      {lost ? (
        <Pressable onPress={() => router.push('/map')} style={[styles.lostBanner, { backgroundColor: colors.danger }]}>
          <Ionicons name="alert-circle" size={20} color="#fff" />
          <Text style={styles.lostText}>Lost mode is on. Live updates every second. Tap to track.</Text>
        </Pressable>
      ) : null}

      <Card style={{ gap: space.md }}>
        <View style={styles.heroRow}>
          <PetAvatar pet={pet} size={56} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.petName, { color: colors.text }]}>{pet.name}</Text>
            <Text style={{ color: colors.textMuted }}>
              {pet.breed} · {pet.ageYears} yrs · {pet.weightKg} kg
            </Text>
          </View>
          <Pressable onPress={() => router.push('/pet/edit')} accessibilityLabel={`Edit ${pet.name}`} hitSlop={10}>
            <Ionicons name="create-outline" size={22} color={colors.textMuted} />
          </Pressable>
        </View>

        <View style={styles.pillRow}>
          {live.insideZone ? (
            <Pill label="Safe at home" icon="shield-checkmark" color={colors.success} bg={colors.successSoft} />
          ) : (
            <Pill label={`Outside zone · ${formatDistance(fromHome)} away`} icon="warning" color={colors.danger} bg={colors.dangerSoft} />
          )}
          <Pill label={live.activity[0].toUpperCase() + live.activity.slice(1)} color={colors.primary} bg={colors.primarySoft} />
        </View>

        <View style={[styles.deviceRow, { borderTopColor: colors.border }]}>
          <View style={styles.deviceItem}>
            <Ionicons name={live.battery < 20 ? 'battery-dead' : live.battery < 60 ? 'battery-half' : 'battery-full'} size={18} color={batteryColor} />
            <Text style={[styles.deviceText, { color: colors.text }]}>{Math.round(live.battery)}%</Text>
          </View>
          <View style={styles.deviceItem}>
            <Ionicons name="cellular" size={16} color={live.signal >= 3 ? colors.success : colors.warning} />
            <Text style={[styles.deviceText, { color: colors.text }]}>{live.signal}/4</Text>
          </View>
          <View style={styles.deviceItem}>
            <Ionicons name="time-outline" size={16} color={colors.textMuted} />
            <Text style={[styles.deviceText, { color: colors.textMuted }]}>{timeAgo(live.updatedAt, now)}</Text>
          </View>
        </View>
      </Card>

      <Pressable onPress={() => router.push('/map')} accessibilityLabel="Open live map">
        <PetMap pet={pet} live={live} height={190} />
        <View style={[styles.mapCta, { backgroundColor: colors.card }]}>
          <Text style={{ color: colors.text, fontWeight: '700', fontSize: 13 }}>Open live map</Text>
          <Ionicons name="arrow-forward" size={14} color={colors.text} />
        </View>
      </Pressable>

      <SectionTitle>Right now</SectionTitle>
      <View style={styles.grid}>
        <StatTile
          icon="heart"
          iconColor={hrHigh ? colors.danger : colors.heart}
          label="Heart rate"
          value={`${live.heartRate} bpm`}
          hint={hrHigh ? 'Above normal' : `Normal ${v.hrMin}–${v.hrMax}`}
        />
        <StatTile
          icon="thermometer"
          iconColor={tempHigh ? colors.danger : colors.warning}
          label="Temperature"
          value={formatTemp(live.temperature, settings.tempUnit)}
          hint={tempHigh ? 'Running warm' : 'Normal'}
        />
      </View>
      <View style={styles.grid}>
        <StatTile icon="footsteps" iconColor={colors.primary} label="Steps today" value={formatNumber(live.steps)} hint={`Goal ${formatNumber(pet.dailyStepGoal)}`} />
        <StatTile icon="map" iconColor={colors.success} label="Distance" value={`${live.distanceKm.toFixed(2)} km`} hint="Today" />
      </View>

      <SectionTitle>{`Find ${pet.name}`}</SectionTitle>
      <View style={styles.grid}>
        <Button label="Buzz" icon="volume-high" variant="soft" style={{ flex: 1 }} onPress={() => sendCommand(pet.id, 'buzz')} />
        <Button label="Light" icon="flashlight" variant="soft" style={{ flex: 1 }} onPress={() => sendCommand(pet.id, 'light')} />
      </View>
      <Button
        label={lost ? 'Turn off lost mode' : 'Mark as lost'}
        icon={lost ? 'checkmark-circle' : 'alert-circle'}
        variant={lost ? 'primary' : 'danger'}
        onPress={() => toggleLost(pet.id)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  petName: { fontSize: 22, fontWeight: '800' },
  pillRow: { flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' },
  deviceRow: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: StyleSheet.hairlineWidth, paddingTop: space.md },
  deviceItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  deviceText: { fontSize: 13, fontWeight: '600' },
  grid: { flexDirection: 'row', gap: space.md },
  mapCta: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  lostBanner: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: space.md, borderRadius: 12 },
  lostText: { color: '#fff', fontWeight: '700', flex: 1 },
});
