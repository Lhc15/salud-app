"use client";

import IOSCard from "../../components/IOSCard";
import { useActiveProfile } from "../../lib/useActiveProfile";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../../lib/db";
import { getISODateLocal } from "../../lib/time";
import { useMemo } from "react";

export default function CalendarPage() {
  const { activeProfileId, profileName } = useActiveProfile();
  const todayISO = useMemo(() => getISODateLocal(new Date()), []);

  const todayItems = useLiveQuery(async () => {
    if (!activeProfileId) return [];
    return db.dayItems.where({ profileId: activeProfileId, dateISO: todayISO }).toArray();
  }, [activeProfileId, todayISO]);

  const doneCount = todayItems?.filter(i => i.done).length ?? 0;
  const totalCount = todayItems?.length ?? 0;

  return (
    <div className="page">
      <div className="sectionHeader">
        <div>
          <div className="h1">Calendario</div>
          <div className="subtle">Perfil: <strong>{profileName || "—"}</strong></div>
        </div>
      </div>

      <IOSCard>
        <div className="cardTitle">MVP</div>
        <div className="subtle">
          Aquí montaremos mensual/semanal tipo iOS (con puntos por comidas/entrenos/hábitos).
          De momento, un resumen del día:
        </div>

        <div className="metricRow">
          <div className="metricBox">
            <div className="metricValue">{doneCount}</div>
            <div className="metricLabel">Hecho hoy</div>
          </div>
          <div className="metricBox">
            <div className="metricValue">{totalCount}</div>
            <div className="metricLabel">Total hoy</div>
          </div>
        </div>
      </IOSCard>
    </div>
  );
}
