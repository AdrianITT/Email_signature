import type { SignatureProfile, SignatureWorkspaceState } from "../types/signature";

export const demoSignatureProfile: SignatureProfile = {
  id: "perfil-demo",
  name: "Perfil demo",
  templateId: "corporate-classic",
  updatedAt: "2026-04-08T20:00:00.000Z",
  data: {
    fullName: "Alexandra Ruiz",
    jobTitle: "Directora de Alianzas",
    department: "Desarrollo de Negocio",
    companyName: "Firma Studio",
    legalName: "Firma Studio Mexico, S. de R.L. de C.V.",
    email: "alexandra.ruiz@firmastudio.com",
    phone: "+52 664 123 4567",
    mobile: "+52 664 987 6543",
    website: "firmastudio.com",
    address: "Blvd. Agua Caliente 4558, Tijuana, Baja California",
    logoUrl:
      "https://images.unsplash.com/photo-1560179707-f14e90ef3623?auto=format&fit=crop&w=300&q=80",
    primaryColor: "#173250",
    accentColor: "#a65a2a",
    textColor: "#10233d",
  },
};

export const demoSignatureState: SignatureWorkspaceState = {
  profiles: [demoSignatureProfile],
  lastUsedProfileId: demoSignatureProfile.id,
};
