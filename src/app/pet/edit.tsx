import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button, Card, PetAvatar, Segmented, SectionTitle } from '@/components/ui';
import { usePetGuard } from '@/context/PetGuardContext';
import type { Pet } from '@/data/types';
import { font, radius, space, useTheme } from '@/theme';

const COLORS = ['#F97316', '#8B5CF6', '#0EA5E9', '#10B981', '#E11D48', '#EAB308'];
const RADII = [50, 80, 150, 250, 400];

export default function EditPetScreen() {
  const { pet, live, updatePet } = usePetGuard();
  const { colors } = useTheme();
  const router = useRouter();
  const [draft, setDraft] = useState<Pet>(pet);
  const [age, setAge] = useState(String(pet.ageYears));
  const [weight, setWeight] = useState(String(pet.weightKg));
  const [goal, setGoal] = useState(String(pet.dailyStepGoal));
  const [error, setError] = useState<string | null>(null);

  const set = <K extends keyof Pet>(k: K, v: Pet[K]) => setDraft((d) => ({ ...d, [k]: v }));

  const save = () => {
    const ageN = Number(age);
    const weightN = Number(weight);
    const goalN = Number(goal);
    if (!draft.name.trim()) return setError('Please enter a name.');
    if (!Number.isFinite(ageN) || ageN < 0 || ageN > 30) return setError('Age should be between 0 and 30 years.');
    if (!Number.isFinite(weightN) || weightN <= 0 || weightN > 100) return setError('Weight should be between 0 and 100 kg.');
    if (!Number.isInteger(goalN) || goalN < 500 || goalN > 50000) return setError('Step goal should be a whole number between 500 and 50,000.');
    updatePet({ ...draft, name: draft.name.trim(), breed: draft.breed.trim(), ageYears: ageN, weightKg: weightN, dailyStepGoal: goalN });
    router.back();
  };

  const inputStyle = [styles.input, { backgroundColor: colors.cardAlt, color: colors.text, borderColor: colors.border }];

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.lg, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
        <View style={{ alignItems: 'center' }}>
          <PetAvatar pet={draft} size={80} />
        </View>

        <Card style={{ gap: space.md }}>
          <Field label="Name">
            <TextInput value={draft.name} onChangeText={(t) => set('name', t)} style={inputStyle} placeholder="Pet name" placeholderTextColor={colors.textMuted} maxLength={24} />
          </Field>
          <Field label="Species">
            <Segmented
              options={[
                { label: 'Dog', value: 'dog' as const },
                { label: 'Cat', value: 'cat' as const },
              ]}
              value={draft.species}
              onChange={(v) => set('species', v)}
            />
          </Field>
          <Field label="Breed">
            <TextInput value={draft.breed} onChangeText={(t) => set('breed', t)} style={inputStyle} placeholder="Breed" placeholderTextColor={colors.textMuted} maxLength={40} />
          </Field>
          <View style={{ flexDirection: 'row', gap: space.md }}>
            <Field label="Age (years)" flex>
              <TextInput value={age} onChangeText={setAge} style={inputStyle} keyboardType="decimal-pad" />
            </Field>
            <Field label="Weight (kg)" flex>
              <TextInput value={weight} onChangeText={setWeight} style={inputStyle} keyboardType="decimal-pad" />
            </Field>
          </View>
          <Field label="Daily step goal">
            <TextInput value={goal} onChangeText={setGoal} style={inputStyle} keyboardType="number-pad" />
          </Field>
          <Field label="Colour">
            <View style={{ flexDirection: 'row', gap: space.md }}>
              {COLORS.map((c) => (
                <Pressable
                  key={c}
                  onPress={() => set('color', c)}
                  accessibilityLabel={`Colour ${c}`}
                  accessibilityState={{ selected: draft.color === c }}
                  style={[styles.swatch, { backgroundColor: c, borderColor: draft.color === c ? colors.text : 'transparent' }]}
                />
              ))}
            </View>
          </Field>
        </Card>

        <SectionTitle>Safe zone</SectionTitle>
        <Card style={{ gap: space.md }}>
          <Text style={{ color: colors.textMuted, fontFamily: font.medium, fontSize: 13 }}>
            You get an alert when {draft.name || 'your pet'} goes further than this from home.
          </Text>
          <Segmented options={RADII.map((r) => ({ label: `${r} m`, value: r }))} value={draft.safeRadius} onChange={(v) => set('safeRadius', v)} />
          <Button
            label="Set home to pet's current location"
            icon="home"
            variant="soft"
            onPress={() => set('home', { ...live.location })}
          />
          <Text style={{ color: colors.textMuted, fontFamily: font.medium, fontSize: 12 }}>
            Home: {draft.home.latitude.toFixed(5)}, {draft.home.longitude.toFixed(5)}
          </Text>
        </Card>

        {error ? <Text style={{ color: colors.danger, fontFamily: font.medium, textAlign: 'center' }}>{error}</Text> : null}
        <Button label="Save changes" icon="checkmark" onPress={save} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({ label, children, flex }: { label: string; children: ReactNode; flex?: boolean }) {
  const { colors } = useTheme();
  return (
    <View style={[{ gap: 6 }, flex && { flex: 1 }]}>
      <Text style={{ color: colors.textMuted, fontSize: 13, fontFamily: font.semibold }}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  input: { borderWidth: 1, borderRadius: radius.sm, paddingHorizontal: 14, paddingVertical: 13, fontSize: 15, fontFamily: font.medium },
  swatch: { width: 34, height: 34, borderRadius: 17, borderWidth: 3 },
});
