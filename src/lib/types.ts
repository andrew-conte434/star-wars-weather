// --- OpenWeather API response (subset we care about) ---
export interface WeatherData {
  city: string;
  tempKelvin: number;
  tempF: number;
  description: string;
  cloudPercent: number;
  humidity: number;
  windSpeed: number; // m/s
  isRaining: boolean;
  isFoggy: boolean;
}

// --- SWAPI planet (https://swapi.dev/api/planets/) ---
export interface SwapiPlanet {
  name: string;
  climate: string;   // e.g. "arid", "temperate, arboreal"
  terrain: string;   // e.g. "desert", "forests, mountains"
  url: string;
}

export interface SwapiPlanetPage {
  count: number;
  next: string | null;
  previous: string | null;
  results: SwapiPlanet[];
}

// --- Matched result returned to the UI ---
export interface PlanetMatch {
  planet: SwapiPlanet;
  /** 0 = Hoth (frozen) → 100 = Mustafar (volcanic) */
  score: number;
  matchReasons: string[];
}

// --- API route response shape ---
export interface WeatherApiResponse {
  weather: WeatherData;
  match: PlanetMatch;
}

export interface WeatherApiError {
  error: string;
}
