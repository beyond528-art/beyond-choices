"use client";

import { Stats } from "@/lib/game-engine";

const STAT_CONFIG: { key: keyof Stats; label: string; emoji: string }[] = [
  { key: "happiness", label: "Happiness", emoji: "😊" },
  { key: "health", label: "Health", emoji: "❤️" },
  { key: "intelligence", label: "Intelligence", emoji: "🧠" },
  { key: "wealth", label: "Wealth", emoji: "💰" },
  { key: "relationships", label: "Relationships", emoji: "👥" },
];

interface StatsBarProps {
  stats: Stats;
  changes?: Partial<Stats>;
  showChanges?: boolean;
}

export default function StatsBar({ stats, changes, showChanges }: StatsBarProps) {
  return (
    <div className="space-y-2 w-full">
      {STAT_CONFIG.map(({ key, label, emoji }) => {
        const value = stats[key];
        const change = changes?.[key] ?? 0;
        return (
          <div key={key} className="flex items-center gap-2">
            <span className="text-sm w-6">{emoji}</span>
            <span className="text-xs text-muted w-24 hidden sm:block">{label}</span>
            <div className="flex-1 h-3 bg-[#2a2a2a] rounded-full overflow-hidden relative">
              <div
                className="h-full rounded-full transition-all duration-700 ease-out"
                style={{
                  width: `${value}%`,
                  background:
                    value > 60
                      ? "linear-gradient(90deg, #ff2d78, #ff6b9d)"
                      : value > 30
                      ? "linear-gradient(90deg, #ff6b9d, #ffaa55)"
                      : "linear-gradient(90deg, #ff4444, #ff6644)",
                }}
              />
            </div>
            <span className="text-xs text-muted w-8 text-right">{value}</span>
            {showChanges && change !== 0 && (
              <span
                className={`text-xs font-bold w-8 ${
                  change > 0 ? "text-success" : "text-danger"
                } animate-fade-in-up`}
              >
                {change > 0 ? `+${change}` : change}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
