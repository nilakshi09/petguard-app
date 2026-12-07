/**
 * Simulated PetGuard collar.
 *
 * The real device (GPS + pulse + temperature sensor on an ESP32) would push
 * readings to a backend. Until that is wired up, this module produces
 * realistic readings so every screen can be built and demoed.
 * Distances per tick are exaggerated so geofence events happen during a demo.
 */
import { VITALS } from '@/data/mock';
import type { ActivityLevel, Pet, Telemetry } from '@/data/types';
import { clamp } from './format';
import { bearing, distanceM, move } from './geo';

const PATH_LEN = 60;
const HISTORY_LEN = 40;

type Rand = () => number;

const metresPerTick: Record<ActivityLevel, { dog: number; cat: number }> = {
  resting: { dog: 0, cat: 0 },
  walking: { dog: 7, cat: 4 },
  running: { dog: 18, cat: 10 },
};

// Step counting is slowed down relative to the exaggerated movement so daily
// totals stay believable during a long demo.
const stepsPerMetre = { dog: 0.6, cat: 0.35 };
const strideM = { dog: 0.45, cat: 0.25 };

const transitions: Record<ActivityLevel, [ActivityLevel, number][]> = {
  resting: [['resting', 0.8], ['walking', 0.18], ['running', 0.02]],
  walking: [['walking', 0.75], ['resting', 0.12], ['running', 0.13]],
  running: [['running', 0.6], ['walking', 0.4]],
};

function nextActivity(current: ActivityLevel, rand: Rand): ActivityLevel {
  let r = rand();
  for (const [state, p] of transitions[current]) {
    if ((r -= p) <= 0) return state;
  }
  return current;
}

const noise = (rand: Rand, amp: number) => (rand() * 2 - 1) * amp;

export function initTelemetry(pet: Pet, todayStepsRatio = 0.45, rand: Rand = Math.random): Telemetry {
  const v = VITALS[pet.species];
  const location = move(pet.home, pet.safeRadius * 0.3 * rand(), rand() * 360);
  const hr = Math.round(v.hrMin + (v.hrMax - v.hrMin) * 0.35);
  const temp = (v.tempMin + v.tempMax) / 2;
  const steps = Math.round(pet.dailyStepGoal * todayStepsRatio);
  return {
    location,
    heading: rand() * 360,
    heartRate: hr,
    temperature: temp,
    battery: 78,
    signal: 4,
    steps,
    distanceKm: (steps * strideM[pet.species]) / 1000,
    activity: 'resting',
    insideZone: true,
    updatedAt: Date.now(),
    path: [location],
    hrHistory: Array.from({ length: HISTORY_LEN }, () => hr + noise(rand, 4)),
    tempHistory: Array.from({ length: HISTORY_LEN }, () => temp + noise(rand, 0.1)),
  };
}

export function stepTelemetry(
  pet: Pet,
  prev: Telemetry,
  opts: { lostMode: boolean; now: number },
  rand: Rand = Math.random,
): Telemetry {
  const v = VITALS[pet.species];
  const activity = nextActivity(prev.activity, rand);

  // Movement: random walk that drifts back home once far outside the zone.
  const fromHome = distanceM(pet.home, prev.location);
  let heading = (prev.heading + noise(rand, 40) + 360) % 360;
  if (fromHome > pet.safeRadius * 1.6) {
    heading = (bearing(prev.location, pet.home) + noise(rand, 25) + 360) % 360;
  }
  const dist = metresPerTick[activity][pet.species] * (0.6 + rand() * 0.8);
  const location = dist > 0 ? move(prev.location, dist, heading) : prev.location;
  const insideZone = distanceM(pet.home, location) <= pet.safeRadius;

  // Vitals ease toward a target that depends on activity.
  const hrTarget =
    activity === 'resting'
      ? v.hrMin + (v.hrMax - v.hrMin) * 0.3
      : activity === 'walking'
        ? v.hrMin + (v.hrMax - v.hrMin) * 0.75
        : v.hrMax + (v.hrAlert - v.hrMax) * (0.6 + rand() * 0.7);
  const heartRate = Math.round(clamp(prev.heartRate + (hrTarget - prev.heartRate) * 0.35 + noise(rand, 3), 40, 260));

  const tempTarget = activity === 'running' ? v.tempMax + 1.1 : (v.tempMin + v.tempMax) / 2;
  const temperature = clamp(prev.temperature + (tempTarget - prev.temperature) * 0.06 + noise(rand, 0.03), 36.5, 41.5);

  const drain = opts.lostMode ? 0.12 : 0.04;
  const battery = clamp(prev.battery - drain - rand() * 0.02, 0, 100);
  const signal = clamp(Math.round(prev.signal + noise(rand, 0.6)), 1, 4);

  const steps = prev.steps + Math.round(dist * stepsPerMetre[pet.species]);

  return {
    location,
    heading,
    heartRate,
    temperature,
    battery,
    signal,
    steps,
    distanceKm: prev.distanceKm + ((steps - prev.steps) * strideM[pet.species]) / 1000,
    activity,
    insideZone,
    updatedAt: opts.now,
    path: dist > 0 ? [...prev.path, location].slice(-PATH_LEN) : prev.path,
    hrHistory: [...prev.hrHistory, heartRate].slice(-HISTORY_LEN),
    tempHistory: [...prev.tempHistory, temperature].slice(-HISTORY_LEN),
  };
}
