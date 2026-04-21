import { useMemo, useState } from "react";
import type {
  SignatureData,
  SignatureTemplateDefinition,
} from "../types/signature";
import {
  copyHtmlToClipboard,
  copyPreviewImageToClipboard,
  createExportBaseName,
  exportHtmlFile,
  exportPreviewAsPng,
  generateSignatureHtml,
} from "../utils/export";

interface EditorActionBarProps {
  profileName: string;
  data: SignatureData;
  template: SignatureTemplateDefinition;
  previewElement: HTMLElement | null;
  onSaveProfile: () => void;
  isDirty: boolean;
}

export function EditorActionBar({
  profileName,
  data,
  template,
  previewElement,
  onSaveProfile,
  isDirty,
}: EditorActionBarProps) {
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error" | "info";
    message: string;
  } | null>(null);
  const html = useMemo(() => generateSignatureHtml(template, data), [data, template]);
  const baseName = useMemo(
    () => createExportBaseName(profileName, data.fullName),
    [profileName, data.fullName],
  );

  function showMessage(
    tone: "success" | "error" | "info",
    message: string,
  ): void {
    setFeedback({ tone, message });
    window.setTimeout(() => {
      setFeedback((current) => (current?.message === message ? null : current));
    }, 3500);
  }

  async function handleExportHtml() {
    try {
      const savedPath = await exportHtmlFile(`${baseName}.html`, html);

      showMessage(
        savedPath ? "success" : "info",
        savedPath ? "HTML exportado correctamente." : "Exportacion HTML cancelada.",
      );
    } catch (error) {
      showMessage(
        "error",
        error instanceof Error ? error.message : "No se pudo exportar el HTML.",
      );
    }
  }

  async function handleExportPng() {
    if (!previewElement) {
      showMessage("error", "La preview aun no esta lista para exportar.");
      return;
    }

    try {
      const savedPath = await exportPreviewAsPng(previewElement, `${baseName}.png`);

      showMessage(
        savedPath ? "success" : "info",
        savedPath ? "PNG exportado correctamente." : "Exportacion PNG cancelada.",
      );
    } catch (error) {
      showMessage(
        "error",
        error instanceof Error ? error.message : "No se pudo exportar el PNG.",
      );
    }
  }

  async function handleCopyHtml() {
    try {
      const mode = await copyHtmlToClipboard(html);

      showMessage(
        mode === "html" ? "success" : "info",
        mode === "html"
          ? "HTML copiado al portapapeles."
          : "Se copio una version de texto porque HTML enriquecido no estuvo disponible.",
      );
    } catch (error) {
      showMessage(
        "error",
        error instanceof Error
          ? error.message
          : "No se pudo copiar el HTML al portapapeles.",
      );
    }
  }

  async function handleCopyImage() {
    if (!previewElement) {
      showMessage("error", "La preview aun no esta lista para copiar.");
      return;
    }

    try {
      await copyPreviewImageToClipboard(previewElement);
      showMessage("success", "Imagen copiada al portapapeles.");
    } catch (error) {
      showMessage(
        "error",
        error instanceof Error
          ? error.message
          : "No se pudo copiar la imagen al portapapeles.",
      );
    }
  }

  return (
    <section className="editor-action-bar">
      <div className="editor-action-bar__buttons">
        <button
          type="button"
          className="button button--primary"
          onClick={onSaveProfile}
        >
          {isDirty ? "Guardar" : "Guardar de nuevo"}
        </button>
        <button type="button" className="button" onClick={handleExportHtml}>
          Exportar HTML
        </button>
        <button type="button" className="button" onClick={handleExportPng}>
          Exportar PNG
        </button>
        <button type="button" className="button" onClick={handleCopyHtml}>
          Copiar HTML
        </button>
        <button type="button" className="button" onClick={handleCopyImage}>
          Copiar imagen
        </button>
      </div>

      <div className="editor-action-bar__meta">
        <span>
          {isDirty
            ? "Hay cambios sin guardar en este perfil."
            : "El perfil actual ya esta guardado."}
        </span>
        {feedback ? (
          <div
            className={`editor-action-bar__feedback editor-action-bar__feedback--${feedback.tone}`}
          >
            {feedback.message}
          </div>
        ) : null}
      </div>
    </section>
  );
}
