import { isTauri } from "@tauri-apps/api/core";
import { Image } from "@tauri-apps/api/image";
import {
  writeHtml as writeNativeHtml,
  writeImage,
  writeText as writeNativeText,
} from "@tauri-apps/plugin-clipboard-manager";
import { save } from "@tauri-apps/plugin-dialog";
import { writeFile } from "@tauri-apps/plugin-fs";
import { toBlob } from "html-to-image";
import type {
  SignatureData,
  SignatureTemplateDefinition,
} from "../types/signature";
import { renderTemplateHtml } from "../templates/templateHtml";

function sanitizeFilePart(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50);
}

function downloadBlob(filename: string, blob: Blob): void {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  link.click();
  window.URL.revokeObjectURL(url);
}

async function blobToUint8Array(blob: Blob): Promise<Uint8Array> {
  return new Uint8Array(await blob.arrayBuffer());
}

function getClipboardPlainText(html: string): string {
  if (typeof DOMParser !== "undefined") {
    const documentFragment = new DOMParser().parseFromString(html, "text/html");
    const text = documentFragment.body.textContent?.trim();

    if (text) {
      return text;
    }
  }

  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

async function saveBinaryWithDialog(
  filename: string,
  title: string,
  extensions: string[],
  blob: Blob,
): Promise<string | null> {
  if (!isTauri()) {
    downloadBlob(filename, blob);
    return filename;
  }

  const selectedPath = await save({
    title,
    defaultPath: filename,
    filters: [{ name: title, extensions }],
  });

  if (!selectedPath) {
    return null;
  }

  await writeFile(selectedPath, await blobToUint8Array(blob));
  return selectedPath;
}

async function createPreviewPngBlob(element: HTMLElement): Promise<Blob> {
  try {
    const blob = await toBlob(element, {
      cacheBust: true,
      pixelRatio: 2,
      backgroundColor: "#ffffff",
    });

    if (!blob) {
      throw new Error("No se pudo generar el PNG de la firma.");
    }

    return blob;
  } catch {
    throw new Error(
      "No se pudo generar la imagen. Revisa si el logo cargado permite exportarse correctamente.",
    );
  }
}

export function createExportBaseName(profileName: string, fullName: string): string {
  const profilePart = sanitizeFilePart(profileName || "perfil");
  const personPart = sanitizeFilePart(fullName || "firma");

  return [profilePart, personPart].filter(Boolean).join("-") || "firma";
}

export function generateSignatureHtml(
  template: SignatureTemplateDefinition,
  data: SignatureData,
): string {
  return renderTemplateHtml(template.htmlTemplate, data);
}

export async function exportHtmlFile(
  filename: string,
  html: string,
): Promise<string | null> {
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });

  return saveBinaryWithDialog(filename, "Archivo HTML", ["html"], blob);
}

export async function exportPreviewAsPng(
  element: HTMLElement,
  filename: string,
): Promise<string | null> {
  const blob = await createPreviewPngBlob(element);

  return saveBinaryWithDialog(filename, "Imagen PNG", ["png"], blob);
}

export async function copyHtmlToClipboard(
  html: string,
): Promise<"html" | "text"> {
  const plainText = getClipboardPlainText(html) || "Firma copiada desde Signature Studio.";

  if (isTauri()) {
    try {
      await writeNativeHtml(html, plainText);
      return "html";
    } catch {
      await writeNativeText(plainText);
      return "text";
    }
  }

  if (!navigator.clipboard) {
    throw new Error("El portapapeles no esta disponible en este entorno.");
  }

  if (typeof ClipboardItem !== "undefined" && "write" in navigator.clipboard) {
    const item = new ClipboardItem({
      "text/html": new Blob([html], { type: "text/html" }),
      "text/plain": new Blob([plainText], { type: "text/plain" }),
    });

    await navigator.clipboard.write([item]);
    return "html";
  }

  await navigator.clipboard.writeText(plainText);
  return "text";
}

export async function copyPreviewImageToClipboard(
  element: HTMLElement,
): Promise<void> {
  const blob = await createPreviewPngBlob(element);

  if (isTauri()) {
    const image = await Image.fromBytes(await blobToUint8Array(blob));

    await writeImage(image);
    return;
  }

  if (
    !navigator.clipboard ||
    typeof ClipboardItem === "undefined" ||
    !("write" in navigator.clipboard)
  ) {
    throw new Error(
      "Copiar imagen al portapapeles no esta disponible en este WebView. Usa Exportar PNG.",
    );
  }

  await navigator.clipboard.write([
    new ClipboardItem({
      "image/png": blob,
    }),
  ]);
}
