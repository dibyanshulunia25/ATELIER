export type TabId = 1 | 2 | 3 | 4 | 5 | 6;

export interface StudioTabMeta {
  id: TabId;
  code: string;
  brand: string;
  shortName: string;
  discipline: string;
  themeAttr: `tab-${TabId}`;
  isDark: boolean;
}

export const STUDIO_TABS: readonly StudioTabMeta[] = [
  {
    id: 1,
    code: "01",
    brand: "KINETIX LABS",
    shortName: "Kinetix",
    discipline: "Spatial Robotics",
    themeAttr: "tab-1",
    isDark: false,
  },
  {
    id: 2,
    code: "02",
    brand: "Vespera Acoustics",
    shortName: "Vespera",
    discipline: "Planar Audio",
    themeAttr: "tab-2",
    isDark: true,
  },
  {
    id: 3,
    code: "03",
    brand: "VERDANT BIO",
    shortName: "Verdant",
    discipline: "Mycelium Lab",
    themeAttr: "tab-3",
    isDark: true,
  },
  {
    id: 4,
    code: "04",
    brand: "CHRONO LEDGER",
    shortName: "Chrono",
    discipline: "ZK Treasury",
    themeAttr: "tab-4",
    isDark: true,
  },
  {
    id: 5,
    code: "05",
    brand: "SOLSTICE STUDIO",
    shortName: "Solstice",
    discipline: "Brutalist Light",
    themeAttr: "tab-5",
    isDark: false,
  },
  {
    id: 6,
    code: "06",
    brand: "KRYO // LABS",
    shortName: "Kryo",
    discipline: "Cryo Spatial",
    themeAttr: "tab-6",
    isDark: true,
  },
] as const;

export function parseTabId(raw: string | null | undefined): TabId {
  const num = Number(raw);
  if (num === 1 || num === 2 || num === 3 || num === 4 || num === 5 || num === 6) {
    return num;
  }
  return 1;
}
