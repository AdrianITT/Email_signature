import { useEffect, useRef, useState } from "react";
import "./App.css";
import { EditorActionBar } from "./components/EditorActionBar";
import { HelpModal } from "./components/HelpModal";
import { ProfileManager } from "./components/ProfileManager";
import { SignatureForm } from "./components/SignatureForm";
import { SignaturePreview } from "./components/SignaturePreview";
import { TemplateManager } from "./components/TemplateManager";
import {
  createProfilesExportPayload,
  loadSignatureWorkspace,
  parseProfilesImport,
  saveSignatureWorkspace,
} from "./persistence/signatureStorage";
import {
  createTemplatesExportPayload,
  loadTemplateLibrary,
  parseTemplatesImport,
  saveTemplateLibrary,
} from "./persistence/templateStorage";
import { buildSignatureTemplates, getSignatureTemplate } from "./templates";
import type {
  SignatureCustomTemplate,
  SignatureCustomTemplateDraft,
  SignatureFieldKey,
  SignatureProfile,
  SignatureProfileDraft,
  SignatureTemplateId,
  SignatureTemplateLibraryState,
  SignatureWorkspaceState,
} from "./types/signature";
import {
  createBlankProfileDraft,
  createDuplicateProfileName,
  createNextProfileName,
  createProfileId,
  draftFromProfile,
  hasMeaningfulDraftContent,
  isDraftEqualToProfile,
  normalizeProfileName,
  snapshotProfile,
} from "./utils/profiles";
import { updateSignatureData } from "./utils/signature";
import {
  createBlankCustomTemplateDraft,
  createCustomTemplateId,
  createDraftFromTemplate,
  isCustomTemplateId,
  snapshotCustomTemplate,
  updateCustomTemplate,
} from "./utils/templates";
import {
  countCompletedRequiredFields,
  validateSignatureData,
} from "./utils/validation";

function createInitialEditorState() {
  const initialWorkspace = loadSignatureWorkspace();
  const initialProfile =
    initialWorkspace.profiles.find(
      (profile) => profile.id === initialWorkspace.lastUsedProfileId,
    ) ?? initialWorkspace.profiles[0];

  return {
    workspace: initialWorkspace,
    selectedProfileId: initialProfile?.id ?? null,
    draft: initialProfile
      ? draftFromProfile(initialProfile)
      : createBlankProfileDraft("Perfil 1"),
  };
}

