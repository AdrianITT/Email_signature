import { memo, useEffect, useMemo, useState, type ChangeEvent } from "react";
import { SectionCard } from "./SectionCard";
import { TemplateRenderGuard } from "./TemplateRenderGuard";
import type {
  SignatureCustomTemplate,
  SignatureCustomTemplateDraft,
  SignatureData,
  SignatureTemplateDefinition,
  SignatureTemplateId,
} from "../types/signature";
import { isTemplateDraftDirty } from "../utils/templates";
import { CustomHtmlTemplate } from "../templates/customHtmlTemplate";
import { templatePlaceholderReference } from "../templates/templateHtml";

interface TemplateManagerProps {
  templates: SignatureTemplateDefinition[];
  customTemplates: SignatureCustomTemplate[];
  activeTemplateId: SignatureTemplateId;
  previewData: SignatureData;
  onSelectTemplate: (templateId: SignatureTemplateId) => void;
  onSaveTemplate: (
    draft: SignatureCustomTemplateDraft,
  ) => SignatureCustomTemplate;
  onDeleteTemplate: (templateId: SignatureTemplateId) => void;
  onCreateDraft: () => SignatureCustomTemplateDraft;
  onDuplicateTemplate: (
    templateId: SignatureTemplateId,
  ) => SignatureCustomTemplateDraft;
  onImportTemplates: (file: File) => Promise<void>;
  onExportTemplates: () => void;
}

type EditorActionMode = "create" | "duplicate" | "edit";
type EditorSectionTab = "details" | "html" | "variables";

const TemplateEditorPreview = memo(function TemplateEditorPreview({
  data,
  htmlTemplate,
}: {
  data: SignatureData;
  htmlTemplate: string;
}) {
  return <CustomHtmlTemplate data={data} htmlTemplate={htmlTemplate} />;
});

