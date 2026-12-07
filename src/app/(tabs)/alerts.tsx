import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, SectionList, StyleSheet, Text, View } from 'react-native';

import { alertVisual } from '@/components/alertVisual';
import { Card, IconButton, PetAvatar, Screen } from '@/components/ui';
import { usePetGuard } from '@/context/PetGuardContext';
import type { PetAlert } from '@/data/types';
import { timeAgo } from '@/lib/format';
import { font, radius, space, TAB_BAR_SPACE, useTheme } from '@/theme';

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
  const sections = useMemo(() => {
    const list = alerts.filter((a) => matches(a, filter));
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const today = list.filter((a) => a.createdAt >= startOfToday.getTime());
    const earlier = list.filter((a) => a.createdAt < startOfToday.getTime());
    return [
      { title: 'Today', data: today },
      { title: 'Earlier', data: earlier },
    ].filter((sec) => sec.data.length);
  }, [alerts, filter]);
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
        <View style={{ flexDirection: 'row', gap: space.sm }}>
          <IconButton icon="checkmark-done" label="Mark all as read" onPress={() => markRead()} color={colors.primary} />
          <IconButton icon="trash-outline" label="Clear all alerts" onPress={() => alerts.length && confirmClear()} color={alerts.length ? colors.danger : colors.border} />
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
              <Text style={{ color: active ? '#fff' : colors.text, fontFamily: font.semibold, fontSize: 13 }}>{f.label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <SectionList
        sections={sections}
        keyExtractor={(a) => a.id}
        stickySectionHeadersEnabled={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: space.lg, paddingBottom: TAB_BAR_SPACE + 20 }}
        ItemSeparatorComponent={() => <View style={{ height: space.md }} />}
        renderSectionHeader={({ section }) => (
          <Text style={[styles.sectionHead, { color: colors.textMuted }]}>{section.title.toUpperCase()}</Text>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={[styles.emptyIcon, { backgroundColor: colors.primarySoft }]}>
              <Ionicons name="notifications-off-outline" size={34} color={colors.primary} />
            </View>
            <Text style={{ color: colors.text, fontFamily: font.bold, fontSize: 17, marginTop: space.md }}>Nothing here</Text>
            <Text style={{ color: colors.textMuted, fontFamily: font.medium, marginTop: 4, textAlign: 'center' }}>
              New alerts about your pets will show up here.
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const vis = alertVisual(item, colors);
          const pet = petById[item.petId];
          return (
            <Pressable onPress={() => markRead(item.id)} accessibilityHint="Marks this alert as read">
              <Card style={[styles.item, !item.read && { borderColor: vis.color + '66', borderWidth: 1.5 }]}>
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
                  <Text style={{ color: colors.textMuted, fontFamily: font.medium, fontSize: 13 }}>{item.message}</Text>
                  <View style={styles.meta}>
                    {pet ? <PetAvatar pet={pet} size={16} /> : null}
                    <Text style={{ color: colors.textMuted, fontFamily: font.medium, fontSize: 12 }}>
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
  sectionHead: { fontFamily: font.bold, fontSize: 12, letterSpacing: 0.8, marginBottom: space.sm, marginTop: space.sm },
  emptyIcon: { width: 76, height: 76, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  filters: { flexDirection: 'row', gap: space.sm, paddingHorizontal: space.lg, paddingTop: space.md },
  chip: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: radius.pill, borderWidth: 1 },
  item: { flexDirection: 'row', gap: space.md, padding: space.md + 2 },
  icon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  title: { fontSize: 15, fontFamily: font.bold, flexShrink: 1 },
  unreadDot: { width: 8, height: 8, borderRadius: 4 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  empty: { alignItems: 'center', paddingTop: 80 },
});
