import { demoSignatureProfile, demoSignatureState } from "../demo/signatureDemo";
import {
  signatureFieldKeys,
  type SignatureData,
  type SignatureProfile,
  type SignatureProfilesExport,
  type SignatureTemplateId,
  type SignatureWorkspaceState,
} from "../types/signature";
import {
  cloneSignatureData,
  createProfileId,
  normalizeProfileName,
} from "../utils/profiles";

const STORAGE_KEY = "firma.workspace.signature";

function cloneDemoState(): SignatureWorkspaceState {
  return {
    profiles: demoSignatureState.profiles.map((profile) => ({
      ...profile,
      data: cloneSignatureData(profile.data),
    })),
    lastUsedProfileId: demoSignatureState.lastUsedProfileId,
  };
}

function isTemplateId(value: unknown): value is SignatureTemplateId {
  return typeof value === "string" && value.trim().length > 0;
}

function mergeSignatureData(candidate: unknown, fallback: SignatureData): SignatureData {
  if (!candidate || typeof candidate !== "object") {
    return fallback;
  }

  const source = candidate as Partial<Record<keyof SignatureData, unknown>>;
  const next = { ...fallback };

  for (const key of signatureFieldKeys) {
    const value = source[key];

    if (typeof value === "string") {
      next[key] = value;
    }
  }

  return next;
}

function sanitizeProfile(candidate: unknown): SignatureProfile | null {
  if (!candidate || typeof candidate !== "object") {
    return null;
  }

  const source = candidate as Partial<Record<keyof SignatureProfile, unknown>>;
  const templateId = isTemplateId(source.templateId)
    ? source.templateId
    : demoSignatureProfile.templateId;
  const data = mergeSignatureData(source.data, demoSignatureProfile.data);

  return {
    id:
      typeof source.id === "string" && source.id.trim()
        ? source.id
        : createProfileId(),
    name:
      typeof source.name === "string"
        ? normalizeProfileName(source.name)
        : "Perfil importado",
    templateId,
    data,
    updatedAt:
      typeof source.updatedAt === "string" && source.updatedAt.trim()
        ? source.updatedAt
        : new Date().toISOString(),
  };
}

function normalizeWorkspaceState(state: SignatureWorkspaceState): SignatureWorkspaceState {
  const profiles =
    state.profiles.length > 0
      ? state.profiles
      : cloneDemoState().profiles;
  const lastUsedProfileId = profiles.some(
    (profile) => profile.id === state.lastUsedProfileId,
  )
    ? state.lastUsedProfileId
    : profiles[0]?.id ?? null;

  return {
    profiles,
    lastUsedProfileId,
  };
}

function migrateLegacyWorkspace(parsed: {
  templateId?: unknown;
  data?: unknown;
}): SignatureWorkspaceState {
  const profile: SignatureProfile = {
    ...demoSignatureProfile,
    id: demoSignatureProfile.id,
    name: demoSignatureProfile.name,
    templateId: isTemplateId(parsed.templateId)
      ? parsed.templateId
      : demoSignatureProfile.templateId,
    data: mergeSignatureData(parsed.data, demoSignatureProfile.data),
    updatedAt: new Date().toISOString(),
  };

  return {
    profiles: [profile],
    lastUsedProfileId: profile.id,
  };
}

export function loadSignatureWorkspace(): SignatureWorkspaceState {
  if (typeof window === "undefined") {
    return cloneDemoState();
  }

  const fallback = cloneDemoState();
  const raw = window.localStorage.getItem(STORAGE_KEY);

  if (!raw) {
    return fallback;
  }

  try {
    const parsed = JSON.parse(raw) as {
      profiles?: unknown;
      lastUsedProfileId?: unknown;
      templateId?: unknown;
      data?: unknown;
    };

    if (Array.isArray(parsed.profiles)) {
      const profiles = parsed.profiles
        .map((profile) => sanitizeProfile(profile))
        .filter((profile): profile is SignatureProfile => profile !== null);

      return normalizeWorkspaceState({
        profiles,
        lastUsedProfileId:
          typeof parsed.lastUsedProfileId === "string"
            ? parsed.lastUsedProfileId
            : null,
      });
    }

    return normalizeWorkspaceState(migrateLegacyWorkspace(parsed));
  } catch {
    return fallback;
  }
}

export function saveSignatureWorkspace(state: SignatureWorkspaceState): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function createProfilesExportPayload(
  state: SignatureWorkspaceState,
): SignatureProfilesExport {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    lastUsedProfileId: state.lastUsedProfileId,
    profiles: state.profiles.map((profile) => ({
      ...profile,
      data: cloneSignatureData(profile.data),
    })),
  };
}

export function parseProfilesImport(
  raw: string,
): Pick<SignatureWorkspaceState, "profiles" | "lastUsedProfileId"> {
  const parsed = JSON.parse(raw) as
    | SignatureProfilesExport
    | SignatureProfile[]
    | { profiles?: unknown; lastUsedProfileId?: unknown };

  const profilesSource = Array.isArray(parsed)
    ? parsed
    : Array.isArray(parsed.profiles)
      ? parsed.profiles
      : [];
  const profiles = profilesSource
    .map((profile) => sanitizeProfile(profile))
    .filter((profile): profile is SignatureProfile => profile !== null);

  if (profiles.length === 0) {
    throw new Error("El archivo no contiene perfiles validos.");
  }

  const lastUsedProfileId =
    !Array.isArray(parsed) &&
    typeof parsed.lastUsedProfileId === "string" &&
    profiles.some((profile) => profile.id === parsed.lastUsedProfileId)
      ? parsed.lastUsedProfileId
      : profiles[0].id;

  return {
    profiles,
    lastUsedProfileId,
  };
}
