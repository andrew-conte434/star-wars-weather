import type { WeatherData } from "@/lib/types";

interface Props {
  weather: WeatherData;
}

export function WeatherCard({ weather }: Props) {
  return (
    <div className="rounded-xl bg-sw-gray border border-white/10 p-6 space-y-3">
      <h2 className="text-xl font-bold text-sw-gold">{weather.city}</h2>
      <p className="text-4xl font-semibold">{weather.tempF}°F</p>
      <p className="capitalize text-gray-300">{weather.description}</p>
      <div className="grid grid-cols-3 gap-3 text-sm text-gray-400 pt-2">
        <Stat label="Humidity" value={`${weather.humidity}%`} />
        <Stat label="Clouds" value={`${weather.cloudPercent}%`} />
        <Stat label="Wind" value={`${weather.windSpeed} m/s`} />
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col">
      <span className="text-xs uppercase tracking-wide">{label}</span>
      <span className="text-white font-medium">{value}</span>
    </div>
  );
}
