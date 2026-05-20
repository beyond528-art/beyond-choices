"use client";

import { useEffect, useState } from "react";
import { GameEvent, Stats } from "@/lib/game-engine";

interface RevealCardProps {
  event: GameEvent;
  choice: "a" | "b";
  percentage: number;
  statChanges: Partial<Stats>;
  onContinue: () => void;
}

const STAT_LABELS: Record<keyof Stats, string> = {
  happiness: "Happiness",
  health: "Health",
  intelligence: "Intelligence",
  wealth: "Wealth",
  relationships: "Relationships",
};

export default function RevealCard({
  event,
  choice,
  percentage,
  statChanges,
  onContinue,
}: RevealCardProps) {
  const [animatedPercent, setAnimatedPercent] = useState(0);
  const [showStats, setShowStats] = useState(false);
  const chosenOption = choice === "a" ? event.option_a : event.option_b;

  useEffect(() => {
    const duration = 1000;
    const steps = 60;
    const increment = percentage / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= percentage) {
        setAnimatedPercent(percentage);
        clearInterval(timer);
        setTimeout(() => setShowStats(true), 300);
      } else {
        setAnimatedPercent(Math.floor(current));
      }
    }, duration / steps);
    return () => clearInterval(timer);
  }, [percentage]);

  return (
    <div className="animate-fade-in-up space-y-4">
      <div className="bg-card rounded-2xl p-6 border border-[#2a2a2a]">
        <p className="text-sm text-muted mb-2">You chose:</p>
        <p className="text-base font-medium text-pink mb-4">{chosenOption.text}</p>

        <div className="space-y-2">
          <div className="h-4 bg-[#2a2a2a] rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-1000 ease-out"
              style={{
                width: `${animatedPercent}%`,
                background: "linear-gradient(90deg, #ff2d78, #ff6b9d)",
                boxShadow: "0 0 10px rgba(255, 45, 120, 0.5)",
              }}
            />
          </div>
          <p className="text-center text-sm">
            <span className="text-pink font-bold text-lg">{animatedPercent}%</span>
            <span className="text-muted"> of players made the same choice</span>
          </p>
        </div>
      </div>

      {showStats && (
        <div className="bg-card rounded-2xl p-4 border border-[#2a2a2a] animate-fade-in-up">
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(statChanges).map(([key, value]) => {
              if (!value) return null;
              const numValue = value as number;
              return (
                <div
                  key={key}
                  className={`text-sm font-medium ${
                    numValue > 0 ? "text-success" : "text-danger"
                  }`}
                >
                  {STAT_LABELS[key as keyof Stats]}{" "}
                  {numValue > 0 ? `+${numValue}` : numValue}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {showStats && (
        <button
          onClick={onContinue}
          className="w-full py-4 px-6 rounded-xl bg-pink text-white font-bold text-base
            transition-all duration-200 hover:bg-pink/80 hover:shadow-[0_0_25px_rgba(255,45,120,0.4)]
            active:scale-[0.98] animate-fade-in-up"
        >
          Continue →
        </button>
      )}
    </div>
  );
}
