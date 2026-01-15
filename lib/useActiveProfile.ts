"use client";

import { useEffect, useMemo, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db, uid, type Profile } from "./db";

const LS_KEY = "salud_active_profile_id";

export function useActiveProfile() {
  // 1) SOLO LECTURA en liveQuery
  const profiles = useLiveQuery(async () => {
    const list = await db.profiles.toArray();
    return list.sort((a, b) => a.createdAt - b.createdAt);
  }, []);

  const [activeProfileId, setActiveProfileIdState] = useState<string | null>(null);

  // 2) Cargar perfil activo guardado
  useEffect(() => {
    const saved = localStorage.getItem(LS_KEY);
    if (saved) setActiveProfileIdState(saved);
  }, []);

  // 3) Si no hay perfiles, crear uno (FUERA de liveQuery)
  useEffect(() => {
    (async () => {
      if (!profiles) return; // todavía cargando
      if (profiles.length > 0) return;

      const p: Profile = { id: uid("profile"), name: "Yo", createdAt: Date.now() };
      await db.profiles.add(p);

      // marcamos como activo
      setActiveProfileId(p.id);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profiles]);

  // 4) Asegurar que activeProfileId existe
  useEffect(() => {
    if (!profiles || profiles.length === 0) return;

    if (!activeProfileId) {
      setActiveProfileId(profiles[0].id);
      return;
    }

    if (!profiles.some((p) => p.id === activeProfileId)) {
      setActiveProfileId(profiles[0].id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profiles, activeProfileId]);

  function setActiveProfileId(id: string) {
    setActiveProfileIdState(id);
    localStorage.setItem(LS_KEY, id);
  }

  const profileName = useMemo(() => {
    if (!profiles || !activeProfileId) return "";
    return profiles.find((p) => p.id === activeProfileId)?.name || "";
  }, [profiles, activeProfileId]);

  async function addProfile() {
    const name = window.prompt("Nombre del nuevo perfil:");
    if (!name) return;
    const p: Profile = { id: uid("profile"), name: name.trim(), createdAt: Date.now() };
    await db.profiles.add(p);
    setActiveProfileId(p.id);
  }

  async function renameProfile(id: string) {
    const current = (await db.profiles.get(id))?.name ?? "";
    const name = window.prompt("Nuevo nombre:", current);
    if (!name) return;
    await db.profiles.update(id, { name: name.trim() });
  }

  async function deleteProfile(id: string) {
    if (!confirm("¿Borrar perfil y TODOS sus datos?")) return;
    await db.dayItems.where({ profileId: id }).delete();
    await db.profiles.delete(id);

    const remaining = await db.profiles.toArray();
    if (remaining.length > 0) setActiveProfileId(remaining.sort((a,b)=>a.createdAt-b.createdAt)[0].id);
    else {
      setActiveProfileIdState(null);
      localStorage.removeItem(LS_KEY);
    }
  }

  async function exportData() {
    const data = {
      exportedAt: new Date().toISOString(),
      profiles: await db.profiles.toArray(),
      dayItems: await db.dayItems.toArray(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "salud-app-backup.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function importData() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "application/json";
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      const text = await file.text();
      const parsed = JSON.parse(text);

      if (!parsed?.profiles || !parsed?.dayItems) {
        alert("Archivo inválido.");
        return;
      }

      await db.transaction("rw", db.profiles, db.dayItems, async () => {
        for (const p of parsed.profiles) await db.profiles.put(p);
        for (const it of parsed.dayItems) await db.dayItems.put(it);
      });

      alert("Importación completada.");
    };
    input.click();
  }

  return {
    profiles: profiles ?? [],
    activeProfileId,
    profileName,
    setActiveProfileId,
    addProfile,
    renameProfile,
    deleteProfile,
    exportData,
    importData,
  };
}