function App() {
  const [initialEditorState] = useState(createInitialEditorState);
  const [workspace, setWorkspace] = useState<SignatureWorkspaceState>(
    initialEditorState.workspace,
  );
  const [selectedProfileId, setSelectedProfileId] = useState<string | null>(
    initialEditorState.selectedProfileId,
  );
  const [templateLibrary, setTemplateLibrary] = useState<SignatureTemplateLibraryState>(
    loadTemplateLibrary,
  );
  const [draft, setDraft] = useState<SignatureProfileDraft>(
    initialEditorState.draft,
  );
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error" | "info";
    message: string;
  } | null>(null);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const previewRef = useRef<HTMLDivElement | null>(null);
  const availableTemplates = buildSignatureTemplates(templateLibrary.customTemplates);
  const selectedProfile =
    workspace.profiles.find((profile) => profile.id === selectedProfileId) ?? null;
  const activeTemplate = getSignatureTemplate(availableTemplates, draft.templateId);
  const errors = validateSignatureData(draft.data);
  const completedRequiredFields = countCompletedRequiredFields(draft.data);
  const isDirty = !isDraftEqualToProfile(draft, selectedProfile);

  const workspaceProfileCount = workspace.profiles.length;

  useEffect(() => {
    saveSignatureWorkspace(workspace);
  }, [workspace]);

  useEffect(() => {
    saveTemplateLibrary(templateLibrary);
  }, [templateLibrary]);

  useEffect(() => {
    if (!feedback) {
      return undefined;
    }

    const timeout = window.setTimeout(() => {
      setFeedback(null);
    }, 3500);

    return () => window.clearTimeout(timeout);
  }, [feedback]);

  function handleFieldChange(field: SignatureFieldKey, value: string) {
    setDraft((current) => ({
      ...current,
      data: updateSignatureData(current.data, field, value),
    }));
  }

  function handleTemplateChange(templateId: SignatureProfile["templateId"]) {
    setDraft((current) => ({
      ...current,
      templateId,
    }));
  }

  function handleDraftNameChange(value: string) {
    setDraft((current) => ({
      ...current,
      name: value,
    }));
  }

  function handleSelectProfile(profileId: string) {
    const profile = workspace.profiles.find((item) => item.id === profileId);

    if (!profile) {
      return;
    }

    setSelectedProfileId(profile.id);
    setWorkspace((current) => ({
      ...current,
      lastUsedProfileId: profile.id,
    }));
    setDraft(draftFromProfile(profile));
  }

  function handleCreateProfile() {
    setSelectedProfileId(null);
    setDraft(createBlankProfileDraft(createNextProfileName(workspace.profiles)));
    setFeedback({
      tone: "info",
      message: "Nuevo perfil listo para capturar y guardar.",
    });
  }

  function handleSaveProfile() {
    const nextId = selectedProfileId ?? createProfileId();
    const savedProfile = snapshotProfile(nextId, {
      ...draft,
      name: normalizeProfileName(draft.name),
    });

    setWorkspace((current) => {
      const existingIndex = current.profiles.findIndex(
        (profile) => profile.id === nextId,
      );
      const profiles =
        existingIndex >= 0
          ? current.profiles.map((profile) =>
              profile.id === nextId ? savedProfile : profile,
            )
          : [...current.profiles, savedProfile];

      return {
        profiles,
        lastUsedProfileId: savedProfile.id,
      };
    });
    setSelectedProfileId(savedProfile.id);
    setDraft(draftFromProfile(savedProfile));
    setFeedback({
      tone: "success",
      message: `Perfil "${savedProfile.name}" guardado correctamente.`,
    });
  }

  function handleDuplicateProfile() {
    const sourceDraft =
      selectedProfile !== null ? draftFromProfile(selectedProfile) : draft;
    const duplicatedProfile = snapshotProfile(createProfileId(), {
      ...sourceDraft,
      name: createDuplicateProfileName(sourceDraft.name, workspace.profiles),
    });

    setWorkspace((current) => ({
      profiles: [...current.profiles, duplicatedProfile],
      lastUsedProfileId: duplicatedProfile.id,
    }));
    setSelectedProfileId(duplicatedProfile.id);
    setDraft(draftFromProfile(duplicatedProfile));
    setFeedback({
      tone: "success",
      message: `Perfil duplicado como "${duplicatedProfile.name}".`,
    });
  }

  function handleDeleteProfile() {
    if (!selectedProfile) {
      setDraft(createBlankProfileDraft(createNextProfileName(workspace.profiles)));
      setFeedback({
        tone: "info",
        message: "El borrador nuevo se limpio.",
      });
      return;
    }

    const remainingProfiles = workspace.profiles.filter(
      (profile) => profile.id !== selectedProfile.id,
    );
    const nextSelectedProfile = remainingProfiles[0] ?? null;

    setWorkspace({
      profiles: remainingProfiles,
      lastUsedProfileId: nextSelectedProfile?.id ?? null,
    });
    setSelectedProfileId(nextSelectedProfile?.id ?? null);
    setDraft(
      nextSelectedProfile
        ? draftFromProfile(nextSelectedProfile)
        : createBlankProfileDraft(createNextProfileName(remainingProfiles)),
    );
    setFeedback({
      tone: "success",
      message: `Perfil "${selectedProfile.name}" eliminado.`,
    });
  }

  async function handleImportProfiles(file: File) {
    try {
      const raw = await file.text();
      const parsed = parseProfilesImport(raw);
      const existingIds = new Set(workspace.profiles.map((profile) => profile.id));
      const importedProfiles = parsed.profiles.map((profile) => {
        if (!existingIds.has(profile.id)) {
          existingIds.add(profile.id);
          return profile;
        }

        const profileWithNewId = {
          ...profile,
          id: createProfileId(),
          updatedAt: new Date().toISOString(),
        };

        existingIds.add(profileWithNewId.id);
        return profileWithNewId;
      });
      const firstImportedProfile = importedProfiles[0];

      setWorkspace((current) => ({
        profiles: [...current.profiles, ...importedProfiles],
        lastUsedProfileId: firstImportedProfile.id,
      }));
      setSelectedProfileId(firstImportedProfile.id);
      setDraft(draftFromProfile(firstImportedProfile));
      setFeedback({
        tone: "success",
        message: `${importedProfiles.length} perfiles importados correctamente.`,
      });
    } catch (error) {
      setFeedback({
        tone: "error",
        message:
          error instanceof Error
            ? error.message
            : "No se pudo importar el archivo JSON.",
      });
    }
  }

  function handleExportProfiles() {
    if (workspace.profiles.length === 0) {
      setFeedback({
        tone: "error",
        message: "No hay perfiles guardados para exportar.",
      });
      return;
    }

    const payload = createProfilesExportPayload(workspace);
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `firma-profiles-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    window.URL.revokeObjectURL(url);
    setFeedback({
      tone: "success",
      message: `${workspace.profiles.length} perfiles exportados a JSON.`,
    });
  }

  function handleSaveCustomTemplate(
    templateDraft: SignatureCustomTemplateDraft,
  ): SignatureCustomTemplate {
    const existingTemplate =
      templateDraft.id !== null
        ? templateLibrary.customTemplates.find(
            (template) => template.id === templateDraft.id,
          ) ?? null
        : null;
    const savedTemplate = existingTemplate
      ? updateCustomTemplate(existingTemplate, templateDraft)
      : snapshotCustomTemplate(templateDraft);

    setTemplateLibrary((current) => {
      const existingIndex = current.customTemplates.findIndex(
        (template) => template.id === savedTemplate.id,
      );

      return {
        ...current,
        customTemplates:
          existingIndex >= 0
            ? current.customTemplates.map((template) =>
                template.id === savedTemplate.id ? savedTemplate : template,
              )
            : [...current.customTemplates, savedTemplate],
      };
    });
    setDraft((current) => ({
      ...current,
      templateId: savedTemplate.id,
    }));
    setFeedback({
      tone: "success",
      message: `Plantilla "${savedTemplate.name}" guardada correctamente.`,
    });

    return savedTemplate;
  }

  function handleDeleteCustomTemplate(templateId: SignatureTemplateId) {
    if (!isCustomTemplateId(templateId)) {
      return;
    }

    const deletedTemplate = templateLibrary.customTemplates.find(
      (template) => template.id === templateId,
    );

    setTemplateLibrary((current) => ({
      ...current,
      customTemplates: current.customTemplates.filter(
        (template) => template.id !== templateId,
      ),
    }));
    setWorkspace((current) => ({
      ...current,
      profiles: current.profiles.map((profile) =>
        profile.templateId === templateId
          ? { ...profile, templateId: "corporate-classic" }
          : profile,
      ),
    }));
    setDraft((current) => ({
      ...current,
      templateId:
        current.templateId === templateId ? "corporate-classic" : current.templateId,
    }));
    setFeedback({
      tone: "success",
      message: deletedTemplate
        ? `Plantilla "${deletedTemplate.name}" eliminada.`
        : "Plantilla personalizada eliminada.",
    });
  }

  async function handleImportTemplates(file: File) {
    try {
      const raw = await file.text();
      const importedTemplates = parseTemplatesImport(raw);
      const existingIds = new Set(
        templateLibrary.customTemplates.map((template) => template.id),
      );
      const dedupedTemplates = importedTemplates.map((template) => {
        if (!existingIds.has(template.id)) {
          existingIds.add(template.id);
          return template;
        }

        const clonedTemplate = {
          ...template,
          id: createCustomTemplateId(),
          updatedAt: new Date().toISOString(),
        };

        existingIds.add(clonedTemplate.id);
        return clonedTemplate;
      });

      setTemplateLibrary((current) => ({
        ...current,
        customTemplates: [...current.customTemplates, ...dedupedTemplates],
      }));
      setFeedback({
        tone: "success",
        message: `${dedupedTemplates.length} plantillas importadas correctamente.`,
      });
    } catch (error) {
      setFeedback({
        tone: "error",
        message:
          error instanceof Error
            ? error.message
            : "No se pudo importar el archivo de plantillas.",
      });
    }
  }

  function handleExportTemplates() {
    if (templateLibrary.customTemplates.length === 0) {
      setFeedback({
        tone: "error",
        message: "No hay plantillas personalizadas para exportar.",
      });
      return;
    }

    const payload = createTemplatesExportPayload(templateLibrary.customTemplates);
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `signature-templates-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    window.URL.revokeObjectURL(url);
    setFeedback({
      tone: "success",
      message: `${templateLibrary.customTemplates.length} plantillas exportadas a JSON.`,
    });
  }

  return (
    <main className="app-shell">
      <header className="app-shell__hero">
        <div>
          <p className="app-shell__eyebrow">Firma Builder</p>
          <h1>Perfiles locales para firmas corporativas</h1>
          <p className="app-shell__intro">
            Gestiona varios perfiles, retoma el ultimo usado y exporta o importa
            perfiles en JSON sin salir del editor.
          </p>
        </div>

        <div className="app-shell__hero-side">
          <button type="button" onClick={() => setIsHelpOpen(true)}>
            Ayuda
          </button>

          <div className="app-shell__status">
            <span>Perfiles guardados</span>
            <strong>
              {workspaceProfileCount} perfil
              {workspaceProfileCount === 1 ? "" : "es"}
            </strong>
          </div>
        </div>
      </header>

      <div className="workspace-grid">
        <aside className="workspace-grid__sidebar">
          <div className="workspace-grid__sidebar-top">
            <EditorActionBar
              profileName={draft.name}
              data={draft.data}
              template={activeTemplate}
              previewElement={previewRef.current}
              onSaveProfile={handleSaveProfile}
              isDirty={
                isDirty || (selectedProfileId === null && hasMeaningfulDraftContent(draft))
              }
            />

            <ProfileManager
              profiles={workspace.profiles}
              selectedProfileId={selectedProfileId}
              lastUsedProfileId={workspace.lastUsedProfileId}
              draftName={draft.name}
              isDirty={isDirty || (selectedProfileId === null && hasMeaningfulDraftContent(draft))}
              feedback={feedback}
              onDraftNameChange={handleDraftNameChange}
              onCreateProfile={handleCreateProfile}
              onSaveProfile={handleSaveProfile}
              onDuplicateProfile={handleDuplicateProfile}
              onDeleteProfile={handleDeleteProfile}
              onSelectProfile={handleSelectProfile}
              onImportProfiles={handleImportProfiles}
              onExportProfiles={handleExportProfiles}
            />
          </div>

          <div className="workspace-grid__sidebar-bottom">
            <SignatureForm
              data={draft.data}
              errors={errors}
              onChange={handleFieldChange}
              templates={availableTemplates}
              selectedTemplateId={activeTemplate.id}
              onTemplateChange={handleTemplateChange}
            />
            <TemplateManager
              templates={availableTemplates}
              customTemplates={templateLibrary.customTemplates}
              activeTemplateId={activeTemplate.id}
              previewData={draft.data}
              onSelectTemplate={handleTemplateChange}
              onSaveTemplate={handleSaveCustomTemplate}
              onDeleteTemplate={handleDeleteCustomTemplate}
              onCreateDraft={createBlankCustomTemplateDraft}
              onDuplicateTemplate={(templateId) => {
                const sourceTemplate = getSignatureTemplate(availableTemplates, templateId);
                return createDraftFromTemplate(sourceTemplate);
              }}
              onImportTemplates={handleImportTemplates}
              onExportTemplates={handleExportTemplates}
            />
          </div>
        </aside>

        <section className="workspace-grid__preview">
          <div className="workspace-grid__preview-frame">
            <SignaturePreview
              template={activeTemplate}
              data={draft.data}
              errors={errors}
              completedRequiredFields={completedRequiredFields}
              previewRef={previewRef}
            />
          </div>
        </section>
      </div>

      <HelpModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />
    </main>
  );
}

export default App;
