import type { SignatureData, SignatureFieldKey } from "../types/signature";

export type SignatureValidationErrors = Partial<
  Record<SignatureFieldKey, string>
>;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const colorPattern = /^#[0-9a-f]{6}$/i;
const absoluteUrlPattern = /^https?:\/\/.+/i;
const phonePattern = /^[0-9+\-().\s]{7,}$/;
const domainPattern = /^[a-z0-9.-]+\.[a-z]{2,}/i;

export function validateSignatureData(
  data: SignatureData,
): SignatureValidationErrors {
  const errors: SignatureValidationErrors = {};

  if (!data.fullName.trim()) {
    errors.fullName = "Ingresa el nombre completo de la persona.";
  }

  if (!data.jobTitle.trim()) {
    errors.jobTitle = "El puesto ayuda a que la firma se entienda rapido.";
  }

  if (!data.companyName.trim()) {
    errors.companyName = "Define el nombre comercial de la empresa.";
  }

  if (!data.legalName.trim()) {
    errors.legalName = "Agrega la razon social para la version corporativa.";
  }

  if (!data.email.trim()) {
    errors.email = "El correo es obligatorio en esta plantilla.";
  } else if (!emailPattern.test(data.email.trim())) {
    errors.email = "Usa un correo valido, por ejemplo nombre@empresa.com.";
  }

  if (!data.phone.trim()) {
    errors.phone = "Incluye un telefono principal.";
  } else if (!phonePattern.test(data.phone.trim())) {
    errors.phone = "El telefono debe tener al menos 7 caracteres numericos.";
  }

  if (data.mobile.trim() && !phonePattern.test(data.mobile.trim())) {
    errors.mobile = "El celular debe tener al menos 7 caracteres numericos.";
  }

  if (!data.website.trim()) {
    errors.website = "Agrega el sitio web corporativo.";
  } else if (
    !absoluteUrlPattern.test(data.website.trim()) &&
    !domainPattern.test(data.website.trim())
  ) {
    errors.website =
      "Usa un dominio valido como empresa.com o https://empresa.com.";
  }

  if (data.logoUrl.trim() && !absoluteUrlPattern.test(data.logoUrl.trim())) {
    errors.logoUrl =
      "El logo debe ser una URL completa que empiece con http o https.";
  }

  if (!data.primaryColor.trim()) {
    errors.primaryColor = "Selecciona un color principal.";
  } else if (!colorPattern.test(data.primaryColor.trim())) {
    errors.primaryColor =
      "Usa un color hexadecimal de 6 digitos, por ejemplo #173250.";
  }

  if (!data.accentColor.trim()) {
    errors.accentColor = "Selecciona un color de acento.";
  } else if (!colorPattern.test(data.accentColor.trim())) {
    errors.accentColor =
      "Usa un color hexadecimal de 6 digitos, por ejemplo #a65a2a.";
  }

  if (!data.textColor.trim()) {
    errors.textColor = "Selecciona un color de texto.";
  } else if (!colorPattern.test(data.textColor.trim())) {
    errors.textColor =
      "Usa un color hexadecimal de 6 digitos, por ejemplo #10233d.";
  }

  return errors;
}

export function countCompletedRequiredFields(data: SignatureData): number {
  const requiredFields: SignatureFieldKey[] = [
    "fullName",
    "jobTitle",
    "companyName",
    "legalName",
    "email",
    "phone",
    "website",
    "primaryColor",
    "accentColor",
    "textColor",
  ];

  return requiredFields.filter((field) => data[field].trim().length > 0).length;
}
