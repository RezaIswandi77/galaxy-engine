import { useMemo, useState } from "react";
import { SafeAreaView, StatusBar, StyleSheet, Text, Pressable, View } from "react-native";
import { GalaxyScene } from "../components/GalaxyScene";
import { randomSeed } from "../domain/galaxy/random";
import { DEFAULT_GALAXY_CONFIG, type GalaxyConfig } from "../domain/galaxy/types";

export function GalaxyStudioScreen() {
  const [config, setConfig] = useState<GalaxyConfig>(DEFAULT_GALAXY_CONFIG);
  const seedLabel = useMemo(() => config.seed.toString(), [config.seed]);

  const regenerate = () => setConfig((current) => ({ ...current, seed: randomSeed() }));
  const changeArms = () =>
    setConfig((current) => ({ ...current, arms: current.arms >= 6 ? 2 : current.arms + 1 }));

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="#030611" />
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>PROCEDURAL UNIVERSE LAB</Text>
          <Text style={styles.title}>GALAXY ENGINE</Text>
        </View>
        <View style={styles.status}><View style={styles.dot} /><Text style={styles.statusText}>OFFLINE</Text></View>
      </View>

      <View style={styles.scene}>
        <GalaxyScene config={config} />
        <View pointerEvents="none" style={styles.sceneOverlay}>
          <Text style={styles.objectLabel}>GENERATED OBJECT</Text>
          <Text style={styles.objectName}>GALAXY // {seedLabel.slice(-6)}</Text>
        </View>
      </View>

      <View style={styles.panel}>
        <Text style={styles.sectionLabel}>GENERATION PARAMETERS</Text>
        <View style={styles.metrics}>
          <View><Text style={styles.metricValue}>{config.particleCount.toLocaleString()}</Text><Text style={styles.metricLabel}>STARS</Text></View>
          <View><Text style={styles.metricValue}>{config.arms}</Text><Text style={styles.metricLabel}>SPIRAL ARMS</Text></View>
          <View><Text style={styles.metricValue}>{config.radius.toFixed(1)}</Text><Text style={styles.metricLabel}>RADIUS</Text></View>
        </View>
        <View style={styles.actions}>
          <Pressable accessibilityRole="button" onPress={regenerate} style={styles.primaryButton}>
            <Text style={styles.primaryText}>✦  GENERATE NEW</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={changeArms} style={styles.secondaryButton}>
            <Text style={styles.secondaryText}>ARMS +</Text>
          </Pressable>
        </View>
        <Text style={styles.footer}>SEED {seedLabel}  ·  BUILD 0.1.0</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#030611" },
  header: { paddingHorizontal: 22, paddingTop: 18, paddingBottom: 14, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  eyebrow: { color: "#7086A8", fontSize: 9, letterSpacing: 2.2, fontWeight: "700" },
  title: { color: "#F1F5FF", fontSize: 21, fontWeight: "800", letterSpacing: 1.4, marginTop: 5 },
  status: { flexDirection: "row", alignItems: "center", gap: 6, borderWidth: 1, borderColor: "#1D3B40", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#50D6B0" },
  statusText: { color: "#8BE3CD", fontSize: 9, letterSpacing: 1.1, fontWeight: "700" },
  scene: { flex: 1, minHeight: 300, overflow: "hidden", marginHorizontal: 10, borderRadius: 18, borderWidth: 1, borderColor: "#18243A" },
  sceneOverlay: { position: "absolute", left: 16, bottom: 16 },
  objectLabel: { color: "#7185A6", fontSize: 8, letterSpacing: 1.8 },
  objectName: { color: "#E0E9FF", fontSize: 12, fontWeight: "700", letterSpacing: 1.1, marginTop: 4 },
  panel: { paddingHorizontal: 22, paddingTop: 22, paddingBottom: 18 },
  sectionLabel: { color: "#8294B4", fontSize: 9, fontWeight: "700", letterSpacing: 1.8 },
  metrics: { flexDirection: "row", justifyContent: "space-between", marginTop: 18, marginBottom: 20 },
  metricValue: { color: "#F3F6FF", fontSize: 23, fontWeight: "700" },
  metricLabel: { color: "#7185A6", fontSize: 8, letterSpacing: 1.1, marginTop: 4 },
  actions: { flexDirection: "row", gap: 10 },
  primaryButton: { flex: 1, backgroundColor: "#DDE8FF", borderRadius: 11, paddingVertical: 15, alignItems: "center" },
  primaryText: { color: "#101A2C", fontSize: 11, fontWeight: "800", letterSpacing: 1 },
  secondaryButton: { borderWidth: 1, borderColor: "#344563", borderRadius: 11, paddingHorizontal: 18, justifyContent: "center" },
  secondaryText: { color: "#C7D6F3", fontSize: 10, fontWeight: "700", letterSpacing: 1 },
  footer: { color: "#536581", fontSize: 8, letterSpacing: 1.2, marginTop: 18, textAlign: "center" }
});
