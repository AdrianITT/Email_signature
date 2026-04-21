import { useState } from "react";
import { SectionCard } from "./SectionCard";
import { TemplateSelector } from "./TemplateSelector";
import type {
  SignatureData,
  SignatureFieldKey,
  SignatureTemplateDefinition,
  SignatureTemplateId,
} from "../types/signature";
import type { SignatureValidationErrors } from "../utils/validation";

interface SignatureFormProps {
  data: SignatureData;
  errors: SignatureValidationErrors;
  onChange: (field: SignatureFieldKey, value: string) => void;
  templates: SignatureTemplateDefinition[];
  selectedTemplateId: SignatureTemplateId;
  onTemplateChange: (templateId: SignatureTemplateId) => void;
}

type FieldDefinition = {
  key: SignatureFieldKey;
  label: string;
  placeholder: string;
  helper: string;
  type?: "text" | "email" | "tel" | "url" | "textarea" | "color";
  required?: boolean;
};

type FieldGroupId = "profile" | "contact" | "brand" | "template";

const fieldGroups: Array<{
  id: FieldGroupId;
  title: string;
  fields: FieldDefinition[];
}> = [
  {
    id: "profile",
    title: "Perfil",
    fields: [
      {
        key: "fullName",
        label: "Nombre completo",
        placeholder: "Ej. Alexandra Ruiz",
        helper: "Es el texto con mayor jerarquia en la firma.",
        required: true,
      },
      {
        key: "jobTitle",
        label: "Puesto",
        placeholder: "Ej. Directora Comercial",
        helper: "Usa el cargo principal de la persona.",
        required: true,
      },
      {
        key: "department",
        label: "Departamento o area",
        placeholder: "Ej. Desarrollo de Negocio",
        helper: "Ayuda a contextualizar el rol cuando aplica.",
      },
      {
        key: "companyName",
        label: "Empresa",
        placeholder: "Ej. Firma Studio",
        helper: "Nombre comercial visible en la firma.",
        required: true,
      },
      {
        key: "legalName",
        label: "Razon social",
        placeholder: "Ej. Firma Studio Mexico, S. de R.L. de C.V.",
        helper: "Se muestra como linea secundaria en la preview.",
        required: true,
      },
    ],
  },
  {
    id: "contact",
    title: "Contacto",
    fields: [
      {
        key: "email",
        label: "Correo",
        placeholder: "nombre@empresa.com",
        helper: "Se usara como enlace de correo en la preview.",
        type: "email",
        required: true,
      },
      {
        key: "phone",
        label: "Telefono",
        placeholder: "+52 000 000 0000",
        helper: "Telefono principal de oficina o conmutador.",
        type: "tel",
        required: true,
      },
      {
        key: "mobile",
        label: "Celular",
        placeholder: "+52 000 000 0000",
        helper: "Opcional, ideal para contacto directo.",
        type: "tel",
      },
      {
        key: "website",
        label: "Sitio web",
        placeholder: "empresa.com",
        helper: "Acepta dominio simple o URL completa.",
        type: "url",
        required: true,
      },
      {
        key: "address",
        label: "Direccion opcional",
        placeholder: "Ej. Blvd. Agua Caliente 4558, Tijuana, Baja California",
        helper: "Puedes dejarla vacia si no la quieres mostrar.",
        type: "textarea",
      },
    ],
  },
  {
    id: "brand",
    title: "Marca",
    fields: [
      {
        key: "logoUrl",
        label: "Logo",
        placeholder: "https://...",
        helper:
          "Si no hay logo valido, la preview muestra un bloque con iniciales.",
        type: "url",
      },
    ],
  },
  {
    id: "template",
    title: "Plantilla / Estilo",
    fields: [
      {
        key: "primaryColor",
        label: "Color principal",
        placeholder: "#173250",
        helper: "Se usa en el nombre y la identidad principal.",
        type: "color",
        required: true,
      },
      {
        key: "accentColor",
        label: "Color de acento",
        placeholder: "#a65a2a",
        helper: "Aporta contraste a detalles y linea inferior.",
        type: "color",
        required: true,
      },
      {
        key: "textColor",
        label: "Color de texto",
        placeholder: "#10233d",
        helper: "Define la lectura principal en la preview.",
        type: "color",
        required: true,
      },
    ],
  },
];

