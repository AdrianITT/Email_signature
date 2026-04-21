import { useMemo } from "react";
import { SectionCard } from "./SectionCard";
import type { SignatureProfile } from "../types/signature";

interface ProfileManagerProps {
  profiles: SignatureProfile[];
  selectedProfileId: string | null;
  lastUsedProfileId: string | null;
  draftName: string;
  isDirty: boolean;
  feedback: {
    tone: "success" | "error" | "info";
    message: string;
  } | null;
  onDraftNameChange: (value: string) => void;
  onCreateProfile: () => void;
  onSaveProfile: () => void;
  onDuplicateProfile: () => void;
  onDeleteProfile: () => void;
  onSelectProfile: (profileId: string) => void;
  onImportProfiles: (file: File) => void;
  onExportProfiles: () => void;
}

function formatUpdatedAt(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Fecha no disponible";
  }

  return new Intl.DateTimeFormat("es-MX", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function ProfileManager({
  profiles,
  selectedProfileId,
  lastUsedProfileId,
  draftName,
  isDirty,
  feedback,
  onDraftNameChange,
  onCreateProfile,
  onSaveProfile,
  onDuplicateProfile,
  onDeleteProfile,
  onSelectProfile,
  onImportProfiles,
  onExportProfiles,
}: ProfileManagerProps) {
  const selectedProfile = useMemo(
    () => profiles.find((profile) => profile.id === selectedProfileId) ?? null,
    [profiles, selectedProfileId],
  );

  return (
    <SectionCard
      title="Perfiles"
      description="Gestiona perfiles locales guardados, retoma el ultimo usado y mueve perfiles en JSON cuando lo necesites."
    >
      <div className="profile-manager">
        <label className="profile-manager__name-field">
          <span>Nombre del perfil</span>
          <input
            type="text"
            value={draftName}
            placeholder="Ej. Perfil direccion comercial"
            onChange={(event) => onDraftNameChange(event.currentTarget.value)}
          />
          <small>
            {selectedProfile
              ? "Estas editando un perfil guardado."
              : "Estas preparando un perfil nuevo aun no guardado."}
          </small>
        </label>

        <div className="profile-manager__actions">
          <button type="button" className="button button--subtle" onClick={onCreateProfile}>
            Nuevo
          </button>
          <button type="button" className="button button--soft-primary" onClick={onSaveProfile}>
            Guardar
          </button>
          <button type="button" className="button button--subtle" onClick={onDuplicateProfile}>
            Duplicar
          </button>
          <button
            type="button"
            className="button button--danger profile-manager__danger"
            onClick={onDeleteProfile}
          >
            Eliminar
          </button>
        </div>

        <div className="profile-manager__actions profile-manager__actions--secondary">
          <label className="profile-manager__file-action">
            <input
              type="file"
              accept="application/json"
              onChange={(event) => {
                const file = event.currentTarget.files?.[0];

                if (file) {
                  onImportProfiles(file);
                }

                event.currentTarget.value = "";
              }}
            />
            Importar JSON
          </label>
          <button type="button" className="button button--subtle" onClick={onExportProfiles}>
            Exportar JSON
          </button>
        </div>

        <div className="profile-manager__status">
          <strong>{isDirty ? "Hay cambios sin guardar" : "Todo guardado"}</strong>
          <span>
            {selectedProfile
              ? `Perfil activo: ${selectedProfile.name}`
              : "Perfil nuevo listo para guardar"}
          </span>
        </div>

        {feedback ? (
          <div className={`profile-manager__feedback profile-manager__feedback--${feedback.tone}`}>
            {feedback.message}
          </div>
        ) : null}

        <div className="profile-manager__list">
          {profiles.map((profile) => {
            const isActive = profile.id === selectedProfileId;
            const isLastUsed = profile.id === lastUsedProfileId;

            return (
              <button
                key={profile.id}
                type="button"
                className={`profile-chip${isActive ? " profile-chip--active" : ""}`}
                onClick={() => onSelectProfile(profile.id)}
              >
                <span className="profile-chip__title-row">
                  <strong>{profile.name}</strong>
                  <span className="profile-chip__badges">
                    {isActive ? <span>Activo</span> : null}
                    {isLastUsed ? <span>Ultimo usado</span> : null}
                  </span>
                </span>
                <span className="profile-chip__meta">
                  Actualizado {formatUpdatedAt(profile.updatedAt)}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </SectionCard>
  );
}
