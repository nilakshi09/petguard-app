import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import { Platform } from 'react-native';

import { DEFAULT_SETTINGS, MOCK_PETS, seedAlerts, VITALS } from '@/data/mock';
import type { AlertType, Pet, PetAlert, Settings, Severity, Telemetry } from '@/data/types';
import { initTelemetry, stepTelemetry } from '@/lib/simulator';

const STORAGE_KEY = 'petguard/state/v1';
const MAX_ALERTS = 100;
const VITALS_COOLDOWN_MS = 60_000;
const LOW_BATTERY = 20;

type Flags = { lowBatteryNotified: boolean; lastHrAlert: number; lastTempAlert: number };

type State = {
  hydrated: boolean;
  pets: Pet[];
  selectedPetId: string;
  telemetry: Record<string, Telemetry>;
  alerts: PetAlert[];
  settings: Settings;
  lostMode: Record<string, boolean>;
  flags: Record<string, Flags>;
  toast: PetAlert | null;
};

type Persisted = Pick<State, 'pets' | 'selectedPetId' | 'alerts' | 'settings'>;

type Action =
  | { type: 'hydrate'; data: Partial<Persisted> | null }
  | { type: 'tick'; now: number }
  | { type: 'select'; petId: string }
  | { type: 'updatePet'; pet: Pet }
  | { type: 'settings'; patch: Partial<Settings> }
  | { type: 'markRead'; id?: string }
  | { type: 'clearAlerts' }
  | { type: 'toggleLost'; petId: string; now: number }
  | { type: 'command'; petId: string; command: 'buzz' | 'light'; now: number }
  | { type: 'charge'; petId: string }
  | { type: 'dismissToast' };

const freshFlags = (): Flags => ({ lowBatteryNotified: false, lastHrAlert: 0, lastTempAlert: 0 });

function buildTelemetry(pets: Pet[], existing: Record<string, Telemetry> = {}) {
  const out: Record<string, Telemetry> = {};
  pets.forEach((p, i) => (out[p.id] = existing[p.id] ?? initTelemetry(p, 0.35 + i * 0.2)));
  return out;
}

function initialState(): State {
  return {
    hydrated: false,
    pets: MOCK_PETS,
    selectedPetId: MOCK_PETS[0].id,
    telemetry: buildTelemetry(MOCK_PETS),
    alerts: seedAlerts(),
    settings: DEFAULT_SETTINGS,
    lostMode: {},
    flags: Object.fromEntries(MOCK_PETS.map((p) => [p.id, freshFlags()])),
    toast: null,
  };
}

let alertSeq = 0;
function makeAlert(petId: string, type: AlertType, severity: Severity, title: string, message: string, now: number): PetAlert {
  alertSeq += 1;
  return { id: `${now}-${alertSeq}`, petId, type, severity, title, message, createdAt: now, read: false };
}

