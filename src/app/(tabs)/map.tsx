import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import PetMap from '@/components/PetMap';
import { Button, Card, PetSwitcher, Pill, Screen } from '@/components/ui';
import { usePetGuard } from '@/context/PetGuardContext';
import { bearing, compass, distanceM, formatDistance } from '@/lib/geo';
import { space, useTheme } from '@/theme';

export default function MapScreen() {
  const { pets, pet, live, select, lostMode } = usePetGuard();
  const { colors } = useTheme();
  const [follow, setFollow] = useState(true);

  const fromHome = distanceM(pet.home, live.location);
  const dir = compass(bearing(pet.home, live.location));
  const { latitude, longitude } = live.location;

  const openDirections = () => {
    const ll = `${latitude},${longitude}`;
    const url =
      Platform.OS === 'ios'
        ? `http://maps.apple.com/?daddr=${ll}`
        : `https://www.google.com/maps/dir/?api=1&destination=${ll}&travelmode=walking`;
    Linking.openURL(url).catch(() => {});
  };

  return (
    <Screen title="Live Map" subtitle={lostMode[pet.id] ? 'Lost mode · updating every second' : 'Tracking in real time'} scroll={false}>
      <View style={{ paddingHorizontal: space.lg, paddingTop: space.md }}>
        <PetSwitcher pets={pets} selectedId={pet.id} onSelect={select} />
      </View>

      <View style={styles.mapArea}>
        <PetMap pet={pet} live={live} follow={follow} />
        <Pressable
          onPress={() => setFollow((f) => !f)}
          accessibilityLabel={follow ? 'Stop following pet' : 'Follow pet'}
          style={[styles.fab, { backgroundColor: follow ? colors.primarySolid : colors.card }]}
        >
          <Ionicons name="locate" size={22} color={follow ? '#fff' : colors.text} />
        </Pressable>
      </View>

      <Card style={styles.sheet}>
        <View style={styles.row}>
          <Text style={[styles.name, { color: colors.text }]}>{pet.name}</Text>
          {live.insideZone ? (
            <Pill label="Inside safe zone" icon="shield-checkmark" color={colors.success} bg={colors.successSoft} />
          ) : (
            <Pill label="Outside safe zone" icon="warning" color={colors.danger} bg={colors.dangerSoft} />
          )}
        </View>
        <View style={styles.metrics}>
          <Metric label="From home" value={formatDistance(fromHome)} />
          <Metric label="Direction" value={fromHome < 5 ? '—' : dir} />
          <Metric label="Zone" value={`${pet.safeRadius} m`} />
        </View>
        <Text style={{ color: colors.textMuted, fontSize: 12 }} selectable>
          {latitude.toFixed(5)}, {longitude.toFixed(5)}
        </Text>
        <Button label="Get directions" icon="walk" onPress={openDirections} />
      </Card>
    </Screen>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1 }}>
      <Text style={{ color: colors.textMuted, fontSize: 12 }}>{label}</Text>
      <Text style={{ color: colors.text, fontSize: 18, fontWeight: '800' }}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  mapArea: { flex: 1, margin: space.lg, marginBottom: 0 },
  fab: {
    position: 'absolute',
    right: 12,
    top: 12,
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  sheet: { margin: space.lg, gap: space.md },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  name: { fontSize: 20, fontWeight: '800' },
  metrics: { flexDirection: 'row', gap: space.md },
});
