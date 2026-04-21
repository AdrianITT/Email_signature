import type {
  SignatureCustomTemplate,
  SignatureTemplateLibraryState,
  SignatureTemplatesExport,
} from "../types/signature";

const TEMPLATE_STORAGE_KEY = "firma.library.templates";

function sanitizeCustomTemplate(
  candidate: unknown,
): SignatureCustomTemplate | null {
  if (!candidate || typeof candidate !== "object") {
    return null;
  }

  const source = candidate as Partial<Record<keyof SignatureCustomTemplate, unknown>>;

  if (
    typeof source.id !== "string" ||
    !source.id.startsWith("custom:") ||
    typeof source.name !== "string" ||
    typeof source.description !== "string" ||
    typeof source.htmlTemplate !== "string"
  ) {
    return null;
  }

  return {
    id: source.id as `custom:${string}`,
    name: source.name.trim() || "Plantilla personalizada",
    description: source.description.trim() || "Plantilla HTML editable.",
    htmlTemplate: source.htmlTemplate,
    createdAt:
      typeof source.createdAt === "string" && source.createdAt.trim()
        ? source.createdAt
        : new Date().toISOString(),
    updatedAt:
      typeof source.updatedAt === "string" && source.updatedAt.trim()
        ? source.updatedAt
        : new Date().toISOString(),
  };
}

export function loadTemplateLibrary(): SignatureTemplateLibraryState {
  if (typeof window === "undefined") {
    return { version: 1, customTemplates: [] };
  }

  const raw = window.localStorage.getItem(TEMPLATE_STORAGE_KEY);

  if (!raw) {
    return { version: 1, customTemplates: [] };
  }

  try {
    const parsed = JSON.parse(raw) as {
      customTemplates?: unknown;
      templates?: unknown;
    };
    const source = Array.isArray(parsed.customTemplates)
      ? parsed.customTemplates
      : Array.isArray(parsed.templates)
        ? parsed.templates
        : [];

    return {
      version: 1,
      customTemplates: source
        .map((template) => sanitizeCustomTemplate(template))
        .filter(
          (template): template is SignatureCustomTemplate => template !== null,
        ),
    };
  } catch {
    return { version: 1, customTemplates: [] };
  }
}

export function saveTemplateLibrary(state: SignatureTemplateLibraryState): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(TEMPLATE_STORAGE_KEY, JSON.stringify(state));
}

export function createTemplatesExportPayload(
  templates: SignatureCustomTemplate[],
): SignatureTemplatesExport {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    templates,
  };
}

export function parseTemplatesImport(raw: string): SignatureCustomTemplate[] {
  const parsed = JSON.parse(raw) as
    | SignatureTemplatesExport
    | SignatureCustomTemplate[]
    | { templates?: unknown };
  const source = Array.isArray(parsed)
    ? parsed
    : Array.isArray(parsed.templates)
      ? parsed.templates
      : [];
  const templates = source
    .map((template) => sanitizeCustomTemplate(template))
    .filter((template): template is SignatureCustomTemplate => template !== null);

  if (templates.length === 0) {
    throw new Error("El archivo no contiene plantillas personalizadas validas.");
  }

  return templates;
}
