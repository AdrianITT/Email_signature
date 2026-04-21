import type { SignatureData } from "../types/signature";
import {
  buildRoleLine,
  ensureUrlProtocol,
  formatWebsiteLabel,
  getColorValue,
  getNameInitials,
  normalizePhoneHref,
} from "../utils/signature";

export const templatePlaceholderReference = [
  "{{nombre}}",
  "{{puesto}}",
  "{{departamento}}",
  "{{empresa}}",
  "{{razonSocial}}",
  "{{email}}",
  "{{telefono}}",
  "{{celular}}",
  "{{sitioWeb}}",
  "{{sitioWebUrl}}",
  "{{direccion}}",
  "{{logo}}",
  "{{logoUrl}}",
  "{{colorPrimario}}",
  "{{colorAcento}}",
  "{{colorTexto}}",
] as const;

export const corporateClassicHtmlTemplate = `<!doctype html>
<html lang="es">
  <body style="margin:0;padding:0;background:#ffffff;">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:760px;border-collapse:separate;border-spacing:0;background:#ffffff;border:1px solid rgba(23,50,80,0.12);border-radius:24px;padding:24px 24px 20px;">
      <tr>
        <td style="width:120px;vertical-align:top;padding-right:20px;">
          {{logo}}
        </td>
        <td style="vertical-align:top;">
          <div style="font-family:Arial, Helvetica, sans-serif;font-size:28px;line-height:1.05;font-weight:700;color:{{colorPrimario}};word-break:break-word;">
            {{nombre}}
          </div>
          <div style="margin-top:6px;font-family:Arial, Helvetica, sans-serif;font-size:16px;line-height:1.4;font-weight:600;color:{{colorAcento}};word-break:break-word;">
            {{puesto}}
          </div>
          <div style="margin-top:12px;font-family:Arial, Helvetica, sans-serif;font-size:16px;line-height:1.4;font-weight:700;color:{{colorTexto}};word-break:break-word;">
            {{empresa}}
          </div>
          <div style="margin-top:4px;font-family:Arial, Helvetica, sans-serif;font-size:14px;line-height:1.45;color:#607487;word-break:break-word;">
            {{razonSocial}}
          </div>
          <div style="margin-top:18px;font-family:Arial, Helvetica, sans-serif;font-size:14px;line-height:1.55;color:{{colorTexto}};word-break:break-word;">
            <a href="mailto:{{email}}" style="color:{{colorTexto}};text-decoration:none;">{{email}}</a>
            <span style="color:#8b9aab;"> | </span>
            <a href="tel:{{telefono}}" style="color:{{colorTexto}};text-decoration:none;">{{telefono}}</a>
            <span style="color:#8b9aab;"> | </span>
            <span style="color:{{colorTexto}};">{{celular}}</span>
            <span style="color:#8b9aab;"> | </span>
            <a href="{{sitioWebUrl}}" style="color:{{colorTexto}};text-decoration:none;">{{sitioWeb}}</a>
          </div>
          <div style="margin-top:12px;font-family:Arial, Helvetica, sans-serif;font-size:14px;line-height:1.45;color:{{colorTexto}};word-break:break-word;">
            {{direccion}}
          </div>
        </td>
      </tr>
      <tr>
        <td colspan="2" style="padding-top:18px;">
          <div style="height:5px;border-radius:999px;background:linear-gradient(90deg, {{colorPrimario}} 0%, {{colorAcento}} 62%, #ffd08e 100%);"></div>
        </td>
      </tr>
    </table>
  </body>
</html>`;

