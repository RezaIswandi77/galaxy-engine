# GALAXY ENGINE

<div align="center">
  <h3>Procedural 3D galaxy visuals for Android.</h3>
  <p>Generate a scene, adjust its parameters, and save configurations locally.</p>
  <p>
    <a href="https://github.com/RezaIswandi77/galaxy-engine/actions/workflows/android-apk.yml"><img src="https://github.com/RezaIswandi77/galaxy-engine/actions/workflows/android-apk.yml/badge.svg" alt="Android Distribution" /></a>
    <a href="https://github.com/RezaIswandi77/galaxy-engine/actions/workflows/quality.yml"><img src="https://github.com/RezaIswandi77/galaxy-engine/actions/workflows/quality.yml/badge.svg" alt="Quality Checks" /></a>
    <img src="https://img.shields.io/badge/platform-Android-3DDC84?style=flat-square&logo=android&logoColor=white" alt="Android" />
    <img src="https://img.shields.io/badge/language-TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/license-MIT-blue?style=flat-square" alt="MIT License" />
  </p>
  <p>
    <a href="https://github.com/RezaIswandi77/galaxy-engine/actions/runs/51788779403"><strong>Download the latest Android test build</strong></a>
    ·
    <a href="#getting-started">Build from source</a>
    ·
    <a href="#roadmap">Roadmap</a>
  </p>
</div>

---

> **Project status — Engineering alpha.** The Android APK build and automated quality workflows have passed. A previous APK was installed and smoke-tested; the newest interaction and library changes still need physical-device validation. This is an actively developed project, not a production release.

## What is Galaxy Engine?

Galaxy Engine is an offline-first Android app for generating and exploring galaxy-inspired 3D scenes. Generation is procedural: users can adjust parameters, try different visual presets, and save configurations on the device.

The visuals are artistic interpretations. They are not intended to model the physical evolution of real galaxies.

Galaxy Engine is an **artistic procedural visualization tool**, not an astrophysics simulator.

## Screenshots

The screenshots below show different procedural galaxy configurations generated in Galaxy Engine.

<table>
  <tr>
    <td align="center" width="50%">
      <img src="assets/screenshots/Screenshot_2026-12-27-12-16-43-33_70cd7e485c2bee4442cd3c096e8cbb68.jpg" alt="Galaxy Engine — first procedural galaxy configuration" width="280" />
      <br />
      <sub>Procedural galaxy configuration</sub>
    </td>
    <td align="center" width="50%">
      <img src="assets/screenshots/Screenshot_2026-12-27-12-17-20-76_70cd7e485c2bee4442cd3c096e8cbb68.jpg" alt="Galaxy Engine — alternate procedural galaxy configuration" width="280" />
      <br />
      <sub>Alternate morphology and particle settings</sub>
    </td>
  </tr>
</table>

## Features

| Capability | Current implementation |
| --- | --- |
| Procedural generation | Seeded generation with repeatable results |
| Galaxy morphology | Four initial morphology modes |
| Presets | Milky Way, Deep Nebula, Ancient, and Chaos |
| 3D exploration | Real-time particle scene |
| Camera interaction | Touch orbit, pinch-to-zoom, and recenter implemented; latest behavior awaits device validation |
| Studio controls | Seed, density, and visual palette controls |
| Local library | Save, load, and delete galaxy configurations offline |
| Network dependency | Generation and local project storage work without a network connection |
| Android delivery | Automated APK build through GitHub Actions |

## Try the Android build

You can try the current engineering build without compiling the project yourself.

