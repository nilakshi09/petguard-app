import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Linking, Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import PetMap from '@/components/PetMap';
import { Button, Card, IconButton, PetAvatar, PetSwitcher, Pill, type IconName } from '@/components/ui';
import { usePetGuard } from '@/context/PetGuardContext';
import { bearing, compass, distanceM, formatDistance } from '@/lib/geo';
import { font, space, TAB_BAR_SPACE, useTheme } from '@/theme';

export default function MapScreen() {
  const { pets, pet, live, select, lostMode } = usePetGuard();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [follow, setFollow] = useState(true);

  const fromHome = distanceM(pet.home, live.location);
  const dir = compass(bearing(pet.home, live.location));
  const { latitude, longitude } = live.location;
  const lost = !!lostMode[pet.id];

  const openDirections = () => {
    const ll = `${latitude},${longitude}`;
    const url =
      Platform.OS === 'ios'
        ? `http://maps.apple.com/?daddr=${ll}`
        : `https://www.google.com/maps/dir/?api=1&destination=${ll}&travelmode=walking`;
    Linking.openURL(url).catch(() => {});
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      {/* Full-bleed map */}
      <View style={StyleSheet.absoluteFill}>
        <PetMap pet={pet} live={live} follow={follow} flat />
      </View>

      {/* Floating header */}
      <View style={[styles.top, { paddingTop: insets.top + space.sm }]} pointerEvents="box-none">
        <View style={styles.topRow} pointerEvents="box-none">
          <View style={[styles.titleChip, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.liveDot, { backgroundColor: lost ? colors.danger : colors.success }]} />
            <Text style={{ color: colors.text, fontFamily: font.bold, fontSize: 14 }}>{lost ? 'Lost mode · 1 s updates' : 'Live tracking'}</Text>
          </View>
          <IconButton
            icon={follow ? 'locate' : 'locate-outline'}
            label={follow ? 'Stop following pet' : 'Follow pet'}
            onPress={() => setFollow((f) => !f)}
            color={follow ? '#fff' : colors.text}
            bg={follow ? colors.primarySolid : colors.card}
          />
        </View>
        <PetSwitcher pets={pets} selectedId={pet.id} onSelect={select} />
      </View>

      {/* Bottom sheet */}
      <View style={[styles.sheetWrap, { bottom: TAB_BAR_SPACE - 30 + insets.bottom }]} pointerEvents="box-none">
        <Card style={styles.sheet}>
          <View style={styles.row}>
            <PetAvatar pet={pet} size={46} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.name, { color: colors.text }]}>{pet.name}</Text>
              <Text style={{ color: colors.textMuted, fontFamily: font.medium, fontSize: 12 }} selectable>
                {latitude.toFixed(5)}, {longitude.toFixed(5)}
              </Text>
            </View>
            {live.insideZone ? (
              <Pill label="In zone" icon="shield-checkmark" color={colors.success} bg={colors.successSoft} />
            ) : (
              <Pill label="Outside" icon="warning" color={colors.danger} bg={colors.dangerSoft} />
            )}
          </View>
          <View style={[styles.metrics, { backgroundColor: colors.cardAlt }]}>
            <Metric icon="home-outline" label="From home" value={formatDistance(fromHome)} />
            <Metric icon="compass-outline" label="Direction" value={fromHome < 5 ? '—' : dir} />
            <Metric icon="radio-button-on-outline" label="Safe zone" value={`${pet.safeRadius} m`} />
          </View>
          <Button label="Get walking directions" icon="walk" onPress={openDirections} />
        </Card>
      </View>
    </View>
  );
}

function Metric({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, alignItems: 'center', gap: 2 }}>
      <Ionicons name={icon} size={16} color={colors.primary} />
      <Text style={{ color: colors.text, fontSize: 16, fontFamily: font.extrabold }}>{value}</Text>
      <Text style={{ color: colors.textMuted, fontSize: 11, fontFamily: font.medium }}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { position: 'absolute', left: 0, right: 0, paddingHorizontal: space.lg, gap: space.md },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  titleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    height: 42,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 3,
  },
  liveDot: { width: 9, height: 9, borderRadius: 5 },
  sheetWrap: { position: 'absolute', left: space.lg, right: space.lg },
  sheet: { gap: space.md, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 20, shadowOffset: { width: 0, height: 8 }, elevation: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  name: { fontSize: 19, fontFamily: font.extrabold },
  metrics: { flexDirection: 'row', borderRadius: 16, paddingVertical: 12 },
});
