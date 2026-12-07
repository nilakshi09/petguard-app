import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import MapView, { Circle, Marker, Polyline } from 'react-native-maps';

import type { Pet, Telemetry } from '@/data/types';
import { useTheme } from '@/theme';

export type PetMapProps = { pet: Pet; live: Telemetry; follow?: boolean; height?: number; /** Full-bleed, no rounded corners. */ flat?: boolean };

const deltaFor = (radiusM: number) => (radiusM * 5) / 111_000;

export default function PetMap({ pet, live, follow = true, height, flat = false }: PetMapProps) {
  const { colors, isDark } = useTheme();
  const ref = useRef<MapView>(null);

  useEffect(() => {
    if (!follow) return;
    ref.current?.animateCamera({ center: live.location }, { duration: 600 });
  }, [follow, live.location]);

  // Re-frame when switching pets or editing the zone.
  useEffect(() => {
    const d = deltaFor(pet.safeRadius);
    ref.current?.animateToRegion({ ...pet.home, latitudeDelta: d, longitudeDelta: d }, 500);
  }, [pet.id, pet.home, pet.safeRadius]);

  const zoneColor = live.insideZone ? colors.success : colors.danger;
  const d = deltaFor(pet.safeRadius);

  return (
    <View style={[styles.wrap, flat && { borderRadius: 0 }, height ? { height } : { flex: 1 }]}>
      <MapView
        ref={ref}
        style={StyleSheet.absoluteFill}
        initialRegion={{ ...pet.home, latitudeDelta: d, longitudeDelta: d }}
        userInterfaceStyle={isDark ? 'dark' : 'light'}
        showsCompass={false}
        toolbarEnabled={false}
      >
        <Circle center={pet.home} radius={pet.safeRadius} strokeColor={zoneColor} strokeWidth={2} fillColor={zoneColor + '22'} />
        <Marker coordinate={pet.home} title="Home" anchor={{ x: 0.5, y: 0.5 }}>
          <View style={[styles.home, { backgroundColor: colors.card, borderColor: colors.primary }]}>
            <MaterialCommunityIcons name="home" size={16} color={colors.primary} />
          </View>
        </Marker>
        {live.path.length > 1 ? <Polyline coordinates={live.path} strokeColor={pet.color} strokeWidth={3} lineDashPattern={[6, 4]} /> : null}
        <Marker coordinate={live.location} title={pet.name} description={live.activity} anchor={{ x: 0.5, y: 0.5 }} tracksViewChanges={false}>
          <View style={[styles.pin, { backgroundColor: pet.color }]}>
            <MaterialCommunityIcons name={pet.species === 'dog' ? 'dog' : 'cat'} size={20} color="#fff" />
          </View>
        </Marker>
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { overflow: 'hidden', borderRadius: 20 },
  pin: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  home: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
});
