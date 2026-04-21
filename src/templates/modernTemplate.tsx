import { useEffect, useState, type CSSProperties } from "react";
import type { SignatureTemplateProps } from "../types/signature";
import {
  buildRoleLine,
  ensureUrlProtocol,
  formatWebsiteLabel,
  getColorValue,
  getNameInitials,
  normalizePhoneHref,
} from "../utils/signature";

export function ModernTemplate({ data }: SignatureTemplateProps) {
  const [logoFailed, setLogoFailed] = useState(false);
  const style = {
    "--signature-primary": getColorValue(data.primaryColor, "#173250"),
    "--signature-accent": getColorValue(data.accentColor, "#a65a2a"),
    "--signature-text": getColorValue(data.textColor, "#10233d"),
  } as CSSProperties;
  const websiteHref = ensureUrlProtocol(data.website);
  const websiteLabel = data.website
    ? formatWebsiteLabel(data.website)
    : "sitio-web.com";
  const roleLine = buildRoleLine(data.jobTitle || "Puesto", data.department);

  useEffect(() => {
    setLogoFailed(false);
  }, [data.logoUrl]);

  return (
    <div className="signature-card signature-card--modern" style={style}>
      <div className="signature-card__sidebar">
        {data.logoUrl && !logoFailed ? (
          <img
            className="signature-card__logo signature-card__logo--modern"
            src={data.logoUrl}
            alt={`Logo de ${data.companyName || "la empresa"}`}
            onError={() => setLogoFailed(true)}
          />
        ) : (
          <div className="signature-card__logo-fallback signature-card__logo-fallback--modern">
            {getNameInitials(data.companyName || data.fullName)}
          </div>
        )}

        <p className="signature-card__sidebar-company">
          {data.companyName || "Empresa"}
        </p>
        <p className="signature-card__sidebar-legal">
          {data.legalName || "Razon social"}
        </p>
      </div>

      <div className="signature-card__body">
        <p className="signature-card__name">{data.fullName || "Nombre completo"}</p>
        <p className="signature-card__role">{roleLine}</p>

        <div className="signature-card__contact-grid">
          <a href={`mailto:${data.email}`}>{data.email || "correo@empresa.com"}</a>
          <a href={`tel:${normalizePhoneHref(data.phone)}`}>
            {data.phone || "+52 000 000 0000"}
          </a>
          {data.mobile ? (
            <a href={`tel:${normalizePhoneHref(data.mobile)}`}>Cel {data.mobile}</a>
          ) : null}
          <a href={websiteHref} target="_blank" rel="noreferrer">
            {websiteLabel}
          </a>
        </div>

        {data.address ? (
          <p className="signature-card__modern-address">{data.address}</p>
        ) : null}

        <div className="signature-card__rule" />
      </div>
    </div>
  );
}