function pushAlerts(state: State, newAlerts: PetAlert[]): State {
  if (!newAlerts.length) return state;
  const alerts = [...newAlerts.reverse(), ...state.alerts].slice(0, MAX_ALERTS);
  const toast = newAlerts.find((a) => a.severity !== 'info') ?? newAlerts[0];
  return { ...state, alerts, toast };
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'hydrate': {
      if (!action.data) return { ...state, hydrated: true };
      const pets = action.data.pets?.length ? action.data.pets : state.pets;
      return {
        ...state,
        hydrated: true,
        pets,
        selectedPetId: pets.some((p) => p.id === action.data?.selectedPetId) ? action.data.selectedPetId! : pets[0].id,
        alerts: action.data.alerts ?? state.alerts,
        settings: { ...DEFAULT_SETTINGS, ...action.data.settings },
        telemetry: buildTelemetry(pets, state.telemetry),
        flags: Object.fromEntries(pets.map((p) => [p.id, state.flags[p.id] ?? freshFlags()])),
      };
    }

    case 'tick': {
      const { now } = action;
      const { settings } = state;
      const telemetry = { ...state.telemetry };
      const flags = { ...state.flags };
      const created: PetAlert[] = [];

      for (const pet of state.pets) {
        const prev = telemetry[pet.id];
        if (!prev || prev.battery <= 0) continue; // dead collar stops reporting
        const next = stepTelemetry(pet, prev, { lostMode: !!state.lostMode[pet.id], now });
        telemetry[pet.id] = next;
        const f = { ...(flags[pet.id] ?? freshFlags()) };
        const v = VITALS[pet.species];

        if (settings.notifyGeofence && prev.insideZone !== next.insideZone) {
          created.push(
            next.insideZone
              ? makeAlert(pet.id, 'geofence_enter', 'info', `${pet.name} is back home`, `${pet.name} re-entered the Home safe zone.`, now)
              : makeAlert(pet.id, 'geofence_exit', 'critical', `${pet.name} left the safe zone`, `${pet.name} went outside the ${pet.safeRadius} m Home zone. Open the map to track live.`, now),
          );
        }
        if (next.battery < LOW_BATTERY && !f.lowBatteryNotified) {
          f.lowBatteryNotified = true;
          if (settings.notifyBattery)
            created.push(makeAlert(pet.id, 'low_battery', 'warning', `${pet.name}'s collar battery is low`, `Battery at ${Math.round(next.battery)}%. Charge the collar soon to keep tracking.`, now));
        }
        if (settings.notifyVitals && next.heartRate > v.hrAlert && now - f.lastHrAlert > VITALS_COOLDOWN_MS) {
          f.lastHrAlert = now;
          created.push(makeAlert(pet.id, 'high_heart_rate', 'warning', `High heart rate for ${pet.name}`, `${next.heartRate} bpm is above the usual ${v.hrMin}–${v.hrMax} bpm range for a ${pet.species}.`, now));
        }
        if (settings.notifyVitals && next.temperature > v.tempAlert && now - f.lastTempAlert > VITALS_COOLDOWN_MS) {
          f.lastTempAlert = now;
          created.push(makeAlert(pet.id, 'high_temperature', 'warning', `${pet.name} is running warm`, `Body temperature reached ${next.temperature.toFixed(1)} °C. Offer water and shade.`, now));
        }
        flags[pet.id] = f;
      }
      return pushAlerts({ ...state, telemetry, flags }, created);
    }

    case 'select':
      return { ...state, selectedPetId: action.petId };

    case 'updatePet': {
      const pets = state.pets.map((p) => (p.id === action.pet.id ? action.pet : p));
      return { ...state, pets };
    }

    case 'settings':
      return { ...state, settings: { ...state.settings, ...action.patch } };

    case 'markRead':
      return {
        ...state,
        alerts: state.alerts.map((a) => (!action.id || a.id === action.id ? { ...a, read: true } : a)),
      };

    case 'clearAlerts':
      return { ...state, alerts: [], toast: null };

    case 'toggleLost': {
      const pet = state.pets.find((p) => p.id === action.petId);
      const on = !state.lostMode[action.petId];
      const next = { ...state, lostMode: { ...state.lostMode, [action.petId]: on } };
      if (!pet) return next;
      return pushAlerts(next, [
        makeAlert(
          pet.id,
          'command',
          on ? 'critical' : 'info',
          on ? `Lost mode on for ${pet.name}` : `Lost mode off for ${pet.name}`,
          on ? 'The collar now reports location every second. Battery will drain faster.' : 'Tracking is back to the normal interval.',
          action.now,
        ),
      ]);
    }

    case 'command': {
      const pet = state.pets.find((p) => p.id === action.petId);
      if (!pet) return state;
      const label = action.command === 'buzz' ? 'Buzzer' : 'LED light';
      return pushAlerts(state, [
        makeAlert(pet.id, 'command', 'info', `${label} activated`, `${label} is on for 10 seconds on ${pet.name}'s collar (${pet.deviceId}).`, action.now),
      ]);
    }

    case 'charge': {
      const t = state.telemetry[action.petId];
      if (!t) return state;
      return {
        ...state,
        telemetry: { ...state.telemetry, [action.petId]: { ...t, battery: 100 } },
        flags: { ...state.flags, [action.petId]: { ...(state.flags[action.petId] ?? freshFlags()), lowBatteryNotified: false } },
      };
    }

    case 'dismissToast':
      return { ...state, toast: null };
  }
}

