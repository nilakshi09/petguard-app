import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Alert, FlatList, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { alertVisual } from '@/components/alertVisual';
import { Card, PetAvatar, Screen } from '@/components/ui';
import { usePetGuard } from '@/context/PetGuardContext';
import type { PetAlert } from '@/data/types';
import { timeAgo } from '@/lib/format';
import { radius, space, useTheme } from '@/theme';

type Filter = 'all' | 'unread' | 'location' | 'health' | 'device';

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'unread', label: 'Unread' },
  { key: 'location', label: 'Location' },
  { key: 'health', label: 'Health' },
  { key: 'device', label: 'Device' },
];

const matches = (a: PetAlert, f: Filter) => {
  switch (f) {
    case 'all':
      return true;
    case 'unread':
      return !a.read;
    case 'location':
      return a.type.startsWith('geofence');
    case 'health':
      return a.type === 'high_heart_rate' || a.type === 'high_temperature';
    case 'device':
      return a.type === 'low_battery' || a.type === 'command';
  }
};

export default function AlertsScreen() {
  const { alerts, pets, markRead, clearAlerts, unreadCount } = usePetGuard();
  const { colors } = useTheme();
  const [filter, setFilter] = useState<Filter>('all');
  const data = useMemo(() => alerts.filter((a) => matches(a, filter)), [alerts, filter]);
  const petById = useMemo(() => Object.fromEntries(pets.map((p) => [p.id, p])), [pets]);

  const confirmClear = () => {
    if (Platform.OS === 'web') {
      clearAlerts();
      return;
    }
    Alert.alert('Clear all alerts?', 'This removes the whole alert history.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: clearAlerts },
    ]);
  };

  return (
    <Screen
      title="Alerts"
      subtitle={unreadCount ? `${unreadCount} unread` : 'You are all caught up'}
      scroll={false}
      right={
        <View style={{ flexDirection: 'row', gap: space.md }}>
          <Pressable onPress={() => markRead()} accessibilityLabel="Mark all as read" hitSlop={8}>
            <Ionicons name="checkmark-done" size={24} color={colors.primary} />
          </Pressable>
          <Pressable onPress={confirmClear} accessibilityLabel="Clear all alerts" hitSlop={8} disabled={!alerts.length}>
            <Ionicons name="trash-outline" size={22} color={alerts.length ? colors.danger : colors.border} />
          </Pressable>
        </View>
      }
    >
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={styles.filters}>
        {FILTERS.map((f) => {
          const active = f.key === filter;
          return (
            <Pressable
              key={f.key}
              onPress={() => setFilter(f.key)}
              accessibilityState={{ selected: active }}
              style={[styles.chip, { backgroundColor: active ? colors.primarySolid : colors.card, borderColor: active ? colors.primarySolid : colors.border }]}
            >
              <Text style={{ color: active ? '#fff' : colors.text, fontWeight: '600', fontSize: 13 }}>{f.label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <FlatList
        data={data}
        keyExtractor={(a) => a.id}
        contentContainerStyle={{ padding: space.lg, gap: space.md, paddingBottom: space.xl * 2 }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="notifications-off-outline" size={44} color={colors.textMuted} />
            <Text style={{ color: colors.textMuted, marginTop: space.sm }}>No alerts here</Text>
          </View>
        }
        renderItem={({ item }) => {
          const vis = alertVisual(item, colors);
          const pet = petById[item.petId];
          return (
            <Pressable onPress={() => markRead(item.id)} accessibilityHint="Marks this alert as read">
              <Card style={[styles.item, !item.read && { borderColor: vis.color, borderWidth: 1 }]}>
                <View style={[styles.icon, { backgroundColor: vis.bg }]}>
                  <Ionicons name={vis.icon} size={20} color={vis.color} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <View style={styles.titleRow}>
                    <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
                      {item.title}
                    </Text>
                    {!item.read ? <View style={[styles.unreadDot, { backgroundColor: vis.color }]} /> : null}
                  </View>
                  <Text style={{ color: colors.textMuted, fontSize: 13 }}>{item.message}</Text>
                  <View style={styles.meta}>
                    {pet ? <PetAvatar pet={pet} size={16} /> : null}
                    <Text style={{ color: colors.textMuted, fontSize: 12 }}>
                      {pet?.name ?? 'Pet'} · {timeAgo(item.createdAt)}
                    </Text>
                  </View>
                </View>
              </Card>
            </Pressable>
          );
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  filters: { flexDirection: 'row', gap: space.sm, paddingHorizontal: space.lg, paddingTop: space.md },
  chip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: radius.pill, borderWidth: 1 },
  item: { flexDirection: 'row', gap: space.md, padding: space.md },
  icon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  title: { fontSize: 15, fontWeight: '700', flexShrink: 1 },
  unreadDot: { width: 8, height: 8, borderRadius: 4 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  empty: { alignItems: 'center', paddingTop: 80 },
});
