import { demoSignatureProfile } from "../demo/signatureDemo";
import type {
  SignatureData,
  SignatureProfile,
  SignatureProfileDraft,
  SignatureTemplateId,
} from "../types/signature";
import { signatureFieldKeys } from "../types/signature";

export function cloneSignatureData(data: SignatureData): SignatureData {
  const next = {} as SignatureData;

  for (const key of signatureFieldKeys) {
    next[key] = data[key];
  }

  return next;
}

export function createEmptySignatureData(): SignatureData {
  return {
    fullName: "",
    jobTitle: "",
    department: "",
    companyName: "",
    legalName: "",
    email: "",
    phone: "",
    mobile: "",
    website: "",
    address: "",
    logoUrl: "",
    primaryColor: demoSignatureProfile.data.primaryColor,
    accentColor: demoSignatureProfile.data.accentColor,
    textColor: demoSignatureProfile.data.textColor,
  };
}

export function createProfileId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `profile-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

export function createProfileDraft(
  profileName: string,
  templateId: SignatureTemplateId,
  data: SignatureData,
): SignatureProfileDraft {
  return {
    name: profileName,
    templateId,
    data: cloneSignatureData(data),
  };
}

export function draftFromProfile(profile: SignatureProfile): SignatureProfileDraft {
  return createProfileDraft(profile.name, profile.templateId, profile.data);
}

export function createBlankProfileDraft(profileName: string): SignatureProfileDraft {
  return createProfileDraft(
    profileName,
    demoSignatureProfile.templateId,
    createEmptySignatureData(),
  );
}

export function snapshotProfile(
  id: string,
  draft: SignatureProfileDraft,
): SignatureProfile {
  return {
    id,
    name: normalizeProfileName(draft.name),
    templateId: draft.templateId,
    data: cloneSignatureData(draft.data),
    updatedAt: new Date().toISOString(),
  };
}

export function normalizeProfileName(name: string): string {
  const trimmed = name.trim();

  return trimmed || "Perfil sin nombre";
}

export function createNextProfileName(profiles: SignatureProfile[]): string {
  return `Perfil ${profiles.length + 1}`;
}

export function createDuplicateProfileName(
  baseName: string,
  profiles: SignatureProfile[],
): string {
  const normalized = normalizeProfileName(baseName);
  const baseCopyName = `${normalized} copia`;
  const existingNames = new Set(profiles.map((profile) => profile.name));

  if (!existingNames.has(baseCopyName)) {
    return baseCopyName;
  }

  let index = 2;

  while (existingNames.has(`${baseCopyName} ${index}`)) {
    index += 1;
  }

  return `${baseCopyName} ${index}`;
}

export function isDraftEqualToProfile(
  draft: SignatureProfileDraft,
  profile: SignatureProfile | null,
): boolean {
  if (!profile) {
    return false;
  }

  if (
    normalizeProfileName(draft.name) !== profile.name ||
    draft.templateId !== profile.templateId
  ) {
    return false;
  }

  return signatureFieldKeys.every((key) => draft.data[key] === profile.data[key]);
}

export function hasMeaningfulDraftContent(draft: SignatureProfileDraft): boolean {
  if (draft.name.trim()) {
    return true;
  }

  return signatureFieldKeys.some((key) => draft.data[key].trim().length > 0);
}
