import { NextRequest, NextResponse } from "next/server";
import type { WeatherData, WeatherApiResponse, WeatherApiError } from "@/lib/types";
import { getAllPlanets } from "@/lib/swapi";
import { matchPlanet } from "@/lib/matchPlanet";

const OPENWEATHER_BASE = "https://api.openweathermap.org/data/2.5/weather";

export async function GET(
  req: NextRequest
): Promise<NextResponse<WeatherApiResponse | WeatherApiError>> {
  const city = req.nextUrl.searchParams.get("city");
  if (!city) {
    return NextResponse.json({ error: "city parameter is required" }, { status: 400 });
  }

  const apiKey = process.env.OPENWEATHER_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Server misconfiguration: missing API key" },
      { status: 500 }
    );
  }

  // Fetch weather from OpenWeather — key never leaves the server
  const weatherUrl = `${OPENWEATHER_BASE}?q=${encodeURIComponent(city)}&appid=${apiKey}`;
  const weatherRes = await fetch(weatherUrl);

  if (weatherRes.status === 404) {
    return NextResponse.json({ error: `City "${city}" not found` }, { status: 404 });
  }
  if (!weatherRes.ok) {
    return NextResponse.json(
      { error: "Failed to fetch weather data" },
      { status: 502 }
    );
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const raw: any = await weatherRes.json();

  const tempKelvin: number = raw.main.temp;
  const weather: WeatherData = {
    city: raw.name,
    tempKelvin,
    tempF: Math.round((tempKelvin - 273.15) * (9 / 5) + 32),
    description: raw.weather[0].description as string,
    cloudPercent: raw.clouds.all as number,
    humidity: raw.main.humidity as number,
    windSpeed: raw.wind.speed as number,
    isRaining: (raw.weather[0].main as string).toLowerCase().includes("rain"),
    isFoggy: ["mist", "fog", "haze", "smoke"].includes(
      (raw.weather[0].main as string).toLowerCase()
    ),
  };

  // Fetch all SWAPI planets (cached by Next.js for 24h)
  const planets = await getAllPlanets();
  const match = matchPlanet(planets, weather);

  return NextResponse.json({ weather, match });
}
