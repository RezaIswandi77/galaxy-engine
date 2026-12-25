import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  Pressable,
  View
} from "react-native";
import { GalaxyScene } from "../components/GalaxyScene";
import { GALAXY_PRESETS } from "../domain/galaxy/presets";
import {
  deleteGalaxyProject,
  listGalaxyProjects,
  saveGalaxyProject,
  type GalaxyProject
} from "../infrastructure/galaxyProjectStorage";
import { randomSeed } from "../domain/galaxy/random";
import {
  DEFAULT_GALAXY_CONFIG,
  type GalaxyConfig,
  type GalaxyType
} from "../domain/galaxy/types";

const MORPHOLOGIES: { type: GalaxyType; label: string; detail: string }[] = [
  { type: "spiral", label: "Spiral", detail: "Pinwheel arms" },
  { type: "barred", label: "Barred", detail: "Central stellar bar" },
  { type: "elliptical", label: "Elliptical", detail: "Smooth star cloud" },
  { type: "irregular", label: "Irregular", detail: "Chaotic structure" }
];

const PALETTES = [
  { name: "Aurora", inner: "#FFD6A0", outer: "#769BFF", accent: "#A7BFFF" },
  { name: "Nebula", inner: "#FFC1E8", outer: "#8B78FF", accent: "#D7B7FF" },
  { name: "Ember", inner: "#FFE0A3", outer: "#F06A55", accent: "#FFB18A" },
  { name: "Arctic", inner: "#D5F5FF", outer: "#4A9CDA", accent: "#9BE6FF" }
];

