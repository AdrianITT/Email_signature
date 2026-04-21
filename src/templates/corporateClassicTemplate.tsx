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

export function CorporateClassicTemplate({ data }: SignatureTemplateProps) {
  const [logoFailed, setLogoFailed] = useState(false);
  const websiteHref = ensureUrlProtocol(data.website);
  const websiteLabel = data.website
    ? formatWebsiteLabel(data.website)
    : "sitio-web.com";
  const roleLine = buildRoleLine(data.jobTitle || "Puesto", data.department);
  const style = {
    "--signature-primary": getColorValue(data.primaryColor, "#173250"),
    "--signature-accent": getColorValue(data.accentColor, "#a65a2a"),
    "--signature-text": getColorValue(data.textColor, "#10233d"),
  } as CSSProperties;
  const contactItems = [
    {
      key: "email",
      href: data.email ? `mailto:${data.email}` : "",
      label: data.email || "correo@empresa.com",
    },
    {
      key: "phone",
      href: data.phone ? `tel:${normalizePhoneHref(data.phone)}` : "",
      label: data.phone || "+52 000 000 0000",
    },
    ...(data.mobile
      ? [
          {
            key: "mobile",
            href: `tel:${normalizePhoneHref(data.mobile)}`,
            label: `Cel ${data.mobile}`,
          },
        ]
      : []),
    {
      key: "website",
      href: websiteHref,
      label: websiteLabel,
    },
  ];

  useEffect(() => {
    setLogoFailed(false);
  }, [data.logoUrl]);

  return (
    <div className="signature-card signature-card--corporate" style={style}>
      <div className="signature-card__content">
        <div className="signature-card__brand">
          {data.logoUrl && !logoFailed ? (
            <img
              className="signature-card__logo"
              src={data.logoUrl}
              alt={`Logo de ${data.companyName || "la empresa"}`}
              onError={() => setLogoFailed(true)}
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
          <p className="signature-card__role">{roleLine}</p>
          <p className="signature-card__company">
            {data.companyName || "Nombre de la empresa"}
          </p>
          <p className="signature-card__legal-name">
            {data.legalName || "Razon social de la empresa"}
          </p>

          <div className="signature-card__contact-list">
            {contactItems.map((item) => (
              <a
                key={item.key}
                href={item.href}
                target={item.key === "website" ? "_blank" : undefined}
                rel={item.key === "website" ? "noreferrer" : undefined}
              >
                {item.label}
              </a>
            ))}
            {data.address ? (
              <span className="signature-card__address">{data.address}</span>
            ) : null}
          </div>
        </div>
      </div>

      <div className="signature-card__rule" />
    </div>
  );
}
