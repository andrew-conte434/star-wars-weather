import type { SwapiPlanet, SwapiPlanetPage } from "./types";

const SWAPI_BASE = "https://swapi.dev/api";

// Fetch all planets across all pages (SWAPI paginates at 10 per page)
export async function getAllPlanets(): Promise<SwapiPlanet[]> {
  const planets: SwapiPlanet[] = [];
  let url: string | null = `${SWAPI_BASE}/planets/`;

  while (url) {
    const res = await fetch(url, { next: { revalidate: 86400 } }); // cache 24h
    if (!res.ok) throw new Error(`SWAPI error: ${res.status}`);
    const page: SwapiPlanetPage = await res.json();
    planets.push(...page.results);
    url = page.next;
  }

  return planets;
}
