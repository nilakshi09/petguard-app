import type { PetAlert } from '@/data/types';
import type { Colors } from '@/theme';
import type { IconName } from './ui';

const icons: Record<PetAlert['type'], IconName> = {
  geofence_exit: 'exit-outline',
  geofence_enter: 'home-outline',
  low_battery: 'battery-dead-outline',
  high_heart_rate: 'heart-outline',
  high_temperature: 'thermometer-outline',
  command: 'radio-outline',
};

export function alertVisual(a: Pick<PetAlert, 'type' | 'severity'>, colors: Colors) {
  const tone =
    a.severity === 'critical'
      ? { color: colors.danger, bg: colors.dangerSoft }
      : a.severity === 'warning'
        ? { color: colors.warning, bg: colors.warningSoft }
        : a.type === 'geofence_enter'
          ? { color: colors.success, bg: colors.successSoft }
          : { color: colors.primary, bg: colors.primarySoft };
  return { icon: icons[a.type], ...tone };
}
