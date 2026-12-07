import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';

import { Card, Divider, PetAvatar, PetSwitcher, Screen, Segmented, SectionTitle, SettingRow } from '@/components/ui';
import { usePetGuard } from '@/context/PetGuardContext';
import { space, useTheme } from '@/theme';

export default function SettingsScreen() {
  const { pets, pet, live, select, settings, updateSettings, charge } = usePetGuard();
  const { colors } = useTheme();
  const router = useRouter();

  return (
    <Screen title="Settings" subtitle="Pets, collar and notifications">
      <PetSwitcher pets={pets} selectedId={pet.id} onSelect={select} />

      <Card style={{ gap: space.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
          <PetAvatar pet={pet} size={52} />
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.text, fontSize: 18, fontWeight: '800' }}>{pet.name}</Text>
            <Text style={{ color: colors.textMuted }}>
              {pet.breed} · {pet.species === 'dog' ? 'Dog' : 'Cat'}
            </Text>
          </View>
        </View>
        <Divider />
        <SettingRow icon="create-outline" label="Edit profile & safe zone" hint={`Zone radius ${pet.safeRadius} m`} onPress={() => router.push('/pet/edit')} />
      </Card>

      <SectionTitle>Collar</SectionTitle>
      <Card>
        <SettingRow icon="hardware-chip-outline" label="Device ID" hint={pet.deviceId} />
        <Divider />
        <SettingRow icon="code-slash-outline" label="Firmware" hint={`${pet.firmware} · up to date`} />
        <Divider />
        <SettingRow
          icon="battery-charging-outline"
          label="Battery"
          hint={`${Math.round(live.battery)}% · tap to mark as charged`}
          onPress={() => charge(pet.id)}
        />
      </Card>

      <SectionTitle>Notifications</SectionTitle>
      <Card>
        <SettingRow
          icon="locate-outline"
          label="Safe-zone alerts"
          hint="When a pet leaves or returns home"
          value={settings.notifyGeofence}
          onValueChange={(v) => updateSettings({ notifyGeofence: v })}
        />
        <Divider />
        <SettingRow
          icon="heart-outline"
          label="Health alerts"
          hint="High heart rate or temperature"
          value={settings.notifyVitals}
          onValueChange={(v) => updateSettings({ notifyVitals: v })}
        />
        <Divider />
        <SettingRow
          icon="battery-dead-outline"
          label="Low battery"
          hint="When the collar drops below 20%"
          value={settings.notifyBattery}
          onValueChange={(v) => updateSettings({ notifyBattery: v })}
        />
      </Card>

      <SectionTitle>Preferences</SectionTitle>
      <Card style={{ gap: space.md }}>
        <Text style={{ color: colors.textMuted, fontSize: 13, fontWeight: '600' }}>Temperature unit</Text>
        <Segmented
          options={[
            { label: 'Celsius (°C)', value: 'C' as const },
            { label: 'Fahrenheit (°F)', value: 'F' as const },
          ]}
          value={settings.tempUnit}
          onChange={(v) => updateSettings({ tempUnit: v })}
        />
        <Text style={{ color: colors.textMuted, fontSize: 13, fontWeight: '600' }}>Tracking update interval</Text>
        <Segmented
          options={[
            { label: '2 s', value: 2 },
            { label: '3 s', value: 3 },
            { label: '5 s', value: 5 },
            { label: '10 s', value: 10 },
          ]}
          value={settings.updateIntervalSec}
          onChange={(v) => updateSettings({ updateIntervalSec: v })}
        />
        <Text style={{ color: colors.textMuted, fontSize: 12 }}>Shorter intervals are more precise but use more collar battery.</Text>
      </Card>

      <Text style={{ color: colors.textMuted, fontSize: 12, textAlign: 'center' }}>PetGuard v1.0.0 · demo mode with simulated collar data</Text>
    </Screen>
  );
}
