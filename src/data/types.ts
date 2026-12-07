export type LatLng = { latitude: number; longitude: number };

export type Species = 'dog' | 'cat';

export type Pet = {
  id: string;
  name: string;
  species: Species;
  breed: string;
  ageYears: number;
  weightKg: number;
  /** Accent colour used for this pet across the app. */
  color: string;
  deviceId: string;
  firmware: string;
  /** Centre of the safe zone (usually home). */
  home: LatLng;
  /** Safe-zone radius in metres. */
  safeRadius: number;
  /** Mock steps for the previous 6 days, oldest first. */
  weekSteps: number[];
  dailyStepGoal: number;
};

export type ActivityLevel = 'resting' | 'walking' | 'running';

export type Telemetry = {
  location: LatLng;
  heading: number;
  heartRate: number;
  temperature: number;
  battery: number;
  /** Signal strength, 0 to 4 bars. */
  signal: number;
  steps: number;
  distanceKm: number;
  activity: ActivityLevel;
  insideZone: boolean;
  updatedAt: number;
  path: LatLng[];
  hrHistory: number[];
  tempHistory: number[];
};

export type AlertType =
  | 'geofence_exit'
  | 'geofence_enter'
  | 'low_battery'
  | 'high_heart_rate'
  | 'high_temperature'
  | 'command';

export type Severity = 'info' | 'warning' | 'critical';

export type PetAlert = {
  id: string;
  petId: string;
  type: AlertType;
  severity: Severity;
  title: string;
  message: string;
  createdAt: number;
  read: boolean;
};

export type Settings = {
  notifyGeofence: boolean;
  notifyBattery: boolean;
  notifyVitals: boolean;
  tempUnit: 'C' | 'F';
  /** Seconds between simulated tracker updates. */
  updateIntervalSec: number;
};
