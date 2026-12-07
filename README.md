# PetGuard: Smart Pet Tracker App

PetGuard is the mobile companion app for the PetGuard IoT collar. It shows where your pet is, checks its vital signs, and warns you when something needs attention.

Built with **React Native + Expo (SDK 58)**, **Expo Router** and **TypeScript**. It runs on Android, iOS and the web.

> **Demo mode:** the app runs on a built-in collar simulator, so it works without hardware or a backend. See [Connecting the real collar](#connecting-the-real-collar) for how to replace the simulator with live data.

## Features

| Screen | What it does |
| --- | --- |
| **Welcome** | Branded intro screen with the app's main features, plus Create account and Log in |
| **Log in / Sign up** | Email and password with validation, show/hide password, a password-strength meter, a terms checkbox, error messages, and a one-tap demo account |
| **Home** | Pet status (safe or outside the zone), activity, collar battery, signal, last update, a live mini-map, current heart rate, temperature, steps and distance |
| **Live Map** | Real-time location on a map with the safe-zone circle, movement trail, follow mode, distance and direction from home, and walking directions in Google Maps or Apple Maps |
| **Health** | Daily step-goal ring, heart-rate and temperature charts with normal-range bands, and a weekly activity bar chart |
| **Alerts** | Alert history with filters (unread, location, health, device), mark as read, and clear all |
| **Profile** | Account card, pet profile, collar info, notification toggles, °C/°F, the tracking update interval, and log out |
| **Edit pet** | Name, species, breed, age, weight, step goal, colour, safe-zone radius, and "set home here" |

Also included:

- **Accounts:** the app is locked until you log in, and stays logged in after a restart. Passwords are stored only as salted SHA-256 hashes on the device.
- **Premium design:** Plus Jakarta Sans font, brand gradients, a floating tab bar, glass-style stat chips, and press animations.

- **Multiple pets:** switch between pets on any screen. The sample data has a dog (Bruno) and a cat (Misty).
- **Geofencing:** an alert fires when a pet leaves or comes back inside its safe zone.
- **Health alerts:** high heart rate and high temperature, using thresholds for each species.
- **Low-battery alert** for the collar.
- **Find my pet:** remote buzzer and LED commands.
- **Lost mode:** location updates every second, with a red banner on the Home screen.
- **In-app alert banners** with haptic feedback (Android/iOS).
- **Light and dark mode**, following the system setting.
- **Saved data:** pets, settings and alert history are kept with AsyncStorage.

## Tech stack

- Expo SDK 58, React Native 0.88, React 19, TypeScript (strict)
- Expo Router (file-based navigation, tabs and a modal)
- react-native-maps (native map); an SVG map preview on the web
- react-native-svg (hand-built charts, with no chart library)
- AsyncStorage, expo-crypto (password hashing), expo-haptics, expo-linear-gradient, @expo/vector-icons
- Plus Jakarta Sans via @expo-google-fonts
- State: React Context + `useReducer`

## Demo login

On the Log in screen, tap **Try the demo account**, or sign up with any email.
Demo credentials: `demo@petguard.app` / `petguard123`.

## Getting started

Requirements: Node.js 20+ and the **Expo Go** app on your phone (Play Store or App Store).

```bash
git clone https://github.com/nilakshi09/petguard-app.git
cd petguard-app
npm install
npx expo start
```

Scan the QR code with Expo Go on Android, or with the Camera app on iOS. Press `w` to open the web version.

Other scripts:

```bash
npm run typecheck   # TypeScript check
npm run lint        # ESLint (eslint-config-expo)
```

### Building an APK

```bash
npx eas-cli@latest build -p android --profile preview
```

Android release builds use Google Maps, so they need a Google Maps API key in `app.json` (`android.config.googleMaps.apiKey`). Expo Go does not need one.

## Project structure

```
src/
├── app/                      # Screens (Expo Router)
│   ├── _layout.tsx           # Root stack, fonts, splash, auth guard, alert banner
│   ├── (auth)/
│   │   ├── welcome.tsx       # Intro screen
│   │   ├── login.tsx         # Log in
│   │   └── signup.tsx        # Create account
│   ├── (tabs)/
│   │   ├── _layout.tsx       # Tabs with the floating tab bar
│   │   ├── index.tsx         # Home / dashboard
│   │   ├── map.tsx           # Live map
│   │   ├── health.tsx        # Vitals & activity
│   │   ├── alerts.tsx        # Alert history
│   │   └── settings.tsx      # Profile & settings
│   └── pet/edit.tsx          # Edit pet & safe zone (modal)
├── components/
│   ├── ui.tsx                # Card, Button, TextField, Pill, StatTile, PetSwitcher, ...
│   ├── FloatingTabBar.tsx    # Custom floating tab bar
│   ├── AuthShell.tsx         # Shared layout for log in / sign up
│   ├── charts.tsx            # LineChart, BarChart, Ring (SVG)
│   ├── PetMap.tsx            # Native map (react-native-maps)
│   ├── PetMap.web.tsx        # Web map preview (SVG)
│   ├── Toast.tsx             # In-app alert banner
│   └── alertVisual.ts        # Alert icons & colours
├── context/
│   ├── AuthContext.tsx       # Accounts, sessions, password hashing
│   └── PetGuardContext.tsx   # App state, alert rules, persistence
├── data/
│   ├── types.ts              # Pet, Telemetry, PetAlert, Settings
│   └── mock.ts               # Sample pets, vital-sign ranges, seed alerts
├── lib/
│   ├── simulator.ts          # Simulated collar readings
│   ├── geo.ts                # Haversine distance, bearing, geofence helpers
│   └── format.ts             # Formatting helpers
└── theme/index.ts            # Light/dark colours, spacing
```

## How it works

1. Every few seconds the collar (here, `lib/simulator.ts`) produces a `Telemetry` reading: GPS location, heart rate, body temperature, battery, signal strength, steps and activity level.
2. `PetGuardContext` applies each reading and runs the alert rules:
   - **Geofence:** the haversine distance from home is compared with the safe-zone radius. A change from inside to outside (or back) creates an alert.
   - **Vitals:** a heart rate or temperature above the species threshold creates an alert, at most once a minute for each type.
   - **Battery:** the first reading below 20% creates an alert.
3. The screens read from the context and update live. Important alerts also show a banner and a vibration.

## Connecting the real collar

The app only receives data through the `tick` action in `src/context/PetGuardContext.tsx`. To use the real hardware (for example ESP32 + GPS + pulse sensor + temperature sensor):

1. Send collar readings to a backend (REST, Firebase/Supabase realtime, or MQTT over WebSockets).
2. Replace the `setInterval` simulator effect with a subscription that turns each message into a `Telemetry` object (see `src/data/types.ts`).
3. Send the Buzz, Light and Lost-mode commands to the backend inside `sendCommand` and `toggleLost`.

The screens and alert rules don't need any changes.

For real accounts, replace the functions in `src/context/AuthContext.tsx` (`signIn`, `signUp`, `signOut`) with Firebase Auth or Supabase Auth calls. The screens only use the `useAuth()` hook.

## Disclaimer

Vital-sign readings help owners notice changes early. They are not a veterinary diagnosis.