type Ctx = State & {
  pet: Pet;
  live: Telemetry;
  unreadCount: number;
  select: (petId: string) => void;
  updatePet: (pet: Pet) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  markRead: (id?: string) => void;
  clearAlerts: () => void;
  toggleLost: (petId: string) => void;
  sendCommand: (petId: string, command: 'buzz' | 'light') => void;
  charge: (petId: string) => void;
  dismissToast: () => void;
};

const PetGuardContext = createContext<Ctx | null>(null);

export function PetGuardProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);

  // Load saved pets, settings and alerts.
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => dispatch({ type: 'hydrate', data: raw ? (JSON.parse(raw) as Persisted) : null }))
      .catch(() => dispatch({ type: 'hydrate', data: null }));
  }, []);

  // Save whenever persisted parts change.
  useEffect(() => {
    if (!state.hydrated) return;
    const data: Persisted = {
      pets: state.pets,
      selectedPetId: state.selectedPetId,
      alerts: state.alerts,
      settings: state.settings,
    };
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data)).catch(() => {});
  }, [state.hydrated, state.pets, state.selectedPetId, state.alerts, state.settings]);

  // Simulated collar stream. Lost mode on any pet switches to 1 s updates.
  const anyLost = Object.values(state.lostMode).some(Boolean);
  const intervalMs = (anyLost ? 1 : state.settings.updateIntervalSec) * 1000;
  useEffect(() => {
    if (!state.hydrated) return;
    const id = setInterval(() => dispatch({ type: 'tick', now: Date.now() }), intervalMs);
    return () => clearInterval(id);
  }, [state.hydrated, intervalMs]);

  // Haptic feedback for important alerts.
  useEffect(() => {
    if (!state.toast || Platform.OS === 'web') return;
    const kind = state.toast.severity === 'critical' ? Haptics.NotificationFeedbackType.Error : Haptics.NotificationFeedbackType.Warning;
    if (state.toast.severity !== 'info') Haptics.notificationAsync(kind).catch(() => {});
  }, [state.toast]);

  const select = useCallback((petId: string) => dispatch({ type: 'select', petId }), []);
  const updatePet = useCallback((pet: Pet) => dispatch({ type: 'updatePet', pet }), []);
  const updateSettings = useCallback((patch: Partial<Settings>) => dispatch({ type: 'settings', patch }), []);
  const markRead = useCallback((id?: string) => dispatch({ type: 'markRead', id }), []);
  const clearAlerts = useCallback(() => dispatch({ type: 'clearAlerts' }), []);
  const toggleLost = useCallback((petId: string) => dispatch({ type: 'toggleLost', petId, now: Date.now() }), []);
  const sendCommand = useCallback(
    (petId: string, command: 'buzz' | 'light') => dispatch({ type: 'command', petId, command, now: Date.now() }),
    [],
  );
  const charge = useCallback((petId: string) => dispatch({ type: 'charge', petId }), []);
  const dismissToast = useCallback(() => dispatch({ type: 'dismissToast' }), []);

  const value = useMemo<Ctx>(() => {
    const pet = state.pets.find((p) => p.id === state.selectedPetId) ?? state.pets[0];
    return {
      ...state,
      pet,
      live: state.telemetry[pet.id],
      unreadCount: state.alerts.filter((a) => !a.read).length,
      select,
      updatePet,
      updateSettings,
      markRead,
      clearAlerts,
      toggleLost,
      sendCommand,
      charge,
      dismissToast,
    };
  }, [state, select, updatePet, updateSettings, markRead, clearAlerts, toggleLost, sendCommand, charge, dismissToast]);

  return <PetGuardContext.Provider value={value}>{children}</PetGuardContext.Provider>;
}

export function usePetGuard() {
  const ctx = useContext(PetGuardContext);
  if (!ctx) throw new Error('usePetGuard must be used inside PetGuardProvider');
  return ctx;
}