export const compactHtmlTemplate = `<!doctype html>
<html lang="es">
  <body style="margin:0;padding:0;background:#ffffff;">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:680px;border-collapse:separate;border-spacing:0;background:#ffffff;border:1px solid rgba(23,50,80,0.12);border-radius:20px;padding:18px 20px;">
      <tr>
        <td style="width:88px;vertical-align:middle;padding-right:16px;">
          {{logo}}
        </td>
        <td style="vertical-align:middle;">
          <div style="font-family:Arial, Helvetica, sans-serif;font-size:24px;line-height:1.05;font-weight:700;color:{{colorPrimario}};">{{nombre}}</div>
          <div style="margin-top:4px;font-family:Arial, Helvetica, sans-serif;font-size:14px;line-height:1.4;font-weight:600;color:{{colorAcento}};">{{puesto}}</div>
          <div style="margin-top:8px;font-family:Arial, Helvetica, sans-serif;font-size:14px;line-height:1.45;color:{{colorTexto}};">
            <strong>{{empresa}}</strong> &middot; {{email}} &middot; {{telefono}}
          </div>
          <div style="margin-top:6px;font-family:Arial, Helvetica, sans-serif;font-size:13px;line-height:1.45;color:#607487;">
            {{sitioWeb}} &middot; {{direccion}}
          </div>
        </td>
      </tr>
    </table>
  </body>
</html>`;

export const modernHtmlTemplate = `<!doctype html>
<html lang="es">
  <body style="margin:0;padding:0;background:#ffffff;">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:760px;border-collapse:separate;border-spacing:0;background:#ffffff;border-radius:28px;padding:0;overflow:hidden;border:1px solid rgba(23,50,80,0.08);">
      <tr>
        <td style="width:180px;vertical-align:top;background:linear-gradient(180deg, {{colorPrimario}} 0%, #274d73 100%);padding:24px 18px;">
          <div style="display:flex;justify-content:center;">{{logo}}</div>
          <div style="margin-top:18px;font-family:Arial, Helvetica, sans-serif;font-size:13px;line-height:1.5;color:rgba(255,255,255,0.82);">
            {{empresa}}<br />{{razonSocial}}
          </div>
        </td>
        <td style="vertical-align:top;padding:24px 24px 22px;background:#ffffff;">
          <div style="font-family:Arial, Helvetica, sans-serif;font-size:30px;line-height:1.02;font-weight:700;color:{{colorPrimario}};word-break:break-word;">{{nombre}}</div>
          <div style="margin-top:7px;font-family:Arial, Helvetica, sans-serif;font-size:16px;line-height:1.4;font-weight:600;color:{{colorAcento}};word-break:break-word;">{{puesto}}</div>
          <div style="margin-top:18px;font-family:Arial, Helvetica, sans-serif;font-size:14px;line-height:1.6;color:{{colorTexto}};word-break:break-word;">
            <div><a href="mailto:{{email}}" style="color:{{colorTexto}};text-decoration:none;">{{email}}</a></div>
            <div>{{telefono}} &middot; {{celular}}</div>
            <div><a href="{{sitioWebUrl}}" style="color:{{colorTexto}};text-decoration:none;">{{sitioWeb}}</a></div>
            <div style="margin-top:6px;color:#607487;">{{direccion}}</div>
          </div>
          <div style="margin-top:18px;height:4px;border-radius:999px;background:linear-gradient(90deg, {{colorPrimario}} 0%, {{colorAcento}} 100%);"></div>
        </td>
      </tr>
    </table>
  </body>
</html>`;

