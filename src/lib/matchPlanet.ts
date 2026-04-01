import type { Planet, WeatherData, WeatherVector, PlanetMatch } from "./types";

// ─────────────────────────────────────────────────────────────────────────────
// Planet scale — 20 entries, index i covers score band [i×5, i×5+4]
// Ordered cold → hot along the Hoth-to-Mustafar axis
// ─────────────────────────────────────────────────────────────────────────────
const PLANETS: Planet[] = [
  { name: "Hoth",      climate: "frozen",                       terrain: "tundra, ice caves, mountain ranges"         },
  { name: "Mygeeto",   climate: "frigid, icy, frozen",          terrain: "glaciers, ice canyons, rocky areas"         },
  { name: "Kamino",    climate: "temperate",                    terrain: "ocean, islands"                             },
  { name: "Dathomir",  climate: "temperate",                    terrain: "forests, deserts, savannas, canyons"        },
  { name: "Dagobah",   climate: "murky",                        terrain: "swamp, jungles"                             },
  { name: "Endor",     climate: "temperate",                    terrain: "forests, mountains, lakes, rivers"          },
  { name: "Naboo",     climate: "temperate",                    terrain: "grassy hills, swamps, forests, mountains"   },
  { name: "Alderaan",  climate: "temperate",                    terrain: "grasslands, mountains"                      },
  { name: "Coruscant", climate: "temperate",                    terrain: "cityscape, mountains"                       },
  { name: "Kashyyyk",  climate: "tropical",                     terrain: "jungle, forests, lakes, rivers"             },
  { name: "Yavin IV",  climate: "temperate, tropical",          terrain: "jungle, rainforests, mountains, lakes"      },
  { name: "Felucia",   climate: "hot, humid",                   terrain: "fungal forests"                             },
  { name: "Rodia",     climate: "hot",                          terrain: "jungles, oceans"                            },
  { name: "Bespin",    climate: "temperate",                    terrain: "gas giant"                                  },
  { name: "Utapau",    climate: "temperate, arid",              terrain: "scrublands, savannas, canyons, sinkholes"   },
  { name: "Ryloth",    climate: "temperate, arid, subarctic",   terrain: "mountains, valleys, deserts, tundra"        },
  { name: "Tatooine",  climate: "arid",                         terrain: "desert, canyons, mesas"                     },
  { name: "Geonosis",  climate: "arid",                         terrain: "rock, desert, mountain, barren"             },
  { name: "Sullust",   climate: "superheated",                  terrain: "mountains, volcanoes"                       },
  { name: "Mustafar",  climate: "hot",                          terrain: "volcanoes, lava rivers, mountains"          },
];

export const PLANET_SCALE = PLANETS.map((p) => p.name) as readonly string[];

// ─────────────────────────────────────────────────────────────────────────────
// Linear transformation
//
// The weather vector v ∈ [0,1]^N is transformed to a scalar by:
//
//   raw   = W · v          (dot product, 1×N matrix times N×1 vector)
//   score = (raw − W_MIN) / (W_MAX − W_MIN)   ∈ [0, 1]
//
// W_MIN = Σ min(wᵢ, 0)   (theoretical minimum of W·v)
// W_MAX = Σ max(wᵢ, 0)   (theoretical maximum of W·v)
//
// Because the affine normalization uses the exact theoretical bounds,
// the output is guaranteed ∈ [0, 1] without clamping (numerically clamped
// only to absorb floating-point error).
// ─────────────────────────────────────────────────────────────────────────────

// W: weight vector — positive pushes toward Mustafar, negative toward Hoth
const W = {
  temp:           0.55,  // temperature   — primary driver
  humidity:      -0.15,  // humidity      — dry climates score higher
  precipitation: -0.15,  // precipitation — no rain → higher score
  clouds:        -0.10,  // cloud cover   — clear sky → higher score
  wind:          -0.05,  // wind speed    — calm → slightly higher score
} as const;

const W_VALUES = Object.values(W);
const W_MIN    = W_VALUES.reduce((s, w) => s + Math.min(w, 0), 0); // -0.45
const W_MAX    = W_VALUES.reduce((s, w) => s + Math.max(w, 0), 0); //  0.55
const W_RANGE  = W_MAX - W_MIN;                                      //  1.00

const TEMP_LO  =  0;   // °F  — at or below → 0.0
const TEMP_HI  = 100;  // °F  — at or above → 1.0
const WIND_MAX =  20;  // m/s — at or above → 1.0

function clamp(x: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, x));
}

// ─────────────────────────────────────────────────────────────────────────────
// Public API
// ─────────────────────────────────────────────────────────────────────────────

export function buildWeatherVector(weather: WeatherData): WeatherVector {
  return {
    temp:          clamp((weather.tempF - TEMP_LO) / (TEMP_HI - TEMP_LO), 0, 1),
    humidity:      weather.humidity / 100,
    precipitation: weather.isRaining ? 1.0 : 0.0,
    clouds:        weather.cloudPercent / 100,
    wind:          clamp(weather.windSpeed / WIND_MAX, 0, 1),
  };
}

export function applyTransformation(v: WeatherVector): number {
  const raw =
    W.temp          * v.temp +
    W.humidity      * v.humidity +
    W.precipitation * v.precipitation +
    W.clouds        * v.clouds +
    W.wind          * v.wind;

  return clamp((raw - W_MIN) / W_RANGE, 0, 1);
}

export function matchPlanet(weather: WeatherData): PlanetMatch {
  const vector     = buildWeatherVector(weather);
  const normalized = applyTransformation(vector);
  const score      = Math.round(normalized * 100);
  const index      = Math.min(Math.floor(score / 5), PLANETS.length - 1);

  return {
    planet:        PLANETS[index],
    score,
    weatherVector: vector,
    matchReasons:  buildReasons(weather, score),
  };
}

function buildReasons(weather: WeatherData, score: number): string[] {
  const reasons: string[] = [];

  if      (score <=  9) reasons.push("sub-freezing, glacial temperatures");
  else if (score <= 19) reasons.push("very cold with minimal sunlight");
  else if (score <= 29) reasons.push("cold and overcast");
  else if (score <= 44) reasons.push("cool to mild temperate conditions");
  else if (score <= 59) reasons.push("warm and humid");
  else if (score <= 74) reasons.push("hot with dry or sparse vegetation");
  else if (score <= 89) reasons.push("very hot, arid desert conditions");
  else                  reasons.push("extreme heat, near-volcanic conditions");

  if (weather.isRaining)      reasons.push("active precipitation");
  if (weather.isFoggy)        reasons.push("low visibility — fog or mist");
  if (weather.humidity < 30)  reasons.push("very low humidity (desert-like)");
  if (weather.windSpeed > 10) reasons.push("strong winds");

  return reasons;
}
