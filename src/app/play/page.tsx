"use client";

import { useState, useCallback, useEffect } from "react";
import {
  GameState,
  GameEvent,
  createNewGame,
  selectEvent,
  applyChoice,
  advanceAge,
  getStageForAge,
  updateStreak,
} from "@/lib/game-engine";
import StatsBar from "@/components/StatsBar";
import ScenarioCard from "@/components/ScenarioCard";
import RevealCard from "@/components/RevealCard";
import DeathScreen from "@/components/DeathScreen";

type Phase = "scenario" | "reveal" | "dead";

export default function PlayPage() {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [currentEvent, setCurrentEvent] = useState<GameEvent | null>(null);
  const [phase, setPhase] = useState<Phase>("scenario");
  const [lastChoice, setLastChoice] = useState<"a" | "b" | null>(null);
  const [percentage, setPercentage] = useState(50);
  const [statChanges, setStatChanges] = useState<Record<string, number>>({});

  const startGame = useCallback(() => {
    const state = createNewGame();
    const advanced = advanceAge(state);
    const event = selectEvent(advanced);
    setGameState(advanced);
    setCurrentEvent(event);
    setPhase("scenario");
    setLastChoice(null);
    updateStreak();
  }, []);

  useEffect(() => {
    startGame();
  }, [startGame]);

  const handleChoice = (choice: "a" | "b") => {
    if (!gameState || !currentEvent) return;

    const effects = choice === "a" ? currentEvent.option_a.effects : currentEvent.option_b.effects;
    const newState = applyChoice(gameState, currentEvent, choice);

    setStatChanges(effects as Record<string, number>);
    setLastChoice(choice);
    setGameState(newState);

    const fakePercentage = Math.floor(Math.random() * 45) + 30;
    setPercentage(fakePercentage);

    if (!newState.isAlive) {
      setTimeout(() => setPhase("dead"), 1500);
    } else {
      setPhase("reveal");
    }
  };

  const handleContinue = () => {
    if (!gameState) return;

    const advanced = advanceAge(gameState);
    if (!advanced.isAlive) {
      setGameState(advanced);
      setPhase("dead");
      return;
    }

    const event = selectEvent(advanced);
    if (!event) {
      setGameState({ ...advanced, isAlive: false, causeOfDeath: `Lived a full life and passed away at age ${advanced.age}` });
      setPhase("dead");
      return;
    }

    setGameState(advanced);
    setCurrentEvent(event);
    setPhase("scenario");
    setLastChoice(null);
  };

  const handleShare = () => {
    if (!gameState) return;
    const text = `I lived to age ${gameState.age} in Beyond Choices! 🎮\n\nMy life ended: ${gameState.causeOfDeath}\n\nCan you do better? Play now!`;
    if (navigator.share) {
      navigator.share({ title: "Beyond Choices", text });
    } else {
      navigator.clipboard.writeText(text);
      alert("Result copied to clipboard!");
    }
  };

  if (!gameState || !currentEvent) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-pink text-xl">Loading your life...</div>
      </div>
    );
  }

  const stage = getStageForAge(gameState.age);
  const stageLabels: Record<string, string> = {
    childhood: "Childhood",
    teen: "Teenage Years",
    young_adult: "Young Adult",
    adult: "Adulthood",
    middle_age: "Middle Age",
    senior: "Golden Years",
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b border-[#2a2a2a] px-4 py-3">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <h1 className="text-sm font-bold text-pink tracking-wide">BEYOND CHOICES</h1>
          <div className="flex items-center gap-3">
            <span className="text-xs text-muted">{stageLabels[stage]}</span>
            <span className="text-sm font-bold bg-pink/20 text-pink px-2 py-0.5 rounded-full">
              Age {gameState.age}
            </span>
          </div>
        </div>
      </header>

      {/* Stats */}
      <div className="px-4 py-3 border-b border-[#1a1a1a]">
        <div className="max-w-md mx-auto">
          <StatsBar
            stats={gameState.stats}
            changes={phase === "reveal" ? statChanges : undefined}
            showChanges={phase === "reveal"}
          />
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 flex items-center px-4 py-6">
        <div className="max-w-md mx-auto w-full">
          {phase === "dead" ? (
            <DeathScreen state={gameState} onReplay={startGame} onShare={handleShare} />
          ) : phase === "reveal" && lastChoice ? (
            <RevealCard
              event={currentEvent}
              choice={lastChoice}
              percentage={percentage}
              statChanges={statChanges}
              onContinue={handleContinue}
            />
          ) : (
            <ScenarioCard event={currentEvent} onChoice={handleChoice} />
          )}
        </div>
      </main>

      {/* Streak indicator */}
      {gameState.streak > 0 && (
        <div className="fixed top-3 right-20 text-xs text-muted bg-card px-3 py-1.5 rounded-full border border-[#2a2a2a] z-20">
          🔥 {gameState.streak} day streak
        </div>
      )}
    </div>
  );
}
