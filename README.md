# Galaxy Engine

**Create your own universe.**

Galaxy Engine is an offline-first Android application for generating and exploring procedural 3D galaxy structures. It combines deterministic generation controls with a real-time 3D scene in a cinematic, dark interface.

> **Project status: Early development / engineering alpha.** An installable Android APK has been built and tested on a physical device. Features, rendering quality, device compatibility, and performance are still evolving.

[Repository](https://github.com/RezaIswandi77/galaxy-engine) · [Latest Android build](https://github.com/RezaIswandi77/galaxy-engine/actions/workflows/android-apk.yml)

---

## Overview

Galaxy Engine is intended as a creative space-visualization tool—not a scientific galaxy simulator. Users can generate galaxy-like structures from procedural parameters, explore variations, and work with repeatable seeds.

### Current capabilities

- Procedural galaxy generation with seeded randomness.
- Four initial galaxy morphology modes.
- Initial real-time 3D particle visualization with touch orbit and pinch-to-zoom camera controls (physical-device gesture validation pending).
- Studio controls for seed, density, and visual palette.
- Offline-first generation core; no network connection is required for generation.
- Automated Android APK builds through GitHub Actions.

### Development roadmap

- [x] TypeScript domain model and seeded random generator
- [x] Procedural particle generator and initial morphology modes
- [x] Initial 3D particle scene
- [x] Studio controls, palettes, density, and seed controls
- [x] One-tap presets for spiral, nebula, elliptical, and irregular galaxy styles
- [x] Android native project generation in CI
- [x] Installable Android APK artifact
- [x] Touch camera orbit, pinch-to-zoom, and camera recenter implementation (device validation pending)
- [x] Offline local project library with save, load, and delete actions
- [ ] Image export
- [ ] Broader physical-device compatibility and performance testing

The roadmap describes current project direction and may change as implementation and testing progress.

---

## Technology

| Layer | Technology |
| --- | --- |
| Application | Expo SDK 58, React Native 0.88 |
| Language | TypeScript |
| 3D rendering | Three.js, React Three Fiber |
| Native graphics | Expo GL |
| Android build | Expo Prebuild, Gradle, GitHub Actions |

## Getting started

### Requirements

- Node.js 22.13 or newer
- npm
- Android development environment for native device builds

### Install dependencies

```bash
npm install
```

### Start the development server

```bash
npx expo start
```

The 3D rendering stack uses native modules. Use a compatible native development build for Android; Expo Go may not include all required native modules.

### Quality checks

```bash
npm run typecheck
npm test
npx expo-doctor
```

---

## Android builds

The **Android Distribution** workflow builds an installable APK from the `main` branch. It runs automatically after a push and can also be started manually from the repository's **Actions** tab.

### Download the latest APK

1. Open [GitHub Actions](https://github.com/RezaIswandi77/galaxy-engine/actions/workflows/android-apk.yml).
2. Select the latest successful **Android Distribution** run.
3. Scroll to **Artifacts**.
4. Download `galaxy-engine-android-apk`.
5. Extract the ZIP archive. The APK is inside.
6. Transfer the APK to an Android device and install it.

Android may ask the user to allow installation from the app used to open the APK. Only install APKs from a source you trust.

**Artifact availability:** GitHub Actions artifacts are temporary. The current workflow retains them for 30 days. Download and store a copy securely if you need to keep a build.

**Distribution note:** This repository is public, so its source code is publicly visible. The APK is provided as a workflow artifact rather than a public GitHub Release. Anyone who can access the public repository may be able to access its workflow artifacts; do not treat this as private or access-controlled distribution.

### Build outputs

| Artifact | Purpose |
| --- | --- |
| `galaxy-engine-android-apk` | Installable Android test build |
| `galaxy-engine-google-play-aab` | Signed Android App Bundle, generated only when upload-signing secrets are configured |

The APK workflow currently uses the Android release build variant with the default debug signing configuration when no upload key is configured. It is suitable for installation and testing, but it is **not a Play Store-ready signed release**.

### Google Play App Bundle (AAB)

To enable the optional signed AAB build, configure these repository secrets:

- `GALAXY_UPLOAD_KEYSTORE_BASE64` — base64-encoded JKS upload keystore
- `GALAXY_UPLOAD_STORE_PASSWORD` — keystore password
- `GALAXY_UPLOAD_KEY_ALIAS` — key alias
- `GALAXY_UPLOAD_KEY_PASSWORD` — key password

Generate a dedicated upload key on a machine with Java's `keytool`:

```bash
keytool -genkeypair -v -storetype JKS \
  -keystore galaxy-upload.jks \
  -keyalg RSA -keysize 2048 \
  -validity 10000 -alias galaxy-upload
```

Encode the keystore as Base64:

```bash
base64 -w 0 galaxy-upload.jks
```

Add the values in **Settings → Secrets and variables → Actions → New repository secret**. Never commit the keystore, passwords, or Base64 contents to the repository. Keep a secure offline backup of the keystore; future uploads must use the same upload key unless Google's upload-key reset process is used.

Once configured, run the workflow manually and download `galaxy-engine-google-play-aab`. The app must also be created and configured in Play Console, with Play App Signing enrollment completed, before submitting the bundle.

For a limited friend group, Google Play's **Internal testing** track is a better managed installation experience than sharing APK files. Add testers by Google Account email and share the opt-in link from Play Console.

---

## Architecture

The codebase separates procedural generation from rendering and application UI.

```text
src/
  app/                 Application screens and composition
  components/          Reusable UI and 3D rendering components
  domain/galaxy/       Galaxy models, generation logic, and tests
  features/studio/     Studio controls and interaction state
  infrastructure/      Persistence and platform adapters
  theme/               Design tokens and visual styling
```

The domain layer owns galaxy data and generation rules. The renderer consumes generated data rather than owning the generation algorithm. This boundary keeps the core independently testable and leaves room for future rendering implementations.

## Performance and scientific scope

The initial performance target is a few thousand particles, not millions. Particle count, frame time, GPU behavior, and memory usage must be profiled on a range of physical Android devices before visual complexity is increased.

Galaxy Engine produces artistic procedural visualizations inspired by galaxy morphology. It does **not** currently perform N-body gravitational simulation, model astrophysical evolution, or claim scientific accuracy for real galaxies.

## Contributing

Issues and focused pull requests are welcome. Before proposing substantial changes, open an issue to discuss the intended behavior or architecture.

When submitting a change, include:
- A concise explanation of the problem and proposed solution.
- Relevant test or type-check results.
- Screenshots or a short recording for visible UI or rendering changes.

## License

This project is licensed under the MIT License. See [LICENSE](./LICENSE).
