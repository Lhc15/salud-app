"use client";

import IOSCard from "../../components/IOSCard";
import { useActiveProfile } from "../../lib/useActiveProfile";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../../lib/db";

export default function StatsPage() {
  const { activeProfileId, profileName } = useActiveProfile();

  const allItems = useLiveQuery(async () => {
    if (!activeProfileId) return [];
    return db.dayItems.where({ profileId: activeProfileId }).toArray();
  }, [activeProfileId]);

  const total = allItems?.length ?? 0;
  const done = allItems?.filter((i) => i.done).length ?? 0;
  const adherence = total === 0 ? 0 : Math.round((done / total) * 100);

  return (
    <div className="page">
      <div className="sectionHeader">
        <div>
          <div className="h1">Estadísticas</div>
          <div className="subtle">Perfil: <strong>{profileName || "—"}</strong></div>
        </div>
      </div>

      <IOSCard>
        <div className="cardTitle">Adherencia general (MVP)</div>
        <div className="metricRow">
          <div className="metricBox">
            <div className="metricValue">{adherence}%</div>
            <div className="metricLabel">Cumplimiento</div>
          </div>
          <div className="metricBox">
            <div className="metricValue">{done}</div>
            <div className="metricLabel">Completadas</div>
          </div>
          <div className="metricBox">
            <div className="metricValue">{total}</div>
            <div className="metricLabel">Registradas</div>
          </div>
        </div>

        <div className="hint">
          Próximo paso: gráficas de peso/medidas, PRs de gym, pasos, rachas de hábitos, resumen semanal.
        </div>
      </IOSCard>
    </div>
  );
}
