import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Alert, Platform, StyleSheet, Text, View } from 'react-native';

import { Card, Divider, PetAvatar, PetSwitcher, Screen, Segmented, SectionTitle, SettingRow } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { usePetGuard } from '@/context/PetGuardContext';
import { font, gradients, radius, space, useTheme } from '@/theme';

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('');

export default function SettingsScreen() {
  const { pets, pet, live, select, settings, updateSettings, charge } = usePetGuard();
  const { user, signOut } = useAuth();
  const { colors } = useTheme();
  const router = useRouter();

  const confirmLogout = () => {
    if (Platform.OS === 'web') {
      signOut();
      return;
    }
    Alert.alert('Log out?', 'You can log back in any time.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: () => signOut() },
    ]);
  };

  const memberSince = user ? new Date(user.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }) : '';

  return (
    <Screen title="Profile" subtitle="Account, pets and preferences">
      {/* Account card */}
      <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.profile}>
        <View style={styles.blob} />
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user ? initials(user.name) : '?'}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.profileName} numberOfLines={1}>
            {user?.name}
          </Text>
          <Text style={styles.profileEmail} numberOfLines={1}>
            {user?.email}
          </Text>
          <Text style={styles.profileMeta}>
            {pets.length} pets · member since {memberSince}
          </Text>
        </View>
      </LinearGradient>

      <SectionTitle>My pets</SectionTitle>
      <PetSwitcher pets={pets} selectedId={pet.id} onSelect={select} />
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, marginBottom: space.sm }}>
          <PetAvatar pet={pet} size={52} />
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.text, fontSize: 18, fontFamily: font.extrabold }}>{pet.name}</Text>
            <Text style={{ color: colors.textMuted, fontFamily: font.medium }}>
              {pet.breed} · {pet.species === 'dog' ? 'Dog' : 'Cat'}
            </Text>
          </View>
        </View>
        <Divider />
        <SettingRow icon="create-outline" label="Edit profile & safe zone" hint={`Zone radius ${pet.safeRadius} m`} onPress={() => router.push('/pet/edit')} />
        <Divider />
        <SettingRow icon="hardware-chip-outline" label="Collar" hint={`${pet.deviceId} · firmware ${pet.firmware}`} />
        <Divider />
        <SettingRow
          icon="battery-charging-outline"
          label={`Battery ${Math.round(live.battery)}%`}
          hint="Tap after charging the collar"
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
        <Text style={styles.label(colors.textMuted)}>Temperature unit</Text>
        <Segmented
          options={[
            { label: 'Celsius (°C)', value: 'C' as const },
            { label: 'Fahrenheit (°F)', value: 'F' as const },
          ]}
          value={settings.tempUnit}
          onChange={(v) => updateSettings({ tempUnit: v })}
        />
        <Text style={styles.label(colors.textMuted)}>Tracking update interval</Text>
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
        <Text style={{ color: colors.textMuted, fontFamily: font.regular, fontSize: 12 }}>
          Shorter intervals are more precise but use more collar battery.
        </Text>
      </Card>

      <SectionTitle>Account</SectionTitle>
      <Card>
        <SettingRow icon="log-out-outline" label="Log out" danger onPress={confirmLogout} />
      </Card>

      <Text style={{ color: colors.textMuted, fontFamily: font.medium, fontSize: 12, textAlign: 'center' }}>
        PetGuard v1.1.0 · demo mode with simulated collar data
      </Text>
    </Screen>
  );
}

const styles = {
  ...StyleSheet.create({
    profile: { flexDirection: 'row', alignItems: 'center', gap: space.lg, padding: space.lg + 2, borderRadius: radius.lg, overflow: 'hidden' },
    blob: { position: 'absolute', right: -40, top: -60, width: 170, height: 170, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.1)' },
    avatar: {
      width: 64,
      height: 64,
      borderRadius: 22,
      backgroundColor: 'rgba(255,255,255,0.2)',
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.4)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarText: { color: '#fff', fontFamily: font.extrabold, fontSize: 22 },
    profileName: { color: '#fff', fontFamily: font.extrabold, fontSize: 20, letterSpacing: -0.3 },
    profileEmail: { color: 'rgba(255,255,255,0.85)', fontFamily: font.medium, fontSize: 13, marginTop: 2 },
    profileMeta: { color: 'rgba(255,255,255,0.7)', fontFamily: font.medium, fontSize: 12, marginTop: 6 },
  }),
  label: (color: string) => ({ color, fontSize: 13, fontFamily: font.semibold }),
};
