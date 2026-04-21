import type {
  SignatureCustomTemplate,
  SignatureCustomTemplateDraft,
  SignatureTemplateDefinition,
  SignatureTemplateId,
} from "../types/signature";
import { baseCustomHtmlTemplate } from "../templates/templateHtml";

export function createCustomTemplateId(): `custom:${string}` {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `custom:${crypto.randomUUID()}`;
  }

  return `custom:${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

export function createBlankCustomTemplateDraft(): SignatureCustomTemplateDraft {
  return {
    id: null,
    name: "Nueva plantilla personalizada",
    description: "Plantilla HTML editable por el usuario.",
    htmlTemplate: baseCustomHtmlTemplate,
  };
}

export function createDraftFromTemplate(
  template: SignatureTemplateDefinition,
): SignatureCustomTemplateDraft {
  const isCustomTemplate = template.kind === "custom";

  return {
    id: null,
    name: isCustomTemplate ? `${template.name} copia` : `${template.name} personalizada`,
    description: template.description,
    htmlTemplate: template.htmlTemplate,
  };
}

export function snapshotCustomTemplate(
  draft: SignatureCustomTemplateDraft,
): SignatureCustomTemplate {
  const now = new Date().toISOString();

  return {
    id: draft.id ?? createCustomTemplateId(),
    name: draft.name.trim() || "Plantilla personalizada",
    description: draft.description.trim() || "Plantilla HTML editable.",
    htmlTemplate: draft.htmlTemplate.trim(),
    createdAt: now,
    updatedAt: now,
  };
}

export function updateCustomTemplate(
  current: SignatureCustomTemplate,
  draft: SignatureCustomTemplateDraft,
): SignatureCustomTemplate {
  return {
    ...current,
    name: draft.name.trim() || current.name,
    description: draft.description.trim() || current.description,
    htmlTemplate: draft.htmlTemplate.trim(),
    updatedAt: new Date().toISOString(),
  };
}

export function isCustomTemplateId(
  templateId: SignatureTemplateId,
): templateId is `custom:${string}` {
  return templateId.startsWith("custom:");
}

export function isTemplateDraftDirty(
  draft: SignatureCustomTemplateDraft | null,
  template: SignatureCustomTemplate | null,
): boolean {
  if (!draft) {
    return false;
  }

  if (!template) {
    return (
      draft.name.trim().length > 0 ||
      draft.description.trim().length > 0 ||
      draft.htmlTemplate.trim().length > 0
    );
  }

  return (
    draft.name !== template.name ||
    draft.description !== template.description ||
    draft.htmlTemplate !== template.htmlTemplate
  );
}