1. Open the [latest successful Android Distribution workflow](https://github.com/RezaIswandi77/galaxy-engine/actions/runs/51788779403).
2. Find the **Artifacts** section near the bottom of the run page.
3. Download **galaxy-engine-android-apk**.
4. Extract the downloaded ZIP archive.
5. Install the APK on an Android device. Android may ask you to allow installation from the app used to open the file.

**Testing note:** This is an engineering test build. Back up important data before testing and report device-specific issues through [GitHub Issues](https://github.com/RezaIswandi77/galaxy-engine/issues).

**Artifact retention:** GitHub Actions artifacts are temporary and currently retained for 30 days. The repository is public, so do not treat its workflow artifacts as private distribution.

## Roadmap

- [x] TypeScript domain model and seeded random generator
- [x] Procedural particle generation and initial morphology modes
- [x] Real-time 3D particle scene
- [x] Studio controls for seed, density, and palette
- [x] One-tap galaxy presets
- [x] Android APK build workflow
- [x] Touch orbit, pinch-to-zoom, and camera recenter implementation
- [x] Offline project library with save, load, and delete
- [ ] Physical-device validation of recent camera and library changes
- [ ] Image export
- [ ] Performance profiling across low- and mid-range Android devices
- [ ] Signed Android App Bundle and Google Play internal testing

The checklist reflects implementation state, not a promise of release dates. Items marked complete may still require broader device testing.

## Technology

| Layer | Technology |
| --- | --- |
| App framework | Expo SDK 58 |
| Mobile UI | React Native 0.88 |
| Language | TypeScript |
| 3D rendering | Three.js, React Three Fiber |
| Native graphics | Expo GL |
| Local persistence | AsyncStorage |
| Android build | Expo Prebuild, Gradle |
| CI | GitHub Actions |

## Getting started

### Requirements

- Node.js 22.13 or newer
- npm
- Android development environment for native builds

### Install

```bash
git clone https://github.com/RezaIswandi77/galaxy-engine.git
cd galaxy-engine
npm install
```

### Run the development server

```bash
npx expo start
```

The 3D rendering stack uses native modules. Run the app in a compatible native development build; Expo Go may not include all required native modules.

### Run project checks

```bash
npm run typecheck
npm test
npx expo-doctor
```

## Build and distribution

The **Android Distribution** workflow runs on pushes to `main` and can also be started manually from the repository's Actions tab.

- **APK** — installable Android test build.
- **AAB** — optional signed Android App Bundle, produced only when upload-signing secrets are configured.

### Enable signed AAB builds

Create a dedicated upload keystore with Java's `keytool`:

```bash
keytool -genkeypair -v -storetype JKS \
  -keystore galaxy-upload.jks \
  -keyalg RSA -keysize 2048 \
  -validity 10000 -alias galaxy-upload
```

Configure these GitHub Actions repository secrets:

- `GALAXY_UPLOAD_KEYSTORE_BASE64`
- `GALAXY_UPLOAD_STORE_PASSWORD`
- `GALAXY_UPLOAD_KEY_ALIAS`
- `GALAXY_UPLOAD_KEY_PASSWORD`

Encode the keystore as Base64 before adding it as a secret:

```bash
base64 -w 0 galaxy-upload.jks
```

Never commit the keystore, passwords, or Base64 contents. Keep a secure backup of the original keystore. The same upload key is needed for future updates unless the upload-key reset process is used.

A signed AAB is only one part of Play Store delivery. The app must also be configured in Play Console and enrolled in Play App Signing before submission.

## Architecture

The project separates the generation domain, rendering layer, application interface, and local persistence.

```text
src/
  app/                 Application screens and composition
  components/          Reusable UI and 3D scene
  domain/galaxy/       Models, seeded generation, presets, tests
  infrastructure/      Local project persistence
```

The domain layer owns galaxy configuration and generation logic. The rendering layer consumes generated particle data, while the infrastructure layer handles local project storage. This separation keeps procedural logic independently testable and reduces coupling between the generator and the UI.

## Performance and scientific scope

The initial target is a few thousand particles, with performance to be measured on a range of Android devices before increasing scene complexity. Frame time, GPU behavior, memory use, and device thermals are important constraints.

Galaxy Engine creates visual structures inspired by galaxy morphology. It does **not** currently calculate N-body gravitational interactions, simulate astrophysical evolution, or claim scientific accuracy for real galaxies.

## Contributing

Bug reports, focused pull requests, and constructive technical feedback are welcome.

When reporting an issue, include:
- Android device model and OS version
- Steps to reproduce the issue
- Expected and actual behavior
- Screenshots, recordings, or relevant logs when possible

For substantial changes, open an issue first so the intended behavior and architecture can be discussed.

## License

Released under the [MIT License](./LICENSE).
