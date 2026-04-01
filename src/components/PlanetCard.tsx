import type { PlanetMatch, WeatherVector } from "@/lib/types";
import { PLANET_SCALE } from "@/lib/matchPlanet";

interface Props {
  match: PlanetMatch;
}

export function PlanetCard({ match }: Props) {
  const { planet, score, weatherVector, matchReasons } = match;

  return (
    <div className="rounded-xl bg-sw-gray border border-sw-gold/30 p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-sw-gold">{planet.name}</h2>
        <span className="text-sm font-mono text-sw-gold border border-sw-gold/40 px-2 py-0.5 rounded">
          {score} / 100
        </span>
      </div>

      {/* Planet details */}
      <div className="space-y-1 text-sm text-gray-300">
        <p>
          <span className="text-gray-500 uppercase text-xs tracking-wide mr-2">Climate</span>
          {planet.climate}
        </p>
        <p>
          <span className="text-gray-500 uppercase text-xs tracking-wide mr-2">Terrain</span>
          {planet.terrain}
        </p>
      </div>

      {/* Hoth–Mustafar scale */}
      <ScaleBar score={score} />

      {/* Weather vector breakdown */}
      <WeatherVectorPanel v={weatherVector} />

      {/* Match reasons */}
      {matchReasons.length > 0 && (
        <div className="pt-1 border-t border-white/10">
          <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">Why this planet</p>
          <ul className="space-y-1">
            {matchReasons.map((r) => (
              <li key={r} className="text-sm text-gray-300 flex items-start gap-2">
                <span className="text-sw-gold mt-0.5">›</span>
                {r}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

// ─── Hoth–Mustafar gradient bar ───────────────────────────────────────────────

function ScaleBar({ score }: { score: number }) {
  const gradientStyle = {
    background:
      "linear-gradient(to right, #60a5fa, #34d399, #fde68a, #f97316, #dc2626)",
  };

  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-xs text-gray-500">
        <span>{PLANET_SCALE[0]}</span>
        <span>{PLANET_SCALE[PLANET_SCALE.length - 1]}</span>
      </div>
      <div className="relative h-3 rounded-full overflow-hidden" style={gradientStyle}>
        <div
          className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full
                     bg-white border-2 border-sw-dark shadow-md transition-all duration-500"
          style={{ left: `calc(${score}% - 6px)` }}
        />
      </div>
      <div className="flex justify-between text-xs text-gray-600 px-px">
        {[0, 25, 50, 75, 100].map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
    </div>
  );
}

// ─── Weather vector panel ─────────────────────────────────────────────────────
// Shows each normalized dimension and its weight contribution.
// positive-weight dims are gold, negative-weight dims are blue (they pull toward Hoth).

const VECTOR_DIMS: {
  key: keyof WeatherVector;
  label: string;
  weight: number;
  positive: boolean;
}[] = [
  { key: "temp",          label: "Temperature",   weight: 0.55,  positive: true  },
  { key: "humidity",      label: "Humidity",       weight: -0.15, positive: false },
  { key: "precipitation", label: "Precipitation",  weight: -0.15, positive: false },
  { key: "clouds",        label: "Cloud Cover",    weight: -0.10, positive: false },
  { key: "wind",          label: "Wind Speed",     weight: -0.05, positive: false },
];

function WeatherVectorPanel({ v }: { v: WeatherVector }) {
  return (
    <div className="border-t border-white/10 pt-4 space-y-2">
      <p className="text-xs text-gray-500 uppercase tracking-wide">
        Weather vector <span className="font-mono">v ∈ [0,1]⁵</span>
      </p>
      {VECTOR_DIMS.map(({ key, label, weight, positive }) => {
        const value = v[key];
        return (
          <div key={key} className="grid grid-cols-[1fr_auto] items-center gap-3">
            <div className="space-y-0.5">
              <div className="flex justify-between text-xs">
                <span className="text-gray-400">{label}</span>
                <span className="font-mono text-gray-300">
                  {value.toFixed(2)}
                  <span className={`ml-2 ${positive ? "text-sw-gold" : "text-blue-400"}`}>
                    w={weight > 0 ? "+" : ""}{weight.toFixed(2)}
                  </span>
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    positive ? "bg-sw-gold" : "bg-blue-400"
                  }`}
                  style={{ width: `${value * 100}%` }}
                />
              </div>
            </div>
            {/* Contribution = weight × value */}
            <span className="text-xs font-mono text-gray-600 w-14 text-right">
              {(weight * value >= 0 ? "+" : "")}{(weight * value).toFixed(3)}
            </span>
          </div>
        );
      })}
    </div>
  );
}