export function TemplateManager({
  templates,
  customTemplates,
  activeTemplateId,
  previewData,
  onSelectTemplate,
  onSaveTemplate,
  onDeleteTemplate,
  onCreateDraft,
  onDuplicateTemplate,
  onImportTemplates,
  onExportTemplates,
}: TemplateManagerProps) {
  const [focusedTemplateId, setFocusedTemplateId] =
    useState<SignatureTemplateId>(activeTemplateId);
  const [editorDraft, setEditorDraft] =
    useState<SignatureCustomTemplateDraft | null>(null);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error" | "info";
    message: string;
  } | null>(null);
  const [editorActionMode, setEditorActionMode] =
    useState<EditorActionMode>("create");
  const [editorSectionTab, setEditorSectionTab] =
    useState<EditorSectionTab>("details");

  const focusedTemplate =
    templates.find((template) => template.id === focusedTemplateId) ?? templates[0];
  const editingTemplate = useMemo(
    () =>
      editorDraft?.id
        ? customTemplates.find((template) => template.id === editorDraft.id) ?? null
        : null,
    [customTemplates, editorDraft],
  );
  const editorDirty = isTemplateDraftDirty(editorDraft, editingTemplate);

  useEffect(() => {
    setFocusedTemplateId((current) =>
      templates.some((template) => template.id === current)
        ? current
        : activeTemplateId,
    );
  }, [templates, activeTemplateId]);

  useEffect(() => {
    if (!feedback) {
      return undefined;
    }

    const timeout = window.setTimeout(() => setFeedback(null), 3500);

    return () => window.clearTimeout(timeout);
  }, [feedback]);

  function confirmDiscardChanges(): boolean {
    if (!editorDirty) {
      return true;
    }

    return window.confirm(
      "Hay cambios sin guardar en la plantilla. Si continuas, se perderan.",
    );
  }

  function handleFocusTemplate(templateId: SignatureTemplateId) {
    if (!confirmDiscardChanges()) {
      return;
    }

    setFocusedTemplateId(templateId);
  }

  function handleCreateTemplate() {
    if (!confirmDiscardChanges()) {
      return;
    }

    setEditorActionMode("create");
    setEditorSectionTab("details");
    setEditorDraft(onCreateDraft());
    setFeedback({
      tone: "info",
      message: "Nueva plantilla lista para editar.",
    });
  }

  function handleDuplicateTemplate() {
    if (!confirmDiscardChanges()) {
      return;
    }

    setEditorActionMode("duplicate");
    setEditorSectionTab("details");
    setEditorDraft(onDuplicateTemplate(focusedTemplate.id));
    setFeedback({
      tone: "info",
      message: `Tomando "${focusedTemplate.name}" como base editable.`,
    });
  }

  function handleEditTemplate() {
    setEditorActionMode("edit");

    if (focusedTemplate.kind !== "custom") {
      setFeedback({
        tone: "info",
        message:
          "Las plantillas predefinidas no se editan directo. Duplicala como base personalizada.",
      });
      return;
    }

    if (!confirmDiscardChanges()) {
      return;
    }

    setEditorSectionTab("details");
    setEditorDraft({
      id: focusedTemplate.id as `custom:${string}`,
      name: focusedTemplate.name,
      description: focusedTemplate.description,
      htmlTemplate: focusedTemplate.htmlTemplate,
    });
  }

  function handleActionModeChange(mode: EditorActionMode) {
    if (mode === "create") {
      handleCreateTemplate();
      return;
    }

    if (mode === "duplicate") {
      handleDuplicateTemplate();
      return;
    }

    handleEditTemplate();
  }

  function handleDeleteTemplate() {
    if (focusedTemplate.kind !== "custom") {
      return;
    }

    const confirmed = window.confirm(
      `Se eliminara la plantilla "${focusedTemplate.name}". Esta accion no se puede deshacer.`,
    );

    if (!confirmed) {
      return;
    }

    onDeleteTemplate(focusedTemplate.id);
    setEditorDraft((current) =>
      current?.id === focusedTemplate.id ? null : current,
    );
    setFocusedTemplateId(activeTemplateId);
  }

  function handleSaveEditor() {
    if (!editorDraft) {
      return;
    }

    if (!editorDraft.name.trim()) {
      setFeedback({
        tone: "error",
        message: "La plantilla necesita un nombre para guardarse.",
      });
      return;
    }

    if (!editorDraft.htmlTemplate.trim()) {
      setFeedback({
        tone: "error",
        message: "Agrega HTML en la plantilla antes de guardarla.",
      });
      return;
    }

    const savedTemplate = onSaveTemplate(editorDraft);

    setFocusedTemplateId(savedTemplate.id);
    onSelectTemplate(savedTemplate.id);
    setEditorDraft({
      id: savedTemplate.id,
      name: savedTemplate.name,
      description: savedTemplate.description,
      htmlTemplate: savedTemplate.htmlTemplate,
    });
    setFeedback({
      tone: "success",
      message: `Plantilla "${savedTemplate.name}" guardada y activada en este perfil.`,
    });
  }

  function handleCloseEditor() {
    if (!confirmDiscardChanges()) {
      return;
    }

    setEditorDraft(null);
  }

  async function handleImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];

    if (!file) {
      return;
    }

    await onImportTemplates(file);
    event.currentTarget.value = "";
  }

  const QuickPreviewComponent = focusedTemplate.Component;
  const editorModeLabel = editorDraft
    ? editorDraft.id
      ? "Editando"
      : "Nuevo borrador"
    : "Sin editor";
  const actionTabs: Array<{
    mode: EditorActionMode;
    label: string;
    title: string;
    description: string;
  }> = [
    {
      mode: "create",
      label: "Crear",
      title: "Crear una plantilla nueva",
      description: "Empieza desde cero con una base limpia.",
    },
    {
      mode: "duplicate",
      label: "Duplicar",
      title: "Duplicar la plantilla seleccionada",
      description: "Usa la plantilla seleccionada arriba como base.",
    },
    {
      mode: "edit",
      label: "Editar",
      title: "Editar una plantilla guardada",
      description: "Abre una plantilla personalizada para seguir ajustandola.",
    },
  ];
  const selectedActionTab =
    actionTabs.find((tab) => tab.mode === editorActionMode) ?? actionTabs[0];
  const editorPreviewResetKey = [
    editorDraft?.id ?? "new",
    editorDraft?.htmlTemplate ?? "",
  ].join("|");
  const editorSectionTabs: Array<{
    key: EditorSectionTab;
    label: string;
  }> = [
    { key: "details", label: "Datos" },
    { key: "html", label: "HTML" },
    { key: "variables", label: "Variables" },
  ];

  return (
    <SectionCard
      title="Administrador de plantillas"
      description="Gestiona plantillas predefinidas y crea versiones personalizadas sin tocar la logica del perfil."
    >
      <div className="template-manager">
        <div className="template-manager__topbar">
          <div className="template-manager__actions">
            <button
              type="button"
              className="button button--primary"
              onClick={() => onSelectTemplate(focusedTemplate.id)}
            >
              Usar en este perfil
            </button>
            <button
              type="button"
              className="button button--soft-primary"
              onClick={handleDuplicateTemplate}
            >
              Duplicar plantilla
            </button>
            <button
              type="button"
              className="button button--subtle"
              onClick={handleCreateTemplate}
            >
              Crear plantilla
            </button>
            <button
              type="button"
              className="button button--subtle"
              onClick={handleEditTemplate}
            >
              Editar plantilla
            </button>
            <button
              type="button"
              className="button button--danger"
              onClick={handleDeleteTemplate}
              disabled={focusedTemplate.kind !== "custom"}
            >
              Eliminar
            </button>
          </div>

          <div className="template-manager__io">
            <label className="profile-manager__file-action">
              Importar JSON
              <input
                type="file"
                accept="application/json,.json"
                onChange={handleImport}
              />
            </label>
            <button
              type="button"
              className="button button--subtle"
              onClick={onExportTemplates}
            >
              Exportar JSON
            </button>
          </div>
        </div>

        {feedback ? (
          <div
            className={`template-manager__feedback template-manager__feedback--${feedback.tone}`}
          >
            {feedback.message}
          </div>
        ) : null}

        <div className="template-manager__grid">
          <div className="template-manager__list">
            {templates.map((template) => {
              const isFocused = template.id === focusedTemplate.id;
              const isActive = template.id === activeTemplateId;

              return (
                <button
                  key={template.id}
                  type="button"
                  className={`template-manager__item${isFocused ? " template-manager__item--focused" : ""}`}
                  onClick={() => handleFocusTemplate(template.id)}
                >
                  <div className="template-manager__item-head">
                    <strong>{template.name}</strong>
                    <div className="template-manager__badges">
                      <span>
                        {template.kind === "builtin"
                          ? "Predefinida"
                          : "Personalizada"}
                      </span>
                      {isActive ? <span>Activa</span> : null}
                    </div>
                  </div>
                  <p>{template.description}</p>
                </button>
              );
            })}
          </div>

          <div className="template-manager__detail">
            <div className="template-manager__summary">
              <div>
                <p className="template-manager__eyebrow">Vista rapida</p>
                <h3>{focusedTemplate.name}</h3>
                <p>{focusedTemplate.description}</p>
              </div>
              <div className="template-manager__summary-badges">
                <span>
                  {focusedTemplate.kind === "builtin"
                    ? "Predefinida"
                    : "Personalizada"}
                </span>
                {focusedTemplate.id === activeTemplateId ? <span>Activa</span> : null}
              </div>
            </div>

            <div className="template-manager__preview">
              <QuickPreviewComponent data={previewData} />
            </div>
          </div>
        </div>

        <div className="template-manager__editor">
          <div className="template-manager__editor-head">
            <div>
              <p className="template-manager__eyebrow">Plantilla personalizada</p>
              <h3>
                {editorDraft
                  ? editorDraft.id
                    ? "Edita tu plantilla"
                    : "Crea tu plantilla"
                  : "Plantilla personalizada"}
              </h3>
              <p>Elige una base, ajusta el contenido y guarda cuando este lista.</p>
            </div>
            <div className="template-manager__editor-head-side">
              <span className="template-manager__mode-pill">{editorModeLabel}</span>
              {editorDirty ? (
                <span className="template-manager__dirty">Cambios sin guardar</span>
              ) : null}
            </div>
          </div>

          <div className="template-manager__guide">
            <span>1. Elige base</span>
            <span>2. Personaliza</span>
            <span>3. Guarda y usa</span>
          </div>

          {editorDraft ? (
            <div className="template-manager__editor-body">
              <div className="template-manager__composer-toolbar">
                <div
                  className="template-manager__mode-tabs"
                  role="tablist"
                  aria-label="Acciones del editor"
                >
                  {actionTabs.map((tab) => (
                    <button
                      key={tab.mode}
                      type="button"
                      role="tab"
                      aria-selected={editorActionMode === tab.mode}
                      className={`template-manager__mode-tab${editorActionMode === tab.mode ? " template-manager__mode-tab--active" : ""}`}
                      onClick={() => handleActionModeChange(tab.mode)}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                <p className="template-manager__composer-note">
                  {editorActionMode === "create"
                    ? "Empieza desde cero."
                    : editorActionMode === "duplicate"
                      ? 'Selecciona una plantilla arriba y usa "Duplicar" como base.'
                      : "Primero elige una plantilla personalizada en la lista superior."}
                </p>
              </div>

              <div className="template-manager__section-tabs" role="tablist" aria-label="Secciones del editor">
                {editorSectionTabs.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={editorSectionTab === tab.key}
                    className={`template-manager__section-tab${editorSectionTab === tab.key ? " template-manager__section-tab--active" : ""}`}
                    onClick={() => setEditorSectionTab(tab.key)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="template-manager__editor-stack">
                {editorSectionTab === "details" ? (
                  <div className="template-manager__editor-panel">
                    <div className="template-manager__panel-head">
                      <p className="template-manager__eyebrow">Datos basicos</p>
                      <strong>Asi identificas tu plantilla despues</strong>
                    </div>

                    <label className="signature-form__field">
                      <span>Nombre visible</span>
                      <input
                        type="text"
                        value={editorDraft.name ?? ""}
                        autoComplete="off"
                        onChange={(event) => {
                          const nextName = event.currentTarget.value;

                          setEditorDraft((current) =>
                            current ? { ...current, name: nextName } : current,
                          );
                        }}
                      />
                    </label>

                    <label className="signature-form__field">
                      <span>Descripcion corta</span>
                      <input
                        type="text"
                        value={editorDraft.description ?? ""}
                        autoComplete="off"
                        onChange={(event) => {
                          const nextDescription = event.currentTarget.value;

                          setEditorDraft((current) =>
                            current
                              ? {
                                  ...current,
                                  description: nextDescription,
                                }
                              : current,
                          );
                        }}
                      />
                    </label>
                  </div>
                ) : null}

                {editorSectionTab === "html" ? (
                  <div className="template-manager__editor-panel">
                    <div className="template-manager__panel-head">
                      <p className="template-manager__eyebrow">Contenido</p>
                      <strong>Edita la estructura visual de la firma</strong>
                    </div>

                    <label className="signature-form__field">
                      <span>HTML de la firma</span>
                      <textarea
                        className="template-manager__html-editor"
                        rows={14}
                        value={editorDraft.htmlTemplate}
                        onChange={(event) => {
                          const nextHtmlTemplate = event.currentTarget.value;

                          setEditorDraft((current) =>
                            current
                              ? {
                                  ...current,
                                  htmlTemplate: nextHtmlTemplate,
                                }
                              : current,
                          );
                        }}
                      />
                      <small>
                        Puedes pegar o ajustar HTML con estilos inline. Los datos
                        del formulario entran con variables como{" "}
                        {templatePlaceholderReference.slice(0, 6).join(", ")}.
                      </small>
                    </label>
                  </div>
                ) : null}

                {editorSectionTab === "variables" ? (
                  <div className="template-manager__editor-panel">
                    <div className="template-manager__panel-head">
                      <p className="template-manager__eyebrow">
                        Variables disponibles
                      </p>
                      <strong>Inserta estos datos dentro de tu HTML</strong>
                    </div>
                    <div className="template-manager__placeholder-list">
                      {templatePlaceholderReference.map((placeholder) => (
                        <span key={placeholder}>{placeholder}</span>
                      ))}
                    </div>
                  </div>
                ) : null}

                <div className="template-manager__editor-panel template-manager__editor-panel--preview">
                  <div className="template-manager__editor-preview-head">
                    <p className="template-manager__eyebrow">Vista previa</p>
                    <strong>Resultado en vivo</strong>
                    <p>
                      La firma se actualiza con los datos actuales del formulario.
                    </p>
                  </div>
                  <div className="template-manager__editor-preview-canvas">
                    <TemplateRenderGuard
                      title="No se pudo mostrar la vista previa"
                      message="La plantilla tiene un error de render. Revisa el HTML o vuelve a la ultima version guardada."
                      resetKey={editorPreviewResetKey}
                    >
                      <TemplateEditorPreview
                        data={previewData}
                        htmlTemplate={editorDraft.htmlTemplate}
                      />
                    </TemplateRenderGuard>
                  </div>
                </div>
              </div>

              <div className="template-manager__editor-actions">
                <button
                  type="button"
                  className="button button--primary"
                  onClick={handleSaveEditor}
                >
                  Guardar
                </button>
                <button
                  type="button"
                  className="button button--subtle"
                  onClick={handleCloseEditor}
                >
                  Cerrar editor
                </button>
              </div>
            </div>
          ) : (
            <div className="template-manager__empty-editor">
              <div className="template-manager__empty-intro">
                <p>
                  Elige como quieres empezar. Solo se muestra una opcion a la vez
                  para que sea mas claro.
                </p>
                <small>
                  Consejo rapido: las predefinidas se duplican; las personalizadas
                  si se pueden editar.
                </small>
              </div>

              <div className="template-manager__empty-selector">
                <div
                  className="template-manager__mode-tabs"
                  role="tablist"
                  aria-label="Formas de empezar"
                >
                  {actionTabs.map((tab) => (
                    <button
                      key={tab.mode}
                      type="button"
                      role="tab"
                      aria-selected={editorActionMode === tab.mode}
                      className={`template-manager__mode-tab${editorActionMode === tab.mode ? " template-manager__mode-tab--active" : ""}`}
                      onClick={() => setEditorActionMode(tab.mode)}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="template-manager__start-panel">
                  <div className="template-manager__start-panel-copy">
                    <p className="template-manager__eyebrow">Accion seleccionada</p>
                    <strong>{selectedActionTab.title}</strong>
                    <p>{selectedActionTab.description}</p>
                  </div>
                  <button
                    type="button"
                    className="button button--primary"
                    onClick={() => handleActionModeChange(selectedActionTab.mode)}
                  >
                    {selectedActionTab.mode === "create"
                      ? "Crear ahora"
                      : selectedActionTab.mode === "duplicate"
                        ? "Duplicar base"
                        : "Editar ahora"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </SectionCard>
  );
}