function renderField(
  field: FieldDefinition,
  data: SignatureData,
  errors: SignatureValidationErrors,
  onChange: (field: SignatureFieldKey, value: string) => void,
) {
  const error = errors[field.key];
  const currentValue = data[field.key];

  if (field.type === "textarea") {
    return (
      <label key={field.key} className="signature-form__field">
        <span>
          {field.label}
          {field.required ? " *" : ""}
        </span>
        <textarea
          rows={3}
          value={currentValue}
          placeholder={field.placeholder}
          onChange={(event) => onChange(field.key, event.currentTarget.value)}
        />
        <small>{field.helper}</small>
        {error ? <p className="signature-form__error">{error}</p> : null}
      </label>
    );
  }

  if (field.type === "color") {
    const colorValue =
      /^#[0-9a-f]{6}$/i.test(currentValue) ? currentValue : "#173250";

    return (
      <label key={field.key} className="signature-form__field">
        <span>
          {field.label}
          {field.required ? " *" : ""}
        </span>
        <div className="signature-form__color-row">
          <input
            type="text"
            value={currentValue}
            placeholder={field.placeholder}
            onChange={(event) => onChange(field.key, event.currentTarget.value)}
          />
          <input
            aria-label={`${field.label} selector`}
            className="signature-form__color-picker"
            type="color"
            value={colorValue}
            onChange={(event) => onChange(field.key, event.currentTarget.value)}
          />
        </div>
        <small>{field.helper}</small>
        {error ? <p className="signature-form__error">{error}</p> : null}
      </label>
    );
  }

  return (
    <label key={field.key} className="signature-form__field">
      <span>
        {field.label}
        {field.required ? " *" : ""}
      </span>
      <input
        type={field.type ?? "text"}
        value={currentValue}
        placeholder={field.placeholder}
        onChange={(event) => onChange(field.key, event.currentTarget.value)}
      />
      <small>{field.helper}</small>
      {error ? <p className="signature-form__error">{error}</p> : null}
    </label>
  );
}

export function SignatureForm({
  data,
  errors,
  onChange,
  templates,
  selectedTemplateId,
  onTemplateChange,
}: SignatureFormProps) {
  const [activeGroupId, setActiveGroupId] = useState<FieldGroupId>("profile");
  const errorCount = Object.keys(errors).length;
  const activeGroup =
    fieldGroups.find((group) => group.id === activeGroupId) ?? fieldGroups[0];

  return (
    <SectionCard
      title="Editor de firma"
      description="Divide la captura por pasos cortos para que el formulario sea mas claro y no obligue a tanto scroll."
    >
      <div className="signature-form">
        <div className="signature-form__summary">
          <strong>
            {errorCount === 0
              ? "Todo listo para la preview"
              : `${errorCount} validaciones por revisar`}
          </strong>
          <span>
            La direccion y el celular son opcionales. El resto conviene
            completarlo para una firma corporativa solida.
          </span>
        </div>

        <div
          className="signature-form__tabs"
          role="tablist"
          aria-label="Secciones del formulario"
        >
          {fieldGroups.map((group) => {
            const isActive = group.id === activeGroupId;

            return (
              <button
                key={group.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`signature-form__tab${isActive ? " signature-form__tab--active" : ""}`}
                onClick={() => setActiveGroupId(group.id)}
              >
                {group.title}
              </button>
            );
          })}
        </div>

        <section
          className="signature-form__panel"
          role="tabpanel"
          aria-label={activeGroup.title}
        >
          <header className="signature-form__panel-header">
            <h3>{activeGroup.title}</h3>
            <p>
              {activeGroup.id === "profile"
                ? "Datos base de la persona y la empresa para que la firma se entienda rapido."
                : activeGroup.id === "contact"
                  ? "Canales de contacto visibles y faciles de revisar antes de exportar."
                  : activeGroup.id === "brand"
                    ? "Activos de marca que afectan como se ve la firma."
                    : "Plantilla y colores para ajustar el estilo sin tocar el contenido."}
            </p>
          </header>

          {activeGroup.id === "template" ? (
            <div className="signature-form__template-block">
              <TemplateSelector
                options={templates}
                selectedTemplateId={selectedTemplateId}
                onSelect={onTemplateChange}
                embedded
              />
            </div>
          ) : null}

          <div className="signature-form__grid">
            {activeGroup.fields.map((field) =>
              renderField(field, data, errors, onChange),
            )}
          </div>
        </section>
      </div>
    </SectionCard>
  );
}
