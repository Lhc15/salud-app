import Dexie, { type Table } from "dexie";

export type Profile = {
  id: string;
  name: string;
  createdAt: number;
};

export type DayItem = {
  id: string;
  profileId: string;
  dateISO: string;     // YYYY-MM-DD
  timeHHMM: string;    // HH:MM
  type: "meal" | "habit" | "workout" | "metric" | "note";
  title: string;
  details: string;
  done: boolean;
  createdAt: number;
  updatedAt: number;
};

class AppDB extends Dexie {
  profiles!: Table<Profile, string>;
  dayItems!: Table<DayItem, string>;

  constructor() {
    super("salud_app_db");

    this.version(1).stores({
      profiles: "id, name, createdAt",
      dayItems: "id, profileId, dateISO, timeHHMM, type, done, createdAt, updatedAt",
    });
  }
}

export const db = new AppDB();

// Helpers
export function uid(prefix = "id") {
  return `${prefix}_${Math.random().toString(16).slice(2)}_${Date.now().toString(16)}`;
}
