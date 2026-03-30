import type { SwapiPlanet, WeatherData, PlanetMatch } from "./types";

// 20 planets ordered cold → hot. Each occupies a 5-point band on the 0–100 scale.
// Band formula: planet at index i covers scores [i*5, i*5+4], except index 19 → [95, 100]
export const PLANET_SCALE = [
  "Hoth",       //  0– 4  frozen tundra, ice caves
  "Mygeeto",    //  5– 9  glaciers, ice canyons
  "Kamino",     // 10–14  stormy ocean world
  "Dathomir",   // 15–19  misty dark jungles
  "Dagobah",    // 20–24  humid swamp
  "Endor",      // 25–29  cool temperate forest
  "Naboo",      // 30–34  mild grassy hills and lakes
  "Alderaan",   // 35–39  pleasant temperate plains
  "Coruscant",  // 40–44  urban temperate city-world
  "Kashyyyk",   // 45–49  warm jungle canopy
  "Yavin IV",   // 50–54  hot dense jungle
  "Felucia",    // 55–59  hot, humid fungal jungle
  "Rodia",      // 60–64  warm tropical jungle and ocean
  "Bespin",     // 65–69  warm upper-atmosphere gas giant
  "Utapau",     // 70–74  dry scrubland and canyons
  "Ryloth",     // 75–79  hot-side desert, rocky valleys
  "Tatooine",   // 80–84  arid desert, twin suns
  "Geonosis",   // 85–89  barren, rocky, very hot
  "Sullust",    // 90–94  volcanic mountains
  "Mustafar",   // 95–100 superheated lava rivers
] as const;

export type PlanetScaleName = (typeof PLANET_SCALE)[number];

// Real-world temperature bounds anchoring the scale
const TEMP_MIN_F = -40; // Hoth (score 0)
const TEMP_MAX_F = 130; // Mustafar (score 100)

/**
 * Convert weather data to a 0–100 Hoth-to-Mustafar score.
 * Temperature is the primary driver; humidity/precipitation shift it ±5–8 pts.
 */
export function calcWeatherScore(weather: WeatherData): number {
  const base =
    ((weather.tempF - TEMP_MIN_F) / (TEMP_MAX_F - TEMP_MIN_F)) * 100;

  let modifier = 0;
  if (weather.isRaining) modifier -= 5;                               // rain cools the feel
  if (weather.isFoggy) modifier -= 3;                                 // fog = damp & cold
  if (weather.humidity < 30 && weather.tempF > 80) modifier += 5;    // dry heat = more desert
  if (weather.cloudPercent > 75) modifier -= 2;                       // heavy overcast

  return Math.round(Math.min(100, Math.max(0, base + modifier)));
}

export function matchPlanet(
  planets: SwapiPlanet[],
  weather: WeatherData
): PlanetMatch {
  const score = calcWeatherScore(weather);

  // Map score to index: floor(score / 5), clamped to [0, 19]
  const index = Math.min(Math.floor(score / 5), PLANET_SCALE.length - 1);
  const targetName = PLANET_SCALE[index];

  const byName = (name: string) => (p: SwapiPlanet) =>
    p.name.toLowerCase() === name.toLowerCase();

  const planet =
    planets.find(byName(targetName)) ??
    planets.find(byName("Coruscant")) ??
    planets[0];

  return { planet, score, matchReasons: buildReasons(weather, score) };
}

function buildReasons(weather: WeatherData, score: number): string[] {
  const reasons: string[] = [];

  if (score <= 9)       reasons.push("sub-freezing, glacial temperatures");
  else if (score <= 19) reasons.push("very cold with minimal sunlight");
  else if (score <= 29) reasons.push("cold and overcast");
  else if (score <= 44) reasons.push("cool to mild temperate conditions");
  else if (score <= 59) reasons.push("warm and humid");
  else if (score <= 74) reasons.push("hot with dry or sparse vegetation");
  else if (score <= 89) reasons.push("very hot, arid desert conditions");
  else                  reasons.push("extreme heat, near-volcanic conditions");

  if (weather.isRaining)    reasons.push("active precipitation");
  if (weather.isFoggy)      reasons.push("low visibility / fog or mist");
  if (weather.humidity < 30) reasons.push("very low humidity (desert-like)");
  if (weather.windSpeed > 10) reasons.push("strong winds");

  return reasons;
}
