import { Router, Request, Response } from "express";
import type { WeatherData, WeatherApiResponse, WeatherApiError } from "../../src/lib/types.js";
import { matchPlanet } from "../../src/lib/matchPlanet.js";

const router = Router();
const OPENWEATHER_BASE = "https://api.openweathermap.org/data/2.5/weather";

router.get("/", async (req: Request, res: Response) => {
  const city = req.query.city as string | undefined;
  if (!city) {
    const err: WeatherApiError = { error: "city parameter is required" };
    res.status(400).json(err);
    return;
  }

  const apiKey = process.env.OPENWEATHER_API_KEY;
  if (!apiKey) {
    const err: WeatherApiError = { error: "Server misconfiguration: missing API key" };
    res.status(500).json(err);
    return;
  }

  const weatherUrl = `${OPENWEATHER_BASE}?q=${encodeURIComponent(city)}&appid=${apiKey}`;
  const weatherRes = await fetch(weatherUrl);

  if (weatherRes.status === 404) {
    const err: WeatherApiError = { error: `City "${city}" not found` };
    res.status(404).json(err);
    return;
  }
  if (!weatherRes.ok) {
    const err: WeatherApiError = { error: "Failed to fetch weather data" };
    res.status(502).json(err);
    return;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const raw: any = await weatherRes.json();
  const tempKelvin: number = raw.main.temp;

  const weather: WeatherData = {
    city: raw.name,
    tempKelvin,
    tempF: Math.round((tempKelvin - 273.15) * (9 / 5) + 32),
    description: raw.weather[0].description,
    cloudPercent: raw.clouds.all,
    humidity: raw.main.humidity,
    windSpeed: raw.wind.speed,
    isRaining: (raw.weather[0].main as string).toLowerCase().includes("rain"),
    isFoggy: ["mist", "fog", "haze", "smoke"].includes(
      (raw.weather[0].main as string).toLowerCase()
    ),
  };

  const body: WeatherApiResponse = { weather, match: matchPlanet(weather) };
  res.json(body);
});

export default router;
