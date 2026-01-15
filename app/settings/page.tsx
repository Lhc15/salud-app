"use client";

import IOSCard from "../../components/IOSCard";
import { useActiveProfile } from "../../lib/useActiveProfile";

export default function SettingsPage() {
  const {
    profiles,
    activeProfileId,
    profileName,
    setActiveProfileId,
    addProfile,
    renameProfile,
    deleteProfile,
    exportData,
    importData,
  } = useActiveProfile();

  return (
    <div className="page">
      <div className="sectionHeader">
        <div>
          <div className="h1">Ajustes</div>
          <div className="subtle">Perfil activo: <strong>{profileName || "—"}</strong></div>
        </div>
      </div>

      <IOSCard>
        <div className="cardTitle">Perfiles (multi-usuario)</div>

        <div className="row">
          <select
            className="select"
            value={activeProfileId || ""}
            onChange={(e) => setActiveProfileId(e.target.value)}
          >
            {profiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <button className="btn" onClick={addProfile}>+ Añadir</button>
        </div>

        <div className="list">
          {profiles.map((p) => (
            <div key={p.id} className="listItem compact">
              <div className="itemMain">
                <div className="title">{p.name}</div>
                <div className="subtle small">{p.id}</div>
              </div>
              <button className="ghost" onClick={() => renameProfile(p.id)}>Renombrar</button>
              {profiles.length > 1 && (
                <button className="ghost danger" onClick={() => deleteProfile(p.id)}>Borrar</button>
              )}
            </div>
          ))}
        </div>

        <div className="hint">
          Cada perfil separa completamente sus datos. Ideal si se lo dejas a amigos en tu móvil.
        </div>
      </IOSCard>

      <div className="spacer" />

      <IOSCard>
        <div className="cardTitle">Copia de seguridad</div>
        <div className="row">
          <button className="btn" onClick={exportData}>Exportar JSON</button>
          <button className="btnSecondary" onClick={importData}>Importar JSON</button>
        </div>

        <div className="hint">
          Recomendado antes de tocar cosas grandes. Importar reemplaza/mezcla según el archivo (en MVP lo haremos simple).
        </div>
      </IOSCard>
    </div>
  );
}
