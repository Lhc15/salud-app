"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/", label: "Hoy", icon: "●" },
  { href: "/calendar", label: "Calendario", icon: "▦" },
  { href: "/stats", label: "Progreso", icon: "◔" },
  { href: "/settings", label: "Ajustes", icon: "⚙︎" },
];

export default function TabBar() {
  const pathname = usePathname();

  return (
    <nav className="tabBar" aria-label="Navegación">
      {tabs.map((t) => {
        const active = pathname === t.href;
        return (
          <Link key={t.href} href={t.href} className={`tab ${active ? "active" : ""}`}>
            <div className="tabIcon">{t.icon}</div>
            <div className="tabLabel">{t.label}</div>
          </Link>
        );
      })}
    </nav>
  );
}