function Stepper({
  label,
  value,
  displayValue,
  onDecrease,
  onIncrease,
  disabledDecrease,
  disabledIncrease
}: {
  label: string;
  value: number;
  displayValue?: string;
  onDecrease: () => void;
  onIncrease: () => void;
  disabledDecrease?: boolean;
  disabledIncrease?: boolean;
}) {
  return (
    <View style={styles.controlRow}>
      <View>
        <Text style={styles.controlLabel}>{label}</Text>
        <Text style={styles.controlValue}>{displayValue ?? value}</Text>
      </View>
      <View style={styles.stepper}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Decrease ${label}`}
          disabled={disabledDecrease}
          onPress={onDecrease}
          style={[styles.stepButton, disabledDecrease && styles.disabledButton]}
        >
          <Text style={styles.stepText}>−</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Increase ${label}`}
          disabled={disabledIncrease}
          onPress={onIncrease}
          style={[styles.stepButton, disabledIncrease && styles.disabledButton]}
        >
          <Text style={styles.stepText}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

export function GalaxyStudioScreen() {
  const [config, setConfig] = useState<GalaxyConfig>(DEFAULT_GALAXY_CONFIG);
  const [cameraResetKey, setCameraResetKey] = useState(0);
  const [savedProjects, setSavedProjects] = useState<GalaxyProject[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const seedLabel = useMemo(() => config.seed.toString(), [config.seed]);
  const activePalette = PALETTES.find(
    (palette) => palette.inner === config.colorInner && palette.outer === config.colorOuter
  )?.name ?? "Custom";

  const update = (patch: Partial<GalaxyConfig>) =>
    setConfig((current) => ({ ...current, ...patch }));

  const regenerate = () => update({ seed: randomSeed() });
  const reset = () => setConfig({ ...DEFAULT_GALAXY_CONFIG, seed: randomSeed() });
  const particleSteps = [2500, 4800, 7500, 10000];
  const currentParticleStep = particleSteps.indexOf(config.particleCount);

  useEffect(() => {
    let active = true;
    listGalaxyProjects()
      .then((projects) => {
        if (active) setSavedProjects(projects);
      })
      .catch(() => {
        if (active) Alert.alert("Library unavailable", "Saved projects could not be loaded.");
      });
    return () => {
      active = false;
    };
  }, []);

  const saveCurrentProject = async () => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      await saveGalaxyProject(config);
      setSavedProjects(await listGalaxyProjects());
      Alert.alert("Universe saved", "Your galaxy is stored on this device.");
    } catch {
      Alert.alert("Save failed", "The project could not be saved. Check available device storage.");
    } finally {
      setIsSaving(false);
    }
  };

  const loadProject = (project: GalaxyProject) => {
    setConfig({ ...project.config });
    setCameraResetKey((current) => current + 1);
  };

  const confirmDeleteProject = (project: GalaxyProject) => {
    Alert.alert(
      "Delete saved universe?",
      `Remove ${project.name} from this device?`,
      [
        { text: "CANCEL", style: "cancel" },
        {
          text: "DELETE",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteGalaxyProject(project.id);
              setSavedProjects(await listGalaxyProjects());
            } catch {
              Alert.alert("Delete failed", "The saved project could not be deleted.");
            }
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="light-content" />
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>PROCEDURAL UNIVERSE LAB</Text>
          <Text style={styles.title}>GALAXY ENGINE</Text>
        </View>
        <View style={styles.status}>
          <View style={styles.dot} />
          <Text style={styles.statusText}>OFFLINE</Text>
        </View>
      </View>

      <View style={styles.scene}>
        <GalaxyScene config={config} resetKey={cameraResetKey} />
        <View pointerEvents="none" style={styles.sceneOverlay}>
          <Text style={styles.objectLabel}>GENERATED OBJECT · {config.type.toUpperCase()}</Text>
          <Text style={styles.objectName}>GALAXY // {seedLabel.slice(-6)}</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Recenter galaxy camera"
          onPress={() => setCameraResetKey((current) => current + 1)}
          style={styles.cameraResetButton}
        >
          <Text style={styles.cameraResetText}>RE-CENTER</Text>
        </Pressable>
        <View pointerEvents="none" style={styles.sceneTopTag}>
          <Text style={styles.sceneTopText}>DRAG TO ORBIT · PINCH TO ZOOM</Text>
        </View>
      </View>

      <ScrollView
        style={styles.controls}
        contentContainerStyle={styles.controlsContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionLabel}>GALAXY STUDIO</Text>
            <Text style={styles.sectionTitle}>Shape your universe</Text>
          </View>
          <Pressable accessibilityRole="button" onPress={reset} style={styles.resetButton}>
            <Text style={styles.resetText}>RESET</Text>
          </Pressable>
        </View>

        <Text style={styles.fieldLabel}>QUICK PRESETS</Text>
        <View style={styles.presetGrid}>
          {GALAXY_PRESETS.map((preset) => (
            <Pressable
              key={preset.name}
              accessibilityRole="button"
              accessibilityLabel={`Apply ${preset.name} galaxy preset`}
              onPress={() => setConfig({
                ...DEFAULT_GALAXY_CONFIG,
                ...preset.config,
                seed: randomSeed()
              })}
              style={styles.presetCard}
            >
              <Text style={styles.presetName}>{preset.name}</Text>
              <Text style={styles.presetDetail}>{preset.detail}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={[styles.fieldLabel, { marginTop: 20 }]}>MORPHOLOGY</Text>
        <View style={styles.morphologyGrid}>
          {MORPHOLOGIES.map((item) => {
            const selected = config.type === item.type;
            return (
              <Pressable
                key={item.type}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => update({ type: item.type })}
                style={[styles.morphologyCard, selected && styles.morphologyCardActive]}
              >
                <Text style={[styles.morphologyName, selected && styles.activeText]}>{item.label}</Text>
                <Text style={styles.morphologyDetail}>{item.detail}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.controlSection}>
          <Text style={styles.fieldLabel}>STRUCTURE</Text>
          {config.type !== "elliptical" && config.type !== "irregular" ? (
            <Stepper
              label="Spiral arms"
              value={config.arms}
              onDecrease={() => update({ arms: Math.max(2, config.arms - 1) })}
              onIncrease={() => update({ arms: Math.min(8, config.arms + 1) })}
              disabledDecrease={config.arms <= 2}
              disabledIncrease={config.arms >= 8}
            />
          ) : null}
          <Stepper
            label="Particle density"
            value={config.particleCount}
            displayValue={config.particleCount.toLocaleString()}
            onDecrease={() => update({ particleCount: particleSteps[Math.max(0, currentParticleStep - 1)] ?? 2500 })}
            onIncrease={() => update({ particleCount: particleSteps[Math.min(particleSteps.length - 1, currentParticleStep + 1)] ?? 10000 })}
            disabledDecrease={currentParticleStep <= 0}
            disabledIncrease={currentParticleStep >= particleSteps.length - 1}
          />
          <Stepper
            label="Galaxy radius"
            value={config.radius}
            displayValue={config.radius.toFixed(1)}
            onDecrease={() => update({ radius: Math.max(5, Number((config.radius - 0.5).toFixed(1))) })}
            onIncrease={() => update({ radius: Math.min(12, Number((config.radius + 0.5).toFixed(1))) })}
            disabledDecrease={config.radius <= 5}
            disabledIncrease={config.radius >= 12}
          />
          <Stepper
            label="Disc thickness"
            value={config.thickness}
            displayValue={config.thickness.toFixed(2)}
            onDecrease={() => update({ thickness: Math.max(0.04, Number((config.thickness - 0.02).toFixed(2))) })}
            onIncrease={() => update({ thickness: Math.min(0.5, Number((config.thickness + 0.02).toFixed(2))) })}
            disabledDecrease={config.thickness <= 0.04}
            disabledIncrease={config.thickness >= 0.5}
          />
        </View>

        <View style={styles.controlSection}>
          <View style={styles.paletteHeader}>
            <Text style={styles.fieldLabel}>COLOR PROFILE</Text>
            <Text style={styles.paletteCurrent}>{activePalette.toUpperCase()}</Text>
          </View>
          <View style={styles.paletteRow}>
            {PALETTES.map((palette) => {
              const selected = activePalette === palette.name;
              return (
                <Pressable
                  key={palette.name}
                  accessibilityRole="button"
                  accessibilityLabel={`${palette.name} color palette`}
                  accessibilityState={{ selected }}
                  onPress={() => update({ colorInner: palette.inner, colorOuter: palette.outer })}
                  style={[styles.paletteButton, selected && styles.paletteButtonActive]}
                >
                  <View style={[styles.swatch, { backgroundColor: palette.inner }]} />
                  <View style={[styles.swatch, { backgroundColor: palette.outer }]} />
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.generatePanel}>
          <View style={styles.seedInfo}>
            <Text style={styles.fieldLabel}>DETERMINISTIC SEED</Text>
            <Text numberOfLines={1} style={styles.seedValue}>{seedLabel}</Text>
          </View>
          <Pressable accessibilityRole="button" onPress={regenerate} style={styles.primaryButton}>
            <Text style={styles.primaryText}>✦  GENERATE NEW UNIVERSE</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            disabled={isSaving}
            onPress={saveCurrentProject}
            style={[styles.saveButton, isSaving && styles.disabledButton]}
          >
            <Text style={styles.saveButtonText}>{isSaving ? "SAVING..." : "SAVE TO MY UNIVERSES"}</Text>
          </Pressable>
        </View>

        <View style={styles.savedSection}>
          <View style={styles.paletteHeader}>
            <Text style={styles.fieldLabel}>MY UNIVERSES</Text>
            <Text style={styles.paletteCurrent}>{savedProjects.length} / 30</Text>
          </View>
          {savedProjects.length === 0 ? (
            <Text style={styles.emptyLibrary}>Your saved galaxies will appear here.</Text>
          ) : (
            savedProjects.map((project) => (
              <View key={project.id} style={styles.savedProjectRow}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Load ${project.name}`}
                  onPress={() => loadProject(project)}
                  style={styles.savedProjectLoad}
                >
                  <Text style={styles.savedProjectName}>{project.name}</Text>
                  <Text style={styles.savedProjectMeta}>
                    {project.config.type.toUpperCase()} · {project.config.particleCount.toLocaleString()} STARS
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Delete ${project.name}`}
                  onPress={() => confirmDeleteProject(project)}
                  style={styles.savedProjectDelete}
                >
                  <Text style={styles.savedProjectDeleteText}>DELETE</Text>
                </Pressable>
              </View>
            ))
          )}
        </View>

        <Text style={styles.footer}>LOCAL GENERATION · NO NETWORK REQUIRED · BUILD 0.1.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#030611" },
  header: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 12, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  eyebrow: { color: "#7086A8", fontSize: 8, letterSpacing: 2, fontWeight: "700" },
  title: { color: "#F1F5FF", fontSize: 19, fontWeight: "800", letterSpacing: 1.4, marginTop: 4 },
  status: { flexDirection: "row", alignItems: "center", gap: 6, borderWidth: 1, borderColor: "#1D3B40", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#50D6B0" },
  statusText: { color: "#8BE3CD", fontSize: 8, letterSpacing: 1, fontWeight: "700" },
  scene: { flex: 1, minHeight: 220, maxHeight: 390, overflow: "hidden", marginHorizontal: 10, borderRadius: 18, borderWidth: 1, borderColor: "#18243A" },
  sceneOverlay: { position: "absolute", left: 15, bottom: 14 },
  cameraResetButton: { position: "absolute", left: 12, top: 12, borderRadius: 5, paddingHorizontal: 9, paddingVertical: 6, backgroundColor: "rgba(8,16,34,0.82)", borderWidth: 1, borderColor: "#344563" },
  cameraResetText: { color: "#C5D5F2", fontSize: 7, letterSpacing: 1, fontWeight: "800" },
  objectLabel: { color: "#8194B5", fontSize: 7, letterSpacing: 1.5 },
  objectName: { color: "#E0E9FF", fontSize: 11, fontWeight: "700", letterSpacing: 1, marginTop: 4 },
  sceneTopTag: { position: "absolute", right: 12, top: 12, borderRadius: 5, paddingHorizontal: 8, paddingVertical: 5, backgroundColor: "rgba(8,16,34,0.72)" },
  sceneTopText: { color: "#9CB2D7", fontSize: 7, letterSpacing: 1.1, fontWeight: "700" },
  controls: { flexGrow: 0, flexShrink: 1 },
  controlsContent: { paddingHorizontal: 18, paddingTop: 18, paddingBottom: 22 },
  sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 18 },
  sectionLabel: { color: "#8294B4", fontSize: 8, fontWeight: "700", letterSpacing: 1.8 },
  sectionTitle: { color: "#F3F6FF", fontSize: 18, fontWeight: "700", marginTop: 4 },
  resetButton: { borderWidth: 1, borderColor: "#344563", borderRadius: 8, paddingHorizontal: 11, paddingVertical: 7 },
  resetText: { color: "#AFC1E1", fontSize: 8, fontWeight: "800", letterSpacing: 1 },
  fieldLabel: { color: "#7185A6", fontSize: 8, letterSpacing: 1.4, fontWeight: "800", marginBottom: 10 },
  presetGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  presetCard: { width: "48%", flexGrow: 1, minHeight: 58, justifyContent: "center", backgroundColor: "#0B1830", borderWidth: 1, borderColor: "#2A3E60", borderRadius: 10, paddingHorizontal: 11, paddingVertical: 9 },
  presetName: { color: "#E2ECFF", fontSize: 9, fontWeight: "900", letterSpacing: 1 },
  presetDetail: { color: "#8094B6", fontSize: 8, marginTop: 5 },
  morphologyGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  morphologyCard: { width: "48%", flexGrow: 1, backgroundColor: "#091226", borderWidth: 1, borderColor: "#1B2B47", borderRadius: 10, padding: 11 },
  morphologyCardActive: { backgroundColor: "#13213B", borderColor: "#7D9DD7" },
  morphologyName: { color: "#C8D6EF", fontSize: 11, fontWeight: "700" },
  activeText: { color: "#FFFFFF" },
  morphologyDetail: { color: "#667B9E", fontSize: 8, marginTop: 4 },
  controlSection: { marginTop: 22 },
  controlRow: { minHeight: 55, flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderBottomWidth: 1, borderBottomColor: "#142039" },
  controlLabel: { color: "#C3D0E8", fontSize: 10, fontWeight: "600" },
  controlValue: { color: "#7185A6", fontSize: 9, marginTop: 3 },
  stepper: { flexDirection: "row", gap: 7 },
  stepButton: { width: 34, height: 32, borderRadius: 8, borderWidth: 1, borderColor: "#344563", alignItems: "center", justifyContent: "center", backgroundColor: "#0A1428" },
  disabledButton: { opacity: 0.3 },
  stepText: { color: "#DDE8FF", fontSize: 18, lineHeight: 22 },
  paletteHeader: { flexDirection: "row", justifyContent: "space-between" },
  paletteCurrent: { color: "#B7C9E8", fontSize: 8, fontWeight: "700", letterSpacing: 1 },
  paletteRow: { flexDirection: "row", gap: 10 },
  paletteButton: { flex: 1, flexDirection: "row", gap: 5, justifyContent: "center", alignItems: "center", paddingVertical: 10, backgroundColor: "#0A1428", borderWidth: 1, borderColor: "#1B2B47", borderRadius: 9 },
  paletteButtonActive: { borderColor: "#9CB7E8", backgroundColor: "#142440" },
  swatch: { width: 13, height: 13, borderRadius: 7 },
  generatePanel: { marginTop: 24, padding: 13, borderRadius: 12, backgroundColor: "#091226", borderWidth: 1, borderColor: "#1B2B47" },
  saveButton: { marginTop: 8, paddingVertical: 12, alignItems: "center", borderRadius: 8, borderWidth: 1, borderColor: "#40577D", backgroundColor: "#101F38" },
  saveButtonText: { color: "#C6D8F8", fontSize: 9, fontWeight: "800", letterSpacing: 1 },
  savedSection: { marginTop: 22 },
  emptyLibrary: { color: "#647A9D", fontSize: 9, paddingVertical: 12 },
  savedProjectRow: { flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: "#1B2B47", borderRadius: 9, backgroundColor: "#081226", marginBottom: 7 },
  savedProjectLoad: { flex: 1, paddingHorizontal: 11, paddingVertical: 11 },
  savedProjectName: { color: "#DDE8FF", fontSize: 9, fontWeight: "800", letterSpacing: 0.8 },
  savedProjectMeta: { color: "#7185A6", fontSize: 7, marginTop: 5, letterSpacing: 0.7 },
  savedProjectDelete: { paddingHorizontal: 11, paddingVertical: 12 },
  savedProjectDeleteText: { color: "#D18A91", fontSize: 7, fontWeight: "800", letterSpacing: 0.8 },
  seedInfo: { marginBottom: 12 },
  seedValue: { color: "#D7E3FA", fontSize: 11, letterSpacing: 1, fontVariant: ["tabular-nums"] },
  primaryButton: { backgroundColor: "#DDE8FF", borderRadius: 9, paddingVertical: 14, alignItems: "center" },
  primaryText: { color: "#101A2C", fontSize: 10, fontWeight: "900", letterSpacing: 1 },
  footer: { color: "#536581", fontSize: 7, letterSpacing: 1, marginTop: 18, textAlign: "center" }
});
