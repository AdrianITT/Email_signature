import type { SignatureTemplateProps } from "../types/signature";
import {
  ensureUrlProtocol,
  formatWebsiteLabel,
  getNameInitials,
} from "../utils/signature";

export function CorporateClassicTemplate({ data }: SignatureTemplateProps) {
  const websiteHref = ensureUrlProtocol(data.website);
  const websiteLabel = data.website
    ? formatWebsiteLabel(data.website)
    : "sitio-web.com";

  return (
    <div className="signature-card signature-card--corporate">
      <div className="signature-card__content">
        <div className="signature-card__brand">
          {data.logoUrl ? (
            <img
              className="signature-card__logo"
              src={data.logoUrl}
              alt={`Logo de ${data.companyName || "la empresa"}`}
            />
          ) : (
            <div className="signature-card__logo-fallback">
              {getNameInitials(data.companyName || data.fullName)}
            </div>
          )}
        </div>

        <div className="signature-card__details">
          <p className="signature-card__name">
            {data.fullName || "Nombre completo"}
          </p>
          <p className="signature-card__role">
            {data.jobTitle || "Puesto"}{" "}
            {data.department ? `· ${data.department}` : ""}
          </p>
          <p className="signature-card__company">
            {data.companyName || "Nombre de la empresa"}
          </p>
          <p className="signature-card__tagline">
            {data.companyTagline || "Propuesta de valor corporativa"}
          </p>

          <div className="signature-card__contact-list">
            <a href={`mailto:${data.email || ""}`}>
              {data.email || "correo@empresa.com"}
            </a>
            <a href={`tel:${data.phone || ""}`}>
              {data.phone || "+52 000 000 0000"}
            </a>
            <a href={websiteHref} target="_blank" rel="noreferrer">
              {websiteLabel}
            </a>
            <span>{data.officeLocation || "Ciudad, Pais"}</span>
          </div>
        </div>
      </div>

      <div className="signature-card__rule" />
    </div>
  );
}
