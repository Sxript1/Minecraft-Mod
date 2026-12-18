import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { HostFilesApi, HostKvApi } from "@grok/agent-sdk";

export const FEATURE_LIST_PATH = "data/feature-list.md";
export const BACKLOG_PATH = "data/backlog.md";
export const FEATURE_LIST_KV = "xuanhuan:feature-list:updatedAt";
export const BACKLOG_NAMES_KV = "xuanhuan:backlog:names";

const DEPLOYMENT = { scope: "deployment" as const };
const SEED_DIR = join(dirname(fileURLToPath(import.meta.url)), "../../data");

const FALLBACK_FEATURE_LIST = `# Xuan feature list

Known built features only. Do not treat anything else as built.

## Built

- Fabric 1.21.1 mod \`xuan\`
- M1: body attachment
- M1: Book of Understanding
- M1: \`/xuan dump\`, \`/xuan reset\`, \`/xuan set\`, \`/xuan give\`
- M2: consume rules
- M2: edible cores, heart, gland, moss, and draughts
- M2: book depths
- M2: threshold art grants

## Planned, not built

Known only from the scout brief. These are planned. They are not built.

- Later milestones: kill, arts, offer, combine, forest toys
- M4: lunge visual
- M5: offer
`;

const FALLBACK_BACKLOG = `# Xuanhuan Scout backlog

Curated feature suggestions. Each item is new relative to built and planned work.

No items yet.
`;

export type StoreHost = {
  files: HostFilesApi;
  kv: HostKvApi;
};

export type BacklogItem = {
  name: string;
  source: string;
  translation: string;
  why: string;
  priority: "High" | "Medium" | "Low";
};

export function normalizeName(value: string): string {
  return value
    .toLowerCase()
    .replace(/[`*_]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

async function readSeed(filename: string, fallback: string): Promise<string> {
  try {
    return await readFile(join(SEED_DIR, filename), "utf8");
  } catch {
    return fallback;
  }
}

export async function ensureSeeded(host: StoreHost): Promise<void> {
  const featureList = await host.files.read(FEATURE_LIST_PATH, DEPLOYMENT);
  if (featureList === undefined) {
    await host.files.write(
      FEATURE_LIST_PATH,
      await readSeed("feature-list.md", FALLBACK_FEATURE_LIST),
      DEPLOYMENT,
    );
    await host.kv.put(FEATURE_LIST_KV, new Date().toISOString());
  }

  const backlog = await host.files.read(BACKLOG_PATH, DEPLOYMENT);
  if (backlog === undefined) {
    await host.files.write(
      BACKLOG_PATH,
      await readSeed("backlog.md", FALLBACK_BACKLOG),
      DEPLOYMENT,
    );
    await host.kv.put(BACKLOG_NAMES_KV, []);
  }
}

export async function readFeatureList(host: StoreHost): Promise<string> {
  await ensureSeeded(host);
  return (await host.files.read(FEATURE_LIST_PATH, DEPLOYMENT)) ?? FALLBACK_FEATURE_LIST;
}

export async function writeFeatureList(host: StoreHost, markdown: string): Promise<void> {
  await ensureSeeded(host);
  await host.files.write(FEATURE_LIST_PATH, markdown, DEPLOYMENT);
  await host.kv.put(FEATURE_LIST_KV, new Date().toISOString());
}

export async function readBacklog(host: StoreHost): Promise<string> {
  await ensureSeeded(host);
  return (await host.files.read(BACKLOG_PATH, DEPLOYMENT)) ?? FALLBACK_BACKLOG;
}

function listedNames(markdown: string): string[] {
  const names: string[] = [];
  for (const line of markdown.split("\n")) {
    const heading = line.match(/^#{1,3}\s+(.+)$/);
    if (heading?.[1]) names.push(heading[1]);
    const bullet = line.match(/^\s*[-*]\s+(.+)$/);
    if (bullet?.[1]) names.push(bullet[1]);
    const field = line.match(/^\s*[-*]?\s*\**Feature \/ Concept Name\**:\s*(.+)$/i);
    if (field?.[1]) names.push(field[1]);
  }
  return names;
}

export function findDuplicate(
  name: string,
  featureList: string,
  backlog: string,
  storedNames: string[],
): string | undefined {
  const needle = normalizeName(name);
  if (!needle) return name;
  const haystack = [
    ...listedNames(featureList),
    ...listedNames(backlog),
    ...storedNames,
  ];
  for (const candidate of haystack) {
    const normalized = normalizeName(candidate);
    if (!normalized) continue;
    if (normalized === needle || normalized.includes(needle) || needle.includes(normalized)) {
      return candidate;
    }
  }
  return undefined;
}

function formatItem(item: BacklogItem): string {
  return [
    `## ${item.name}`,
    "",
    `- Feature / Concept Name: ${item.name}`,
    `- Source & Lore Inspiration: ${item.source}`,
    `- Minecraft Translation: ${item.translation}`,
    `- Why It Fits / Gap Filled: ${item.why}`,
    `- Priority: ${item.priority}`,
    "",
  ].join("\n");
}

export async function appendBacklogItem(
  host: StoreHost,
  item: BacklogItem,
): Promise<{ appended: boolean; reason?: string; duplicateOf?: string; backlog: string }> {
  await ensureSeeded(host);
  const featureList = await readFeatureList(host);
  const backlog = await readBacklog(host);
  const stored = (await host.kv.get(BACKLOG_NAMES_KV)) ?? [];
  const storedNames = Array.isArray(stored)
    ? stored.filter((value): value is string => typeof value === "string")
    : [];

  const duplicateOf = findDuplicate(item.name, featureList, backlog, storedNames);
  if (duplicateOf) {
    return { appended: false, reason: "duplicate", duplicateOf, backlog };
  }

  const next =
    backlog.replace(/\nNo items yet\.\n?$/, "\n").trimEnd() + "\n\n" + formatItem(item);
  await host.files.write(BACKLOG_PATH, next, DEPLOYMENT);
  await host.kv.put(BACKLOG_NAMES_KV, [...storedNames, item.name]);
  return { appended: true, backlog: next };
}
