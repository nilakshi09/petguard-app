import type { Pet, PetAlert, Settings } from './types';

// Sample pets around Indore. Swap this file for API calls when the
// real PetGuard backend is ready.
export const MOCK_PETS: Pet[] = [
  {
    id: 'pet-bruno',
    name: 'Bruno',
    species: 'dog',
    breed: 'Labrador Retriever',
    ageYears: 3,
    weightKg: 29,
    color: '#F97316',
    deviceId: 'PG-ESP32-0A1F',
    firmware: 'v1.4.2',
    home: { latitude: 22.7196, longitude: 75.8577 },
    safeRadius: 150,
    weekSteps: [8200, 10400, 7600, 12100, 9800, 11300],
    dailyStepGoal: 10000,
  },
  {
    id: 'pet-misty',
    name: 'Misty',
    species: 'cat',
    breed: 'Indian Domestic Shorthair',
    ageYears: 2,
    weightKg: 4.2,
    color: '#8B5CF6',
    deviceId: 'PG-ESP32-0B77',
    firmware: 'v1.4.2',
    home: { latitude: 22.7533, longitude: 75.8937 },
    safeRadius: 80,
    weekSteps: [3100, 2800, 4200, 3600, 2500, 3900],
    dailyStepGoal: 4000,
  },
];

export const DEFAULT_SETTINGS: Settings = {
  notifyGeofence: true,
  notifyBattery: true,
  notifyVitals: true,
  tempUnit: 'C',
  updateIntervalSec: 3,
};

const HOUR = 60 * 60 * 1000;

export function seedAlerts(now = Date.now()): PetAlert[] {
  return [
    {
      id: 'seed-1',
      petId: 'pet-bruno',
      type: 'geofence_enter',
      severity: 'info',
      title: 'Bruno is back home',
      message: 'Bruno re-entered the Home safe zone.',
      createdAt: now - 2 * HOUR,
      read: true,
    },
    {
      id: 'seed-2',
      petId: 'pet-bruno',
      type: 'geofence_exit',
      severity: 'critical',
      title: 'Bruno left the safe zone',
      message: 'Bruno went outside the 150 m Home zone.',
      createdAt: now - 2.4 * HOUR,
      read: true,
    },
    {
      id: 'seed-3',
      petId: 'pet-misty',
      type: 'high_temperature',
      severity: 'warning',
      title: 'Misty is running warm',
      message: 'Body temperature reached 39.8 °C. Keep her in a cool place.',
      createdAt: now - 20 * HOUR,
      read: true,
    },
  ];
}

/** Normal resting ranges used by the simulator and alert rules. */
export const VITALS = {
  dog: { hrMin: 70, hrMax: 120, hrAlert: 150, tempMin: 38.0, tempMax: 39.2, tempAlert: 39.6 },
  cat: { hrMin: 140, hrMax: 200, hrAlert: 225, tempMin: 38.1, tempMax: 39.2, tempAlert: 39.7 },
} as const;
