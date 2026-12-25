# GALAXY ENGINE

**Create your own universe.**

GALAXY ENGINE is an offline-first Android 3D procedural galaxy generator. It is designed as a creative space-science playground: generate deterministic galaxy structures, tune their parameters, explore them in 3D, and save the configurations you create.

> Engineering alpha. The first installable Android APK has been built successfully. Rendering quality, device compatibility, and performance still need validation on physical Android hardware.

## Product principles

- Procedural, not a gallery of pre-rendered images.
- Deterministic generation: the same seed and configuration produce the same galaxy data.
- Offline-first: the generation core has no network dependency.
- Modular engineering: domain generation is independent from rendering and UI.
- Performance-aware: start with modest particle counts and profile on real devices.

## Current implementation

- [x] TypeScript domain model and seeded random generator
- [x] Procedural particle generator with four morphology modes
- [x] Initial 3D particle scene
- [x] Galaxy studio controls, palettes, density and seed controls
- [x] Android native project generation in CI
- [x] Installable Android APK build and artifact upload
- [ ] Interactive camera orbit and zoom
- [ ] Local gallery and PNG export
- [ ] Physical-device performance profiling and runtime validation

## Stack

- Expo SDK 58 / React Native
- TypeScript
- Three.js + React Three Fiber
- Expo GL for native GL integration
- Expo Build Properties for Android SDK configuration

## Getting started

Use Node.js 22.13 or newer.

```bash
npm install
npx expo start
```

For Android 3D rendering, use a native development build rather than assuming Expo Go contains every native module needed by the rendering stack.

Run static checks and unit tests:

```bash
npm run typecheck
npm test
npx expo-doctor
```

## Build an installable Android APK

The GitHub Actions workflow at **Actions → Android APK** builds the APK directly with Expo Prebuild and Gradle on GitHub-hosted runners. It does not require an Expo account, EAS project, or `EXPO_TOKEN`.

The workflow runs automatically when changes are pushed to `main`. It can also be started manually from **Actions → Android APK → Run workflow**.

When the workflow finishes:

1. Open the successful **Android APK** run.
2. Find the **Artifacts** section.
3. Download `galaxy-engine-android-apk`.
4. Extract the ZIP and install `app-release.apk` on an Android device.

This is an installable test APK, not a Play Store release-signed build. Runtime rendering and performance still need validation on physical Android hardware.

## Distribute to testers and Google Play

The Android Distribution workflow builds an installable APK on pushes to `main`. The APK is retained as a GitHub Actions artifact for 30 days. Because this project is intended for a limited group of friends, do not attach the APK to a public GitHub Release; download the artifact and share it privately (for example, using cloud storage restricted to invited accounts).

A signed Google Play App Bundle (`.aab`) is built only after the repository has all four upload-signing GitHub Actions secrets configured:

- `GALAXY_UPLOAD_KEYSTORE_BASE64`: base64-encoded JKS upload keystore
- `GALAXY_UPLOAD_STORE_PASSWORD`: keystore password
- `GALAXY_UPLOAD_KEY_ALIAS`: key alias
- `GALAXY_UPLOAD_KEY_PASSWORD`: key password

Create a dedicated upload key and keep the keystore private. For example, on a machine with Java's `keytool`:

```bash
keytool -genkeypair -v -storetype JKS -keystore galaxy-upload.jks -keyalg RSA -keysize 2048 -validity 10000 -alias galaxy-upload
base64 -w 0 galaxy-upload.jks
```

Add the four values under **GitHub repository → Settings → Secrets and variables → Actions → New repository secret**. Never commit the keystore, passwords, or their base64 contents. Keep a secure offline backup of the keystore; future Play uploads must use the same upload key unless you go through Google's upload-key reset process.

After configuring the secrets, run **Actions → Android Distribution → Run workflow**. Download the `galaxy-engine-google-play-aab` artifact and upload it to **Play Console → Testing → Internal testing → Create new release**. Add your testers' Google Account email addresses, save the track, and share the opt-in link. Internal testing supports up to 100 testers.

For direct APK distribution, download the `galaxy-engine-android-apk` artifact and share it privately with your friends. The artifact expires after 30 days, so retain a secure copy if you need it later.

The APK and AAB are built from the same source. If the signing secrets are absent, the APK build still runs, but no Play-ready AAB is produced. The first Play upload also requires completing the Play Console app setup and Play App Signing enrollment.

## Architecture

```text
src/
  app/                 Screens and app composition
  components/          3D rendering components
  domain/galaxy/       Pure procedural generation logic and tests
  features/studio/     Studio interaction and state
  infrastructure/      Persistence and platform adapters
  theme/               Design tokens
```

The domain layer owns galaxy data and generation rules. The renderer consumes generated data; it must not own the generation algorithm. This separation makes the generator independently testable and allows future rendering implementations.

## Performance strategy

The initial target is a few thousand particles, not millions. Particle count, device GPU capability, frame time, and memory usage must be measured on physical Android devices before increasing visual complexity.

## Scientific scope

The generated structures are artistic procedural visualizations inspired by galaxy morphology. They are not N-body gravitational simulations or scientifically validated models of real galaxies.

## License

MIT. See [LICENSE](./LICENSE).
