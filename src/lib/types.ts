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

// --- Static planet reference ---
export interface Planet {
  name: string;
  climate: string;
  terrain: string;
}

// --- Normalized weather vector (each component ∈ [0.0, 1.0]) ---
export interface WeatherVector {
  temp: number;          // ≤0°F → 0.0, ≥100°F → 1.0
  humidity: number;      // 0% → 0.0, 100% → 1.0
  precipitation: number; // none → 0.0, raining → 1.0
  clouds: number;        // 0% → 0.0, 100% → 1.0
  wind: number;          // 0 m/s → 0.0, ≥20 m/s → 1.0
}

// --- Matched result returned to the UI ---
export interface PlanetMatch {
  planet: Planet;
  /** 0 = Hoth (frozen) → 100 = Mustafar (volcanic) */
  score: number;
  /** The normalized input vector fed into the linear transformation */
  weatherVector: WeatherVector;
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
