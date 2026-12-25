# GALAXY ENGINE

**Create your own universe.**

GALAXY ENGINE is an offline-first Android 3D procedural galaxy generator. It is designed as a creative space-science playground: generate deterministic galaxy structures, tune their parameters, explore them in 3D, and save the configurations you create.

> Early engineering foundation. The project is under active development; rendering quality, Android compatibility, and performance still need device validation.

## Product principles

- Procedural, not a gallery of pre-rendered images.
- Deterministic generation: the same seed and configuration produce the same galaxy data.
- Offline-first: the generation core has no network dependency.
- Modular engineering: domain generation is independent from rendering and UI.
- Performance-aware: start with modest particle counts and profile on real devices.

## Planned MVP

- [x] TypeScript domain model and seeded random generator
- [x] Procedural particle generator with four morphology modes
- [x] Initial 3D particle scene
- [ ] Interactive camera orbit and zoom
- [ ] Core glow, dust lanes, and cinematic starfield improvements
- [ ] Parameter studio and seed controls
- [ ] Local gallery and PNG export
- [ ] Android performance profiling and APK release

## Stack

- Expo SDK 58 / React Native
- TypeScript
- Three.js + React Three Fiber
- Expo GL for native GL integration
- Expo SQLite (planned for saved configurations)

## Getting started

Use Node.js 22.13 or newer.

```bash
npm install
npx expo install --fix
npx expo start
```

For Android 3D rendering, use a development build rather than assuming Expo Go contains every native module needed by the rendering stack.

```bash
npx expo install expo-dev-client
npx eas-cli build:configure
npx eas-cli build --profile development --platform android
```

Run static checks and unit tests:

```bash
npm run typecheck
npm test
npx expo-doctor
```


## Build an installable Android APK

The repository includes a manual GitHub Actions workflow at **Actions → Android APK → Run workflow**. It creates an EAS project link if needed, runs the EAS preview profile (APK), downloads the result, and publishes it as a GitHub Actions artifact.

One-time setup:

1. Create an Expo access token at [expo.dev/settings/access-tokens](https://expo.dev/settings/access-tokens).
2. In this repository, open **Settings → Secrets and variables → Actions → New repository secret**.
3. Add a secret named `EXPO_TOKEN` and paste the token value. Never commit the token or paste it into source code.
4. Open **Actions → Android APK → Run workflow** and start the workflow on `main`.
5. When the workflow finishes, open its run page and download the `galaxy-engine-android-apk` artifact.

The workflow may commit the generated non-secret EAS `projectId` into `app.json` so later builds reuse the same EAS project. APK installation and runtime rendering still need to be checked on a physical Android device.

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
