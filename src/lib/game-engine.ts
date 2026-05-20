import { events } from "@/data/events";

export interface Stats {
  happiness: number;
  health: number;
  intelligence: number;
  wealth: number;
  relationships: number;
}

export interface GameEvent {
  id: string;
  age_range: [number, number];
  stage: string;
  text: string;
  option_a: { text: string; effects: Partial<Stats> };
  option_b: { text: string; effects: Partial<Stats> };
  requires?: string | null;
  unlocks?: string[];
}

export interface LifeMoment {
  age: number;
  event: GameEvent;
  choice: "a" | "b";
  statsAfter: Stats;
}

export interface GameState {
  age: number;
  stats: Stats;
  history: LifeMoment[];
  unlockedEvents: string[];
  usedEvents: string[];
  isAlive: boolean;
  causeOfDeath: string | null;
  streak: number;
}

const INITIAL_STATS: Stats = {
  happiness: 70,
  health: 80,
  intelligence: 50,
  wealth: 40,
  relationships: 60,
};

const AGE_JUMPS: Record<string, number[]> = {
  childhood: [5, 7, 9, 11],
  teen: [13, 14, 15, 16, 17],
  young_adult: [18, 19, 20, 21, 23, 25],
  adult: [27, 30, 33, 36, 40, 45, 50],
  middle_age: [52, 55, 58, 60, 63, 65],
  senior: [67, 70, 73, 76, 80, 85, 90, 95, 100],
};

export function createNewGame(): GameState {
  return {
    age: 0,
    stats: { ...INITIAL_STATS },
    history: [],
    unlockedEvents: [],
    usedEvents: [],
    isAlive: true,
    causeOfDeath: null,
    streak: getStreak(),
  };
}

export function getNextAge(currentAge: number): number {
  const allAges = Object.values(AGE_JUMPS).flat().sort((a, b) => a - b);
  const next = allAges.find((a) => a > currentAge);
  return next ?? currentAge + 5;
}

export function getStageForAge(age: number): string {
  if (age <= 12) return "childhood";
  if (age <= 17) return "teen";
  if (age <= 25) return "young_adult";
  if (age <= 50) return "adult";
  if (age <= 65) return "middle_age";
  return "senior";
}

export function selectEvent(state: GameState): GameEvent | null {
  const stage = getStageForAge(state.age);

  const available = events.filter((e) => {
    if (state.usedEvents.includes(e.id)) return false;
    if (e.stage !== stage) return false;
    if (e.age_range[0] > state.age || e.age_range[1] < state.age) return false;
    if (e.requires && !state.unlockedEvents.includes(e.requires)) return false;
    return true;
  });

  if (available.length === 0) return null;

  const idx = Math.floor(Math.random() * available.length);
  return available[idx];
}

export function applyChoice(
  state: GameState,
  event: GameEvent,
  choice: "a" | "b"
): GameState {
  const effects = choice === "a" ? event.option_a.effects : event.option_b.effects;
  const newStats = { ...state.stats };

  for (const [key, value] of Object.entries(effects)) {
    const statKey = key as keyof Stats;
    newStats[statKey] = Math.max(0, Math.min(100, newStats[statKey] + (value as number)));
  }

  const moment: LifeMoment = {
    age: state.age,
    event,
    choice,
    statsAfter: { ...newStats },
  };

  const newUnlocked = [...state.unlockedEvents];
  if (event.unlocks) {
    newUnlocked.push(...event.unlocks);
  }

  const newState: GameState = {
    ...state,
    stats: newStats,
    history: [...state.history, moment],
    unlockedEvents: newUnlocked,
    usedEvents: [...state.usedEvents, event.id],
  };

  const deathCheck = checkDeath(newState);
  if (deathCheck) {
    newState.isAlive = false;
    newState.causeOfDeath = deathCheck;
  }

  return newState;
}

export function advanceAge(state: GameState): GameState {
  const nextAge = getNextAge(state.age);

  if (nextAge > 100) {
    return { ...state, isAlive: false, causeOfDeath: "Died peacefully of old age at 100" };
  }

  const agingHealthLoss = state.age > 60 ? Math.floor(Math.random() * 5) + 2 : 0;
  const newStats = {
    ...state.stats,
    health: Math.max(0, state.stats.health - agingHealthLoss),
  };

  const newState = { ...state, age: nextAge, stats: newStats };

  if (newStats.health <= 0) {
    return { ...newState, isAlive: false, causeOfDeath: `Passed away from declining health at age ${nextAge}` };
  }

  return newState;
}

function checkDeath(state: GameState): string | null {
  if (state.stats.health <= 0) {
    return `Died from health complications at age ${state.age}`;
  }
  if (state.stats.happiness <= 0 && state.stats.relationships <= 0) {
    return `Gave up on life at age ${state.age}`;
  }
  if (state.age >= 90 && state.stats.health < 20 && Math.random() < 0.3) {
    return `Passed away peacefully in sleep at age ${state.age}`;
  }
  return null;
}

export function getStreak(): number {
  if (typeof window === "undefined") return 0;
  const data = localStorage.getItem("bc_streak");
  if (!data) return 0;
  const { count, lastPlayed } = JSON.parse(data);
  const today = new Date().toDateString();
  const yesterday = new Date(Date.now() - 86400000).toDateString();
  if (lastPlayed === today) return count;
  if (lastPlayed === yesterday) return count;
  return 0;
}

export function updateStreak(): number {
  if (typeof window === "undefined") return 0;
  const data = localStorage.getItem("bc_streak");
  const today = new Date().toDateString();

  if (!data) {
    localStorage.setItem("bc_streak", JSON.stringify({ count: 1, lastPlayed: today }));
    return 1;
  }

  const { count, lastPlayed } = JSON.parse(data);
  if (lastPlayed === today) return count;

  const yesterday = new Date(Date.now() - 86400000).toDateString();
  const newCount = lastPlayed === yesterday ? count + 1 : 1;
  localStorage.setItem("bc_streak", JSON.stringify({ count: newCount, lastPlayed: today }));
  return newCount;
}

export function getAchievements(state: GameState): string[] {
  const earned: string[] = [];

  if (state.age < 20 && !state.isAlive) earned.push("Speed Run");
  if (state.age >= 100) earned.push("Centenarian");
  if (state.stats.intelligence >= 100) earned.push("Genius");
  if (state.stats.relationships <= 5 && state.isAlive) earned.push("Lone Wolf");
  if (state.stats.wealth >= 100) earned.push("Millionaire");
  if (
    state.stats.happiness >= 70 &&
    state.stats.health >= 70 &&
    state.stats.intelligence >= 70 &&
    state.stats.wealth >= 70 &&
    state.stats.relationships >= 70
  ) {
    earned.push("Balanced Life");
  }
  if (state.history.length >= 20) earned.push("Experienced");

  return earned;
}
