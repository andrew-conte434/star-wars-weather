import type { PlanetMatch } from "@/lib/types";
import { PLANET_SCALE } from "@/lib/matchPlanet";

interface Props {
  match: PlanetMatch;
}

export function PlanetCard({ match }: Props) {
  const { planet, score, matchReasons } = match;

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

function ScaleBar({ score }: { score: number }) {
  // Gradient: ice blue → gold → orange-red → lava red
  const gradientStyle = {
    background:
      "linear-gradient(to right, #60a5fa, #34d399, #fde68a, #f97316, #dc2626)",
  };

  // Which planet name sits at each end
  const cold = PLANET_SCALE[0];  // Hoth
  const hot  = PLANET_SCALE[19]; // Mustafar

  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-xs text-gray-500">
        <span>{cold}</span>
        <span>{hot}</span>
      </div>

      {/* Track */}
      <div className="relative h-3 rounded-full overflow-hidden" style={gradientStyle}>
        {/* Thumb */}
        <div
          className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full
                     bg-white border-2 border-sw-dark shadow-md transition-all duration-500"
          style={{ left: `calc(${score}% - 6px)` }}
        />
      </div>

      {/* Tick marks for every 5th planet (every 25 pts) */}
      <div className="flex justify-between text-xs text-gray-600 px-px">
        {[0, 25, 50, 75, 100].map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
    </div>
  );
}
