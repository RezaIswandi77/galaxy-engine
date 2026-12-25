import AsyncStorage from "@react-native-async-storage/async-storage";
import type { GalaxyConfig } from "../domain/galaxy/types";

const STORAGE_KEY = "@galaxy-engine/projects/v1";
const MAX_SAVED_PROJECTS = 30;

export interface GalaxyProject {
  id: string;
  name: string;
  createdAt: string;
  config: GalaxyConfig;
}

async function readProjects(): Promise<GalaxyProject[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) return [];

  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new Error("Saved galaxy library has an invalid format.");
  }

  return parsed.filter((item): item is GalaxyProject =>
    typeof item === "object" &&
    item !== null &&
    typeof item.id === "string" &&
    typeof item.name === "string" &&
    typeof item.createdAt === "string" &&
    typeof item.config === "object" &&
    item.config !== null &&
    typeof (item.config as GalaxyConfig).seed === "number" &&
    typeof (item.config as GalaxyConfig).type === "string"
  );
}

export async function listGalaxyProjects(): Promise<GalaxyProject[]> {
  return readProjects();
}

export async function saveGalaxyProject(
  config: GalaxyConfig
): Promise<GalaxyProject> {
  const projects = await readProjects();
  const project: GalaxyProject = {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    name: `GALAXY-${String(config.seed).slice(-6)}`,
    createdAt: new Date().toISOString(),
    config: { ...config }
  };

  await AsyncStorage.setItem(
    STORAGE_KEY,
    JSON.stringify([project, ...projects].slice(0, MAX_SAVED_PROJECTS))
  );

  return project;
}

export async function deleteGalaxyProject(id: string): Promise<void> {
  const projects = await readProjects();
  await AsyncStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(projects.filter((project) => project.id !== id))
  );
}
