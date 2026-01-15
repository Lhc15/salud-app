"use client";

import IOSCard from "../components/IOSCard";
import { db, type DayItem } from "../lib/db";
import { useLiveQuery } from "dexie-react-hooks";
import { useMemo, useState } from "react";
import { getISODateLocal, nowTimeHHMM } from "../lib/time";
import { useActiveProfile } from "../lib/useActiveProfile";

type ItemType = "meal" | "habit" | "workout" | "metric" | "note";

export default function TodayPage() {
  const { activeProfileId, profileName, setActiveProfileId, profiles } = useActiveProfile();

  const todayISO = useMemo(() => getISODateLocal(new Date()), []);
  const [newTitle, setNewTitle] = useState("");
  const [newTime, setNewTime] = useState(nowTimeHHMM());
  const [newType, setNewType] = useState<ItemType>("meal");

  const items = useLiveQuery(async () => {
    if (!activeProfileId) return [];
    return db.dayItems
      .where({ profileId: activeProfileId, dateISO: todayISO })
      .sortBy("timeHHMM");
  }, [activeProfileId, todayISO]);

  async function addItem() {
    if (!activeProfileId) return;
    const title = newTitle.trim();
    if (!title) return;

    const item: Omit<DayItem, "id"> = {
      profileId: activeProfileId,
      dateISO: todayISO,
      timeHHMM: newTime || "09:00",
      type: newType,
      title,
      details: "",
      done: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    await db.dayItems.add(item);
    setNewTitle("");
  }

  async function toggleDone(id: string, done: boolean) {
    await db.dayItems.update(id, { done, updatedAt: Date.now() });
  }

  async function quickEdit(item: DayItem) {
    const nextTitle = window.prompt("Editar título:", item.title);
    if (nextTitle === null) return;
    const t = nextTitle.trim();
    if (!t) return;
    await db.dayItems.update(item.id, { title: t, updatedAt: Date.now() });
  }

  async function removeItem(item: DayItem) {
    if (!confirm("¿Eliminar este item?")) return;
    await db.dayItems.delete(item.id);
  }

  return (
    <div className="page">
      <div className="sectionHeader">
        <div>
          <div className="h1">Hoy</div>
          <div className="subtle">{todayISO} · Perfil: <strong>{profileName || "—"}</strong></div>
        </div>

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
      </div>

      <IOSCard>
        <div className="cardTitle">Añadir (rápido)</div>

        <div className="row">
          <select className="select" value={newType} onChange={(e) => setNewType(e.target.value as ItemType)}>
            <option value="meal">🍽️ Comida</option>
            <option value="habit">✅ Hábito</option>
            <option value="workout">🏋️ Entreno</option>
            <option value="metric">⚖️ Registro</option>
            <option value="note">📝 Nota</option>
          </select>

          <input
            className="input"
            type="time"
            value={newTime}
            onChange={(e) => setNewTime(e.target.value)}
          />
        </div>

        <div className="row">
          <input
            className="input"
            placeholder="Ej: Desayuno: yogur + fruta / Gym: pierna / Beber 2L..."
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") addItem();
            }}
          />
          <button className="btn" onClick={addItem}>Añadir</button>
        </div>

        <div className="hint">
          Tip: toca un item para editarlo rápido. Mantén esto siempre “fácil de cambiar sobre la marcha”.
        </div>
      </IOSCard>

      <div className="spacer" />

      <IOSCard>
        <div className="cardTitle">Lo que toca hoy</div>

        {!items ? (
          <div className="subtle">Cargando…</div>
        ) : items.length === 0 ? (
          <div className="subtle">Aún no hay nada para hoy. Añade tu primera comida/hábito/entreno arriba.</div>
        ) : (
          <div className="list">
            {items.map((item) => (
              <div key={item.id} className={`listItem ${item.done ? "done" : ""}`}>
                <label className="check">
                  <input
                    type="checkbox"
                    checked={item.done}
                    onChange={(e) => toggleDone(item.id, e.target.checked)}
                  />
                </label>

                <div className="itemMain" onClick={() => quickEdit(item)}>
                  <div className="itemTop">
                    <div className="time">{item.timeHHMM}</div>
                    <div className="pill">{item.type}</div>
                  </div>
                  <div className="title">{item.title}</div>
                </div>

                <button className="ghost" onClick={() => removeItem(item)}>✕</button>
              </div>
            ))}
          </div>
        )}
      </IOSCard>
    </div>
  );
}
