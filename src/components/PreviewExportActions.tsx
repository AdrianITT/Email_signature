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

interface PreviewExportActionsProps {
  profileName: string;
  data: SignatureData;
  template: SignatureTemplateDefinition;
  previewElement: HTMLElement | null;
}

export function PreviewExportActions({
  profileName,
  data,
  template,
  previewElement,
}: PreviewExportActionsProps) {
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
      await exportPreviewAsPng(previewElement, `${baseName}.png`);
      showMessage("success", "PNG exportado correctamente.");
    } catch (error) {
      showMessage(
        "error",
        error instanceof Error
          ? error.message
          : "No se pudo exportar el PNG.",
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
    <div className="preview-actions">
      <div className="preview-actions__buttons">
        <button type="button" onClick={handleExportHtml}>
          Exportar HTML
        </button>
        <button type="button" onClick={handleExportPng}>
          Exportar PNG
        </button>
        <button type="button" onClick={handleCopyHtml}>
          Copiar HTML
        </button>
        <button type="button" onClick={handleCopyImage}>
          Copiar imagen
        </button>
      </div>

      {feedback ? (
        <div className={`preview-actions__feedback preview-actions__feedback--${feedback.tone}`}>
          {feedback.message}
        </div>
      ) : null}
    </div>
  );
}
