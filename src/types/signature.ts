import type { ComponentType } from "react";

export const signatureFieldKeys = [
  "fullName",
  "jobTitle",
  "department",
  "companyName",
  "legalName",
  "email",
  "phone",
  "mobile",
  "website",
  "address",
  "logoUrl",
  "primaryColor",
  "accentColor",
  "textColor",
] as const;

export type SignatureFieldKey = (typeof signatureFieldKeys)[number];
export type BuiltinSignatureTemplateId =
  | "corporate-classic"
  | "compact"
  | "modern";
export type CustomSignatureTemplateId = `custom:${string}`;
export type SignatureTemplateId =
  | BuiltinSignatureTemplateId
  | CustomSignatureTemplateId;
export type SignatureTemplateKind = "builtin" | "custom";

export interface SignatureData {
  fullName: string;
  jobTitle: string;
  department: string;
  companyName: string;
  legalName: string;
  companyTagline?: string;
  email: string;
  phone: string;
  mobile: string;
  website: string;
  address: string;
  officeLocation?: string;
  logoUrl: string;
  primaryColor: string;
  accentColor: string;
  textColor: string;
}

export interface SignatureProfile {
  id: string;
  name: string;
  templateId: SignatureTemplateId;
  data: SignatureData;
  updatedAt: string;
}

export interface SignatureProfileDraft {
  name: string;
  templateId: SignatureTemplateId;
  data: SignatureData;
}

export interface SignatureWorkspaceState {
  profiles: SignatureProfile[];
  lastUsedProfileId: string | null;
}

export interface SignatureProfilesExport {
  version: 1;
  exportedAt: string;
  lastUsedProfileId: string | null;
  profiles: SignatureProfile[];
}

export interface SignatureTemplateProps {
  data: SignatureData;
}

export interface SignatureTemplateDefinition {
  id: SignatureTemplateId;
  name: string;
  description: string;
  kind: SignatureTemplateKind;
  editable: boolean;
  htmlTemplate: string;
  Component: ComponentType<SignatureTemplateProps>;
}

export interface SignatureCustomTemplate {
  id: CustomSignatureTemplateId;
  name: string;
  description: string;
  htmlTemplate: string;
  createdAt: string;
  updatedAt: string;
}

export interface SignatureCustomTemplateDraft {
  id: CustomSignatureTemplateId | null;
  name: string;
  description: string;
  htmlTemplate: string;
}

export interface SignatureTemplateLibraryState {
  version: 1;
  customTemplates: SignatureCustomTemplate[];
}

export interface SignatureTemplatesExport {
  version: 1;
  exportedAt: string;
  templates: SignatureCustomTemplate[];
}
