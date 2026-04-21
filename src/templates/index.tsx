import { CorporateClassicTemplate } from "./corporateClassicTemplate";
import { CompactTemplate } from "./compactTemplate";
import { CustomHtmlTemplate } from "./customHtmlTemplate";
import { ModernTemplate } from "./modernTemplate";
import {
  compactHtmlTemplate,
  corporateClassicHtmlTemplate,
  modernHtmlTemplate,
} from "./templateHtml";
import type {
  SignatureCustomTemplate,
  SignatureTemplateProps,
  SignatureTemplateDefinition,
  SignatureTemplateId,
} from "../types/signature";

export const builtinSignatureTemplates: SignatureTemplateDefinition[] = [
  {
    id: "corporate-classic",
    name: "Corporativa clasica",
    description: "Logo a la izquierda y datos jerarquizados a la derecha.",
    kind: "builtin",
    editable: false,
    htmlTemplate: corporateClassicHtmlTemplate,
    Component: CorporateClassicTemplate,
  },
  {
    id: "compact",
    name: "Compacta",
    description: "Version mas breve para firmas con menos altura visual.",
    kind: "builtin",
    editable: false,
    htmlTemplate: compactHtmlTemplate,
    Component: CompactTemplate,
  },
  {
    id: "modern",
    name: "Moderna",
    description: "Composicion con bloque lateral y lectura mas contemporanea.",
    kind: "builtin",
    editable: false,
    htmlTemplate: modernHtmlTemplate,
    Component: ModernTemplate,
  },
];

export function buildSignatureTemplates(
  customTemplates: SignatureCustomTemplate[],
): SignatureTemplateDefinition[] {
  const customDefinitions = customTemplates.map((template) => ({
    id: template.id,
    name: template.name,
    description: template.description,
    kind: "custom" as const,
    editable: true,
    htmlTemplate: template.htmlTemplate,
    Component: ({ data }: SignatureTemplateProps) => (
      <CustomHtmlTemplate data={data} htmlTemplate={template.htmlTemplate} />
    ),
  }));

  return [...builtinSignatureTemplates, ...customDefinitions];
}

export function getSignatureTemplate(
  templates: SignatureTemplateDefinition[],
  id: SignatureTemplateId,
) {
  return templates.find((template) => template.id === id) ?? templates[0];
}
