import { useEffect, useState, type CSSProperties } from "react";
import type { SignatureTemplateProps } from "../types/signature";
import {
  ensureUrlProtocol,
  formatWebsiteLabel,
  getColorValue,
  getNameInitials,
  normalizePhoneHref,
} from "../utils/signature";

export function CompactTemplate({ data }: SignatureTemplateProps) {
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

  useEffect(() => {
    setLogoFailed(false);
  }, [data.logoUrl]);

  return (
    <div className="signature-card signature-card--compact" style={style}>
      <div className="signature-card__content signature-card__content--compact">
        <div className="signature-card__brand signature-card__brand--compact">
          {data.logoUrl && !logoFailed ? (
            <img
              className="signature-card__logo signature-card__logo--compact"
              src={data.logoUrl}
              alt={`Logo de ${data.companyName || "la empresa"}`}
              onError={() => setLogoFailed(true)}
            />
          ) : (
            <div className="signature-card__logo-fallback signature-card__logo-fallback--compact">
              {getNameInitials(data.companyName || data.fullName)}
            </div>
          )}
        </div>

        <div className="signature-card__details">
          <p className="signature-card__name signature-card__name--compact">
            {data.fullName || "Nombre completo"}
          </p>
          <p className="signature-card__role signature-card__role--compact">
            {data.jobTitle || "Puesto"}
          </p>
          <p className="signature-card__company signature-card__company--compact">
            {data.companyName || "Nombre de la empresa"}
          </p>

          <div className="signature-card__contact-list signature-card__contact-list--compact">
            <a href={`mailto:${data.email}`}>{data.email || "correo@empresa.com"}</a>
            <a href={`tel:${normalizePhoneHref(data.phone)}`}>
              {data.phone || "+52 000 000 0000"}
            </a>
            <a href={websiteHref} target="_blank" rel="noreferrer">
              {websiteLabel}
            </a>
            {data.address ? (
              <span className="signature-card__address">{data.address}</span>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
