import { SectionCard } from "./SectionCard";
import type {
  SignatureTemplateDefinition,
  SignatureTemplateId,
} from "../types/signature";

interface TemplateSelectorProps {
  options: SignatureTemplateDefinition[];
  selectedTemplateId: SignatureTemplateId;
  onSelect: (templateId: SignatureTemplateId) => void;
  embedded?: boolean;
}

export function TemplateSelector({
  options,
  selectedTemplateId,
  onSelect,
  embedded = false,
}: TemplateSelectorProps) {
  const content = (
    <div className={`template-selector${embedded ? " template-selector--embedded" : ""}`}>
      {options.map((option) => {
        const isActive = option.id === selectedTemplateId;

        return (
          <button
            key={option.id}
            type="button"
            className={`template-option${isActive ? " template-option--active" : ""}`}
            onClick={() => onSelect(option.id)}
          >
            <span className="template-option__name">{option.name}</span>
            <span className="template-option__description">
              {option.description}
            </span>
          </button>
        );
      })}
    </div>
  );

  if (embedded) {
    return content;
  }

  return (
    <SectionCard
      title="Plantillas"
      description="La estructura ya es extensible y hoy parte con una variante corporativa."
    >
      {content}
    </SectionCard>
  );
}
