import { StyleSheet, Text, View } from 'react-native';

import { BarChart, LineChart, Ring } from '@/components/charts';
import { Card, PetSwitcher, Pill, Screen, SectionTitle } from '@/components/ui';
import { usePetGuard } from '@/context/PetGuardContext';
import { VITALS } from '@/data/mock';
import { formatNumber, formatTemp } from '@/lib/format';
import { font, space, useTheme } from '@/theme';

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function HealthScreen() {
  const { pets, pet, live, select, settings } = usePetGuard();
  const { colors } = useTheme();
  const v = VITALS[pet.species];

  const today = new Date().getDay();
  const labels = Array.from({ length: 7 }, (_, i) => DAYS[(today - 6 + i + 7) % 7]);
  labels[6] = 'Today';
  const week = [...pet.weekSteps, live.steps];
  const weekAvg = week.reduce((a, b) => a + b, 0) / week.length;

  const hr = live.hrHistory;
  const hrAvg = Math.round(hr.reduce((a, b) => a + b, 0) / hr.length);
  const temps = settings.tempUnit === 'F' ? live.tempHistory.map((c) => (c * 9) / 5 + 32) : live.tempHistory;
  const band: [number, number] =
    settings.tempUnit === 'F'
      ? [(v.tempMin * 9) / 5 + 32, (v.tempMax * 9) / 5 + 32]
      : [v.tempMin, v.tempMax];

  const hrStatus = live.heartRate > v.hrAlert ? 'high' : live.heartRate > v.hrMax ? 'elevated' : 'normal';
  const tempStatus = live.temperature > v.tempAlert ? 'high' : live.temperature > v.tempMax ? 'elevated' : 'normal';
  const tone = (s: string) =>
    s === 'high'
      ? { color: colors.danger, bg: colors.dangerSoft }
      : s === 'elevated'
        ? { color: colors.warning, bg: colors.warningSoft }
        : { color: colors.success, bg: colors.successSoft };

  return (
    <Screen title="Health" subtitle={`Vitals and activity for ${pet.name}`}>
      <PetSwitcher pets={pets} selectedId={pet.id} onSelect={select} />

      <Card style={styles.goalCard}>
        <Ring
          progress={live.steps / pet.dailyStepGoal}
          color={pet.color}
          size={108}
          label={`${Math.min(999, Math.round((live.steps / pet.dailyStepGoal) * 100))}%`}
          sublabel="of goal"
        />
        <View style={{ flex: 1, gap: 6 }}>
          <Text style={[styles.big, { color: colors.text }]}>{formatNumber(live.steps)} steps</Text>
          <Text style={{ color: colors.textMuted, fontFamily: font.medium }}>
            {live.distanceKm.toFixed(2)} km today · goal {formatNumber(pet.dailyStepGoal)}
          </Text>
          <Pill label={`Now ${live.activity}`} color={colors.primary} bg={colors.primarySoft} />
        </View>
      </Card>

      <SectionTitle>Heart rate</SectionTitle>
      <Card style={{ gap: space.md }}>
        <View style={styles.headRow}>
          <View>
            <Text style={[styles.big, { color: colors.text }]}>
              {live.heartRate} <Text style={styles.unit}>bpm</Text>
            </Text>
            <Text style={{ color: colors.textMuted, fontFamily: font.medium, fontSize: 12 }}>Average {hrAvg} bpm · normal {v.hrMin}–{v.hrMax}</Text>
          </View>
          <Pill label={cap(hrStatus)} {...tone(hrStatus)} />
        </View>
        <LineChart data={hr} color={colors.heart} band={[v.hrMin, v.hrMax]} gradientId={`hr-${pet.id}`} />
      </Card>

      <SectionTitle>Body temperature</SectionTitle>
      <Card style={{ gap: space.md }}>
        <View style={styles.headRow}>
          <View>
            <Text style={[styles.big, { color: colors.text }]}>{formatTemp(live.temperature, settings.tempUnit)}</Text>
            <Text style={{ color: colors.textMuted, fontFamily: font.medium, fontSize: 12 }}>
              Normal {formatTemp(v.tempMin, settings.tempUnit)} – {formatTemp(v.tempMax, settings.tempUnit)}
            </Text>
          </View>
          <Pill label={cap(tempStatus)} {...tone(tempStatus)} />
        </View>
        <LineChart data={temps} color={colors.warning} band={band} gradientId={`temp-${pet.id}`} />
      </Card>

      <SectionTitle>This week</SectionTitle>
      <Card style={{ gap: space.md }}>
        <Text style={{ color: colors.textMuted, fontFamily: font.medium }}>Daily average {formatNumber(weekAvg)} steps</Text>
        <BarChart data={week} labels={labels} color={pet.color} goal={pet.dailyStepGoal} />
      </Card>

      <Text style={[styles.note, { color: colors.textMuted }]}>
        Readings come from the PetGuard collar sensors. They help you notice changes early but are not a veterinary diagnosis.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  goalCard: { flexDirection: 'row', alignItems: 'center', gap: space.lg },
  big: { fontSize: 24, fontFamily: font.extrabold },
  unit: { fontSize: 14, fontFamily: font.semibold },
  headRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  note: { fontSize: 12, textAlign: 'center', paddingHorizontal: space.lg },
});
