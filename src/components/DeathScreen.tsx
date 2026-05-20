"use client";

import { GameState, getAchievements } from "@/lib/game-engine";
import StatsBar from "./StatsBar";

interface DeathScreenProps {
  state: GameState;
  onReplay: () => void;
  onShare: () => void;
}

const ACHIEVEMENT_ICONS: Record<string, string> = {
  "Speed Run": "⚡",
  Centenarian: "💯",
  Genius: "🧠",
  "Lone Wolf": "����",
  Millionaire: "💎",
  "Balanced Life": "⚖️",
  Experienced: "📖",
};

export default function DeathScreen({ state, onReplay, onShare }: DeathScreenProps) {
  const achievements = getAchievements(state);
  const topStat = Object.entries(state.stats).sort(([, a], [, b]) => b - a)[0];
  const totalChoices = state.history.length;

  return (
    <div className="animate-fade-in-up space-y-6 text-center">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-pink">Game Over</h1>
        <p className="text-muted text-lg">{state.causeOfDeath}</p>
      </div>

      <div className="bg-card rounded-2xl p-6 border border-[#2a2a2a] space-y-4">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-2xl font-bold text-pink">{state.age}</p>
            <p className="text-xs text-muted">Age Reached</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-pink">{totalChoices}</p>
            <p className="text-xs text-muted">Choices Made</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-pink capitalize">{topStat[0]}</p>
            <p className="text-xs text-muted">Top Stat</p>
          </div>
        </div>
      </div>

      <div className="bg-card rounded-2xl p-4 border border-[#2a2a2a]">
        <h3 className="text-sm text-muted mb-3">Final Stats</h3>
        <StatsBar stats={state.stats} />
      </div>

      {achievements.length > 0 && (
        <div className="bg-card rounded-2xl p-4 border border-[#2a2a2a]">
          <h3 className="text-sm text-muted mb-3">Achievements Unlocked</h3>
          <div className="flex flex-wrap gap-2 justify-center">
            {achievements.map((a) => (
              <span
                key={a}
                className="px-3 py-1 rounded-full bg-pink/20 border border-pink/40 text-sm text-pink"
              >
                {ACHIEVEMENT_ICONS[a] || "🏆"} {a}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="flex gap-3">
        <button
          onClick={onShare}
          className="flex-1 py-4 px-6 rounded-xl border-2 border-pink text-pink font-bold
            transition-all duration-200 hover:bg-pink/10 active:scale-[0.98]"
        >
          Share Result
        </button>
        <button
          onClick={onReplay}
          className="flex-1 py-4 px-6 rounded-xl bg-pink text-white font-bold
            transition-all duration-200 hover:bg-pink/80 active:scale-[0.98]"
        >
          New Life
        </button>
      </div>
    </div>
  );
}