export const baseCustomHtmlTemplate = `<!doctype html>
<html lang="es">
  <body style="margin:0;padding:0;background:#ffffff;">
    <div style="max-width:720px;border:1px solid rgba(23,50,80,0.12);border-radius:24px;padding:24px;background:#ffffff;font-family:Arial, Helvetica, sans-serif;color:{{colorTexto}};">
      <div style="display:flex;gap:18px;align-items:flex-start;">
        <div style="flex:0 0 96px;">{{logo}}</div>
        <div style="min-width:0;flex:1;">
          <div style="font-size:28px;line-height:1.05;font-weight:700;color:{{colorPrimario}};">{{nombre}}</div>
          <div style="margin-top:6px;font-size:16px;line-height:1.4;font-weight:600;color:{{colorAcento}};">{{puesto}}</div>
          <div style="margin-top:12px;font-size:16px;font-weight:700;">{{empresa}}</div>
          <div style="margin-top:4px;font-size:14px;line-height:1.45;color:#607487;">{{razonSocial}}</div>
          <div style="margin-top:18px;font-size:14px;line-height:1.55;">
            {{email}} &middot; {{telefono}} &middot; {{celular}} &middot; {{sitioWeb}}
          </div>
          <div style="margin-top:10px;font-size:14px;line-height:1.45;color:#607487;">{{direccion}}</div>
        </div>
      </div>
      <div style="margin-top:18px;height:5px;border-radius:999px;background:linear-gradient(90deg, {{colorPrimario}} 0%, {{colorAcento}} 100%);"></div>
    </div>
  </body>
</html>`;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getLogoMarkup(data: SignatureData): string {
  const primary = getColorValue(data.primaryColor, "#173250");
  const accent = getColorValue(data.accentColor, "#a65a2a");
  const initials = getNameInitials(data.companyName || data.fullName);

  if (data.logoUrl.trim()) {
    return `<img src="${escapeHtml(data.logoUrl.trim())}" alt="${escapeHtml(`Logo de ${data.companyName || "la empresa"}`)}" width="96" height="96" style="display:block;width:96px;height:96px;border-radius:22px;object-fit:cover;border:1px solid rgba(16,35,61,0.08);" />`;
  }

  return `<div style="width:96px;height:96px;border-radius:22px;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg, ${primary} 0%, ${accent} 100%);color:#ffffff;font-family:Arial, Helvetica, sans-serif;font-size:30px;font-weight:700;">${escapeHtml(initials)}</div>`;
}

function buildPlaceholderMap(data: SignatureData): Record<string, string> {
  return {
    nombre: escapeHtml(data.fullName || "Nombre completo"),
    puesto: escapeHtml(buildRoleLine(data.jobTitle || "Puesto", data.department)),
    departamento: escapeHtml(data.department || ""),
    empresa: escapeHtml(data.companyName || "Nombre de la empresa"),
    razonSocial: escapeHtml(data.legalName || "Razon social"),
    email: escapeHtml(data.email || "correo@empresa.com"),
    telefono: escapeHtml(data.phone || "+52 000 000 0000"),
    celular: escapeHtml(data.mobile ? `Cel ${data.mobile}` : ""),
    sitioWeb: escapeHtml(
      data.website ? formatWebsiteLabel(data.website) : "sitio-web.com",
    ),
    sitioWebUrl: escapeHtml(ensureUrlProtocol(data.website)),
    direccion: escapeHtml(data.address || ""),
    logo: getLogoMarkup(data),
    logoUrl: escapeHtml(data.logoUrl.trim()),
    colorPrimario: getColorValue(data.primaryColor, "#173250"),
    colorAcento: getColorValue(data.accentColor, "#a65a2a"),
    colorTexto: getColorValue(data.textColor, "#10233d"),
    telefonoHref: escapeHtml(normalizePhoneHref(data.phone || "")),
  };
}

export function sanitizeTemplateHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<iframe[\s\S]*?>[\s\S]*?<\/iframe>/gi, "")
    .replace(/\son[a-z]+="[^"]*"/gi, "")
    .replace(/\son[a-z]+='[^']*'/gi, "")
    .replace(/javascript:/gi, "");
}

export function renderTemplateHtml(
  htmlTemplate: string,
  data: SignatureData,
): string {
  const safeHtml = sanitizeTemplateHtml(htmlTemplate);
  const placeholders = buildPlaceholderMap(data);

  return safeHtml.replace(/\{\{\s*([a-zA-Z0-9]+)\s*\}\}/g, (_, key: string) => {
    return placeholders[key] ?? "";
  });
}
