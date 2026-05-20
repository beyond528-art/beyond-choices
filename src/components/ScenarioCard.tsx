"use client";

import { GameEvent } from "@/lib/game-engine";

interface ScenarioCardProps {
  event: GameEvent;
  onChoice: (choice: "a" | "b") => void;
  disabled?: boolean;
}

export default function ScenarioCard({ event, onChoice, disabled }: ScenarioCardProps) {
  return (
    <div className="animate-fade-in-up">
      <div className="bg-card rounded-2xl p-6 border border-[#2a2a2a] mb-4">
        <p className="text-lg leading-relaxed text-center">{event.text}</p>
      </div>

      <div className="space-y-3">
        <button
          onClick={() => onChoice("a")}
          disabled={disabled}
          className="w-full py-4 px-6 rounded-xl border-2 border-pink text-white font-medium text-base
            transition-all duration-200 hover:bg-pink/10 hover:shadow-[0_0_20px_rgba(255,45,120,0.2)]
            active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed bg-card"
        >
          {event.option_a.text}
        </button>

        <button
          onClick={() => onChoice("b")}
          disabled={disabled}
          className="w-full py-4 px-6 rounded-xl border-2 border-pink-soft text-white font-medium text-base
            transition-all duration-200 hover:bg-pink-soft/10 hover:shadow-[0_0_20px_rgba(255,107,157,0.2)]
            active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed bg-card"
        >
          {event.option_b.text}
        </button>
      </div>
    </div>
  );
}
