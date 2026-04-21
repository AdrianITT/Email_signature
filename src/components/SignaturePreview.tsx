import { SectionCard } from "./SectionCard";
import { TemplateRenderGuard } from "./TemplateRenderGuard";
import type {
  SignatureData,
  SignatureTemplateDefinition,
} from "../types/signature";
import type { SignatureValidationErrors } from "../utils/validation";
import type { MutableRefObject } from "react";

interface SignaturePreviewProps {
  template: SignatureTemplateDefinition;
  data: SignatureData;
  errors: SignatureValidationErrors;
  completedRequiredFields: number;
  previewRef: MutableRefObject<HTMLDivElement | null>;
}

export function SignaturePreview({
  template,
  data,
  errors,
  completedRequiredFields,
  previewRef,
}: SignaturePreviewProps) {
  const TemplateComponent = template.Component;
  const errorEntries = Object.entries(errors);
  const previewResetKey = [
    template.id,
    data.fullName,
    data.jobTitle,
    data.companyName,
    data.email,
    data.logoUrl,
    data.primaryColor,
    data.accentColor,
    data.textColor,
  ].join("|");

  return (
    <SectionCard
      title="Preview"
      description="Vista en vivo de la firma final con colores, logo y textos reales del formulario."
    >
      <div className="preview-panel">
        <div className="preview-panel__toolbar">
          <span>{template.name}</span>
          <strong>{completedRequiredFields}/10 campos clave completos</strong>
        </div>

        {errorEntries.length > 0 ? (
          <div className="preview-panel__notice">
            <p>
              La preview ya responde a todos los cambios, pero aun hay campos
              por ajustar:
            </p>
            <ul>
              {errorEntries.map(([field, message]) => (
                <li key={field}>{message}</li>
              ))}
            </ul>
          </div>
        ) : null}

        <div ref={previewRef} className="preview-panel__canvas">
          <TemplateRenderGuard
            title="No se pudo renderizar la firma"
            message="La vista previa encontro un error. Ajusta la plantilla o los datos y la preview intentara recuperarse."
            resetKey={previewResetKey}
          >
            <TemplateComponent data={data} />
          </TemplateRenderGuard>
        </div>
      </div>
    </SectionCard>
  );
}
