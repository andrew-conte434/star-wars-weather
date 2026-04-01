import { useQuery } from "@tanstack/react-query";
import { useParams, useNavigate } from "react-router-dom";
import type { WeatherApiResponse, WeatherApiError } from "@/lib/types";
import { WeatherCard } from "@/components/WeatherCard";
import { PlanetCard } from "@/components/PlanetCard";

async function fetchWeather(city: string): Promise<WeatherApiResponse> {
  const res = await fetch(`/api/weather?city=${encodeURIComponent(city)}`);
  const data: WeatherApiResponse | WeatherApiError = await res.json();
  if (!res.ok) throw new Error((data as WeatherApiError).error ?? "Unknown error");
  return data as WeatherApiResponse;
}

export default function City() {
  const { city = "" } = useParams<{ city: string }>();
  const navigate = useNavigate();
  const decodedCity = decodeURIComponent(city);

  const { data, isPending, isError, error } = useQuery({
    queryKey: ["weather", decodedCity],
    queryFn: () => fetchWeather(decodedCity),
  });

  return (
    <main className="flex flex-col items-center min-h-screen px-4 py-12 gap-8">
      <button
        onClick={() => navigate("/")}
        className="self-start text-sw-gold hover:underline text-sm"
      >
        ← Back
      </button>

      <h1 className="text-3xl font-bold text-sw-gold capitalize">{decodedCity}</h1>

      {isPending && (
        <p className="text-gray-400 animate-pulse">Scanning the galaxy...</p>
      )}

      {isError && (
        <p className="text-red-400">{(error as Error).message}</p>
      )}

      {data && (
        <div className="w-full max-w-md space-y-4">
          <WeatherCard weather={data.weather} />
          <PlanetCard match={data.match} />
        </div>
      )}
    </main>
  );
}
