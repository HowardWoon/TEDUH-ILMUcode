// Preset delivery areas in Klang Valley (rounded 0.01 deg grid for location-denied fallback).
export type Area = { id: string; name: string; lat: number; lon: number; grid: string };

export function roundGrid(lat: number, lon: number): string {
  return `${lat.toFixed(2)}_${lon.toFixed(2)}`;
}

const RAW: { id: string; name: string; lat: number; lon: number }[] = [
  { id: "petaling-jaya", name: "Petaling Jaya", lat: 3.11, lon: 101.61 },
  { id: "subang-jaya", name: "Subang Jaya", lat: 3.05, lon: 101.58 },
  { id: "shah-alam", name: "Shah Alam", lat: 3.07, lon: 101.52 },
  { id: "kuala-lumpur", name: "Kuala Lumpur", lat: 3.14, lon: 101.69 },
  { id: "puchong", name: "Puchong", lat: 3.03, lon: 101.62 },
  { id: "cheras", name: "Cheras", lat: 3.1, lon: 101.73 },
  { id: "bangsar", name: "Bangsar", lat: 3.13, lon: 101.67 },
  { id: "damansara", name: "Damansara", lat: 3.15, lon: 101.61 },
  { id: "ampang", name: "Ampang", lat: 3.15, lon: 101.76 },
  { id: "klang", name: "Klang", lat: 3.04, lon: 101.45 },
];

export const AREAS: readonly Area[] = RAW.map((a) => ({ ...a, grid: roundGrid(a.lat, a.lon) }));

export function findArea(nameOrId: string | null | undefined): Area | null {
  if (!nameOrId) return null;
  const q = nameOrId.trim().toLowerCase();
  return AREAS.find((a) => a.id === q || a.name.toLowerCase() === q) ?? null;
}
