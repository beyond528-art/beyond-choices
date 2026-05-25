// === BEYOND CHOICES — COMPLETE LIFE SIMULATOR ENGINE ===
// Modeled after BitLife: year-by-year, activities, casino, crime, career, relationships

// --- TYPES ---
export interface Stats {
  happiness: number;
  health: number;
  intelligence: number;
  looks: number;
}

export interface GameState {
  age: number;
  name: string;
  gender: string;
  stats: Stats;
  money: number;
  salary: number;
  job: Job | null;
  education: Education;
  relationships: Relationship[];
  partner: Relationship | null;
  children: { name: string; age: number; gender: string }[];
  inventory: OwnedItem[];
  investments: Investment[];
  history: HistoryEntry[];
  isAlive: boolean;
  causeOfDeath: string | null;
  achievements: string[];
  totalEarned: number;
  totalSpent: number;
  fame: number; // 0-100
  socialMedia: SocialMediaAccount[];
  karma: number; // 0-100
  prison: PrisonState | null;
  criminalRecord: string[];
  martialArt: MartialArt | null;
  licenses: string[]; // "drivers", "boating", "pilot"
  pendingEvent: LifeEvent | null;
}

export interface Job {
  title: string;
  field: string;
  salary: number;
  yearsWorked: number;
  performance: number; // 0-100
  bossRelation: number; // 0-100
}

export interface Education {
  level: "none" | "elementary" | "middle_school" | "high_school" | "college" | "masters" | "phd";
  gpa: number;
  degree?: string;
  schoolName?: string;
}

export interface Relationship {
  name: string;
  type: "friend" | "partner" | "spouse" | "parent" | "sibling" | "child" | "enemy" | "coworker";
  closeness: number;
  age: number;
  gender: string;
  alive: boolean;
}

export interface OwnedItem {
  name: string;
  category: "car" | "house" | "boat" | "jewelry" | "electronics";
  value: number;
  condition: number;
  year: number;
}

export interface Investment {
  type: string;
  name: string;
  buyPrice: number;
  currentPrice: number;
  quantity: number;
}

export interface SocialMediaAccount {
  platform: string;
  followers: number;
  posts: number;
  verified: boolean;
}

export interface MartialArt {
  style: string;
  belt: string;
  yearsTraining: number;
}

export interface PrisonState {
  yearsLeft: number;
  totalSentence: number;
  escapeAttempts: number;
}

export interface HistoryEntry {
  age: number;
  text: string;
  type: "event" | "job" | "purchase" | "invest" | "relationship" | "education" | "crime" | "casino" | "activity" | "death";
}

export interface LifeEvent {
  id: string;
  text: string;
  choices: { text: string; effects: EventEffects }[];
}

export interface EventEffects {
  happiness?: number;
  health?: number;
  intelligence?: number;
  looks?: number;
  money?: number;
  karma?: number;
  fame?: number;
  customText?: string;
}

export interface JobListing {
  title: string;
  field: string;
  salary: number;
  requiresEducation: Education["level"];
  requiresIntelligence: number;
}

// --- CONSTANTS ---
const MALE_NAMES = ["James", "Liam", "Noah", "Oliver", "Ethan", "Lucas", "Mason", "Logan", "Alex", "Daniel", "Jack", "Ryan", "Leo", "Max", "Ben", "Sam", "Jake", "Owen", "Kai", "Zane", "Marcus", "David", "Chris", "Tyler", "Kevin", "Aaron", "Derek", "Brad", "Miguel", "Andre"];
const FEMALE_NAMES = ["Emma", "Olivia", "Ava", "Sophia", "Mia", "Luna", "Chloe", "Ella", "Lily", "Aria", "Zoe", "Nora", "Ivy", "Maya", "Ruby", "Isla", "Alice", "Jade", "Nova", "Iris", "Bella", "Sarah", "Kayla", "Tina", "Rachel", "Monica", "Jessica", "Taylor", "Maria", "Elena"];
const LAST_NAMES = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Wilson", "Moore", "Taylor", "Clark", "Lewis", "Lee", "Walker", "Hall", "Young", "King", "Wright", "Hill", "Scott", "Green", "Adams", "Baker", "Nelson", "Carter", "Mitchell", "Perez", "Roberts", "Turner"];

const MARTIAL_ARTS = ["Karate", "Jiu-Jitsu", "Taekwondo", "Kung Fu", "Judo", "Boxing", "Muay Thai"];
const BELT_ORDER = ["White", "Yellow", "Orange", "Green", "Blue", "Purple", "Brown", "Black"];
const SOCIAL_PLATFORMS = ["Instagram", "TikTok", "YouTube", "Twitter"];

function randName(gender: string): string {
  const firsts = gender === "male" ? MALE_NAMES : FEMALE_NAMES;
  return pick(firsts) + " " + pick(LAST_NAMES);
}

function rand(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

// --- GAME CREATION ---
export function createNewGame(name: string, gender: string): GameState {
  const motherName = randName("female");
  const fatherName = randName("male");
  const siblingChance = Math.random();
  const relationships: Relationship[] = [
    { name: motherName, type: "parent", closeness: rand(70, 100), age: rand(22, 35), gender: "female", alive: true },
    { name: fatherName, type: "parent", closeness: rand(50, 90), age: rand(24, 40), gender: "male", alive: true },
  ];
  if (siblingChance > 0.5) {
    const sibGender = Math.random() > 0.5 ? "male" : "female";
    relationships.push({ name: randName(sibGender), type: "sibling", closeness: rand(50, 80), age: rand(1, 10), gender: sibGender, alive: true });
  }

  return {
    age: 0,
    name,
    gender,
    stats: { happiness: rand(50, 80), health: rand(70, 95), intelligence: rand(20, 60), looks: rand(30, 80) },
    money: 0,
    salary: 0,
    job: null,
    education: { level: "none", gpa: 0 },
    relationships,
    partner: null,
    children: [],
    inventory: [],
    investments: [],
    history: [{ age: 0, text: `${name} was born in a hospital. Mother: ${motherName}, Father: ${fatherName}.`, type: "event" }],
    isAlive: true,
    causeOfDeath: null,
    achievements: [],
    totalEarned: 0,
    totalSpent: 0,
    fame: 0,
    socialMedia: [],
    karma: 50,
    prison: null,
    criminalRecord: [],
    martialArt: null,
    licenses: [],
    pendingEvent: null,
  };
}

// --- AGE UP ---
export function ageUp(state: GameState): { state: GameState; events: string[]; lifeEvent: LifeEvent | null } {
  let s: GameState = {
    ...state,
    age: state.age + 1,
    stats: { ...state.stats },
    relationships: state.relationships.map(r => ({ ...r, age: r.age + 1 })),
    children: state.children.map(c => ({ ...c, age: c.age + 1 })),
    investments: state.investments.map(i => ({ ...i })),
    history: [...state.history],
    socialMedia: state.socialMedia.map(sm => ({ ...sm })),
    pendingEvent: null,
  };
  const events: string[] = [];

  // Prison check
  if (s.prison) {
    s.prison = { ...s.prison, yearsLeft: s.prison.yearsLeft - 1 };
    if (s.prison.yearsLeft <= 0) {
      events.push("You were released from prison!");
      s.prison = null;
      s.stats.happiness = clamp(s.stats.happiness + 15, 0, 100);
    } else {
      events.push(`Year ${s.prison.totalSentence - s.prison.yearsLeft + 1} in prison. ${s.prison.yearsLeft} years remaining.`);
      s.stats.happiness = clamp(s.stats.happiness - 8, 0, 100);
      s.stats.health = clamp(s.stats.health - 3, 0, 100);
      // Auto-generate life event
      const evt = generateLifeEvent(s);
      return { state: s, events, lifeEvent: evt };
    }
  }

  // Salary
  if (s.job) {
    s.job = { ...s.job, yearsWorked: s.job.yearsWorked + 1 };
    const annualPay = s.job.salary;
    s.money += annualPay;
    s.totalEarned += annualPay;
    events.push(`Earned $${annualPay.toLocaleString()} as a ${s.job.title}.`);

    // Random promotion (based on performance + years)
    if (s.job.performance > 70 && s.job.yearsWorked > 2 && Math.random() < 0.15) {
      const raise = Math.floor(s.job.salary * (rand(10, 25) / 100));
      s.job = { ...s.job, salary: s.job.salary + raise };
      s.salary = s.job.salary;
      events.push(`Got promoted! Salary: $${s.job.salary.toLocaleString()}/yr (+$${raise.toLocaleString()}).`);
      s.stats.happiness = clamp(s.stats.happiness + 8, 0, 100);
    }

    // Random fired (low performance)
    if (s.job.performance < 30 && Math.random() < 0.2) {
      events.push(`Fired from ${s.job.title} for poor performance!`);
      s.job = null;
      s.salary = 0;
      s.stats.happiness = clamp(s.stats.happiness - 15, 0, 100);
    }
  }

  // Social media growth
  for (const sm of s.socialMedia) {
    const growth = Math.floor(sm.followers * (rand(1, 5) / 100)) + rand(0, 100);
    sm.followers += growth;
    if (sm.followers > 100000 && s.fame < 30) s.fame = 30;
    if (sm.followers > 500000 && s.fame < 60) s.fame = 60;
    if (sm.followers > 1000000 && s.fame < 80) s.fame = 80;
  }

  // Investment price changes
  for (const inv of s.investments) {
    const volatility = inv.type === "Crypto" ? 0.4 : inv.type === "Stock" ? 0.2 : 0.1;
    const change = (Math.random() - 0.45) * volatility;
    inv.currentPrice = Math.max(1, Math.round(inv.currentPrice * (1 + change)));
  }

  // Relationship changes
  for (const r of s.relationships) {
    if (!r.alive) continue;
    const drift = rand(-3, 3);
    r.closeness = clamp(r.closeness + drift, 0, 100);
    // Parent death chance
    if (r.type === "parent" && r.age > 65 && Math.random() < (r.age - 65) * 0.02) {
      r.alive = false;
      events.push(`Your ${r.gender === "female" ? "mother" : "father"} ${r.name} passed away at age ${r.age}.`);
      s.stats.happiness = clamp(s.stats.happiness - 20, 0, 100);
      s.history.push({ age: s.age, text: `${r.name} passed away.`, type: "event" });
    }
  }

  // Auto education progression
  if (s.age === 6) { s.education = { level: "elementary", gpa: rand(20, 40) / 10, schoolName: pick(["Maple Elementary", "Oak Grove Elementary", "Sunset Elementary", "Pine Hill Elementary"]) }; events.push(`Started ${s.education.schoolName}.`); }
  if (s.age === 11) { s.education = { ...s.education, level: "middle_school", schoolName: pick(["Lincoln Middle School", "Roosevelt Middle", "Westview Middle", "Central Middle"]) }; events.push(`Started ${s.education.schoolName}.`); }
  if (s.age === 14) { s.education = { ...s.education, level: "high_school", gpa: rand(20, 40) / 10, schoolName: pick(["Westfield High", "Central High", "Northview High", "Valley High"]) }; events.push(`Started ${s.education.schoolName}.`); }
  if (s.age === 18 && s.education.level === "high_school") { events.push("Graduated high school!"); s.stats.intelligence = clamp(s.stats.intelligence + 5, 0, 100); }

  // Aging effects
  if (s.age > 40) s.stats.health = clamp(s.stats.health - rand(0, 2), 0, 100);
  if (s.age > 55) s.stats.health = clamp(s.stats.health - rand(1, 3), 0, 100);
  if (s.age > 70) s.stats.health = clamp(s.stats.health - rand(2, 5), 0, 100);
  if (s.age > 50) s.stats.looks = clamp(s.stats.looks - rand(0, 2), 0, 100);

  // Item depreciation
  for (const item of s.inventory) {
    item.condition = Math.max(0, item.condition - rand(1, 5));
    if (item.category === "car") item.value = Math.max(0, Math.floor(item.value * 0.92));
  }

  // Death check
  if (s.stats.health <= 0) {
    s.isAlive = false;
    s.causeOfDeath = pick(["heart failure", "organ failure", "a stroke", "cancer"]);
    s.causeOfDeath = `Died of ${s.causeOfDeath} at age ${s.age}.`;
    events.push(s.causeOfDeath);
    s.history.push({ age: s.age, text: s.causeOfDeath, type: "death" });
  } else if (s.age > 75 && Math.random() < (s.age - 75) * 0.025) {
    s.isAlive = false;
    s.causeOfDeath = s.age > 90
      ? `Passed away peacefully in sleep at age ${s.age}.`
      : `Died of natural causes at age ${s.age}.`;
    events.push(s.causeOfDeath);
    s.history.push({ age: s.age, text: s.causeOfDeath, type: "death" });
  }

  // Achievements
  s.achievements = checkAchievements(s);

  // Generate a random life event with choices
  const lifeEvent = s.isAlive ? generateLifeEvent(s) : null;

  return { state: s, events, lifeEvent };
}

// --- LIFE EVENTS (pop-up choices) ---
function generateLifeEvent(s: GameState): LifeEvent | null {
  if (Math.random() > 0.7) return null; // 70% chance of an event each year
  const pool: LifeEvent[] = [];

  // CHILDHOOD (5-12)
  if (s.age >= 5 && s.age <= 12) {
    pool.push(
      { id: "bully1", text: "A kid at school keeps pushing you around during recess. What do you do?", choices: [
        { text: "Fight back", effects: { happiness: 5, health: -5, karma: -5, customText: "You punched them! They left you alone but you got detention." } },
        { text: "Tell a teacher", effects: { happiness: 3, karma: 10, customText: "The teacher handled it. The bullying stopped." } },
        { text: "Ignore them", effects: { happiness: -5, karma: 5, customText: "You walked away. They eventually got bored." } },
      ]},
      { id: "pet1", text: "You found a stray kitten in the backyard. It looks hungry.", choices: [
        { text: "Keep it", effects: { happiness: 15, karma: 10, customText: "You adopted the kitten! Named it Whiskers." } },
        { text: "Take it to a shelter", effects: { happiness: 3, karma: 15, customText: "The shelter found it a loving home." } },
        { text: "Leave it alone", effects: { happiness: -3, karma: -5, customText: "You walked away. Hope it's okay..." } },
      ]},
      { id: "school1", text: "Your friend wants to copy your homework before class starts.", choices: [
        { text: "Let them copy", effects: { happiness: 3, intelligence: -2, karma: -5, customText: "They got an A, you got nervous about getting caught." } },
        { text: "Refuse", effects: { happiness: -3, intelligence: 3, karma: 5, customText: "They were annoyed but you did the right thing." } },
      ]},
      { id: "talent1", text: "The school talent show is coming up. Your friends dare you to sign up.", choices: [
        { text: "Sign up and perform", effects: { happiness: 10, looks: 3, fame: 2, customText: "You performed! The crowd loved it!" } },
        { text: "Nah, too embarrassing", effects: { happiness: -2, customText: "You watched from the audience instead." } },
      ]},
    );
  }

  // TEEN (13-17)
  if (s.age >= 13 && s.age <= 17) {
    pool.push(
      { id: "party1", text: "There's a party this weekend. Everyone's going but your parents said no.", choices: [
        { text: "Sneak out", effects: { happiness: 12, karma: -10, customText: "Best night ever! But you feel guilty." } },
        { text: "Stay home", effects: { happiness: -5, karma: 10, intelligence: 3, customText: "You stayed in and studied. Boring but responsible." } },
        { text: "Ask again nicely", effects: { happiness: 5, karma: 5, customText: "They said yes! Honesty works sometimes." } },
      ]},
      { id: "drugs1", text: "At a party, someone offers you a joint. Everyone's watching.", choices: [
        { text: "Try it", effects: { happiness: 5, health: -8, karma: -5, intelligence: -3, customText: "You tried it. Felt weird. Your lungs hurt." } },
        { text: "Decline politely", effects: { happiness: -2, karma: 10, health: 3, customText: "You said no thanks. A few people respected that." } },
        { text: "Leave the party", effects: { happiness: -5, karma: 5, customText: "You left early. Felt like an outsider." } },
      ]},
      { id: "crush1", text: "Your crush just texted you asking to hang out this weekend!", choices: [
        { text: "Say yes immediately", effects: { happiness: 15, looks: 2, customText: "You went on a date! It was amazing!" } },
        { text: "Play it cool, wait to respond", effects: { happiness: 5, customText: "You waited 3 hours to reply. Smooth." } },
        { text: "Panic and don't reply", effects: { happiness: -10, customText: "You ghosted them... they moved on." } },
      ]},
      { id: "cheat1", text: "You accidentally saw the answer key to tomorrow's exam on the teacher's desk.", choices: [
        { text: "Memorize the answers", effects: { intelligence: -5, karma: -15, customText: "You aced the test but feel terrible." } },
        { text: "Pretend you didn't see it", effects: { karma: 10, intelligence: 3, customText: "You did honestly and still passed." } },
        { text: "Tell the teacher", effects: { karma: 15, intelligence: 2, customText: "The teacher was impressed by your honesty." } },
      ]},
      { id: "fight1", text: "Someone is talking trash about your best friend behind their back.", choices: [
        { text: "Confront them publicly", effects: { happiness: 5, karma: 5, health: -3, customText: "You called them out. It got heated but your friend appreciated it." } },
        { text: "Tell your friend privately", effects: { karma: 5, happiness: 3, customText: "Your friend was hurt but glad you told them." } },
        { text: "Stay out of it", effects: { karma: -5, customText: "You stayed quiet. Your friend found out later and was hurt you didn't say anything." } },
      ]},
    );
  }

  // YOUNG ADULT (18-30)
  if (s.age >= 18 && s.age <= 30) {
    pool.push(
      { id: "startup1", text: "A college friend wants you to invest $5,000 in their startup idea.", choices: [
        { text: "Invest the money", effects: { money: Math.random() > 0.6 ? 15000 : -5000, karma: 5, customText: Math.random() > 0.6 ? "The startup took off! Your investment tripled!" : "The startup failed. You lost your investment." } },
        { text: "Politely decline", effects: { happiness: -2, customText: "You passed. They found another investor." } },
      ]},
      { id: "move1", text: "You got a job offer in another city. Better pay but you'd leave everyone behind.", choices: [
        { text: "Take the job and move", effects: { money: 15000, happiness: -5, customText: "New city, new life! Lonely at first but the money is good." } },
        { text: "Stay where you are", effects: { happiness: 5, customText: "You stayed close to family and friends." } },
      ]},
      { id: "help1", text: "A homeless person asks you for $20 for food outside the grocery store.", choices: [
        { text: "Give them $20", effects: { money: -20, karma: 15, happiness: 5, customText: "They thanked you genuinely. Felt good." } },
        { text: "Buy them a meal instead", effects: { money: -12, karma: 20, happiness: 8, customText: "You bought them a hot meal. They cried and thanked you." } },
        { text: "Walk away", effects: { karma: -5, customText: "You kept walking. Tried not to think about it." } },
      ]},
      { id: "road1", text: "You witnessed a hit and run accident. You saw the license plate.", choices: [
        { text: "Report it to police", effects: { karma: 20, happiness: 5, customText: "You reported it. The driver was caught. You're a good person." } },
        { text: "Mind your own business", effects: { karma: -15, customText: "You drove off. The victim might never get justice." } },
      ]},
      { id: "cheat_rel", text: "An attractive coworker has been flirting with you heavily. You're in a relationship.", choices: [
        { text: "Flirt back", effects: { happiness: 5, karma: -20, customText: "Things escalated. Your partner doesn't know... yet." } },
        { text: "Set boundaries", effects: { karma: 15, happiness: 3, customText: "You told them you're committed. They respected it." } },
        { text: "Tell your partner about it", effects: { karma: 10, happiness: -3, customText: "Your partner appreciated your honesty." } },
      ]},
    );
  }

  // ADULT (31-55)
  if (s.age >= 31 && s.age <= 55) {
    pool.push(
      { id: "midlife1", text: "You're feeling stuck in life. Nothing excites you anymore.", choices: [
        { text: "Buy something expensive", effects: { happiness: 10, money: -rand(5000, 20000), customText: "Retail therapy! Felt good for a while..." } },
        { text: "Start a new hobby", effects: { happiness: 12, intelligence: 5, customText: "You picked up painting. It's surprisingly therapeutic." } },
        { text: "See a therapist", effects: { happiness: 15, health: 5, money: -500, customText: "Talking to a professional helped a lot." } },
      ]},
      { id: "inherit1", text: "A distant relative passed away and left you in their will.", choices: [
        { text: "Accept the inheritance", effects: { money: rand(10000, 100000), karma: 5, customText: `You inherited $${rand(10000, 100000).toLocaleString()}!` } },
        { text: "Donate it to charity", effects: { karma: 25, happiness: 10, fame: 3, customText: "You donated it all. The community praised your generosity." } },
      ]},
      { id: "affair1", text: "You found suspicious texts on your partner's phone.", choices: [
        { text: "Confront them immediately", effects: { happiness: -15, customText: "They admitted to emotional cheating. Things are rocky." } },
        { text: "Hire a private investigator", effects: { money: -3000, customText: "The PI found nothing conclusive. Maybe you're paranoid." } },
        { text: "Let it go", effects: { happiness: -5, karma: -5, customText: "You tried to forget it but it eats at you." } },
      ]},
    );
  }

  // SENIOR (56+)
  if (s.age >= 56) {
    pool.push(
      { id: "retire1", text: "You're getting older. Thinking about slowing down.", choices: [
        { text: "Retire early", effects: { happiness: 15, health: 5, customText: "Retired! Time to enjoy life." } },
        { text: "Keep working", effects: { money: rand(20000, 60000), health: -5, customText: "Still grinding. The money is nice but you're tired." } },
      ]},
      { id: "health1", text: "The doctor says you need surgery. It's risky but could extend your life significantly.", choices: [
        { text: "Get the surgery", effects: { health: Math.random() > 0.3 ? 25 : -30, money: -50000, customText: Math.random() > 0.3 ? "Surgery was successful! You feel 20 years younger." : "There were complications. Recovery is slow." } },
        { text: "Decline and live naturally", effects: { karma: 5, happiness: 5, customText: "You decided to let nature take its course." } },
      ]},
      { id: "grandkid1", text: "Your grandchild asks you to teach them something important about life.", choices: [
        { text: "Teach them about kindness", effects: { happiness: 15, karma: 10, customText: "They listened with wide eyes. You felt fulfilled." } },
        { text: "Teach them about money", effects: { happiness: 10, intelligence: 3, customText: "You shared your financial wisdom. They seemed bored but grateful." } },
        { text: "Tell them life stories", effects: { happiness: 20, customText: "You shared your wildest adventures. They were captivated." } },
      ]},
    );
  }

  // PRISON events
  if (s.prison) {
    pool.length = 0; // clear other events
    pool.push(
      { id: "prison_fight", text: "Another inmate is trying to start a fight with you in the yard.", choices: [
        { text: "Fight them", effects: { health: -10, happiness: -5, customText: "You fought. Got bruised up but earned respect." } },
        { text: "Walk away", effects: { happiness: -3, karma: 5, customText: "You walked away. Smart move." } },
        { text: "Tell a guard", effects: { karma: 5, happiness: -8, customText: "You told a guard. Other inmates call you a snitch now." } },
      ]},
      { id: "prison_escape", text: "You noticed a weak point in the fence during yard time. Could be your chance to escape.", choices: [
        { text: "Try to escape", effects: { customText: Math.random() > 0.6 ? "You escaped! You're free!" : "Caught! They added 3 years to your sentence." } },
        { text: "Too risky", effects: { happiness: -3, customText: "You stayed put. Better safe than sorry." } },
      ]},
    );
  }

  if (pool.length === 0) return null;
  return pick(pool);
}

// --- RESOLVE LIFE EVENT ---
export function resolveEvent(state: GameState, choiceIndex: number): { state: GameState; resultText: string } {
  if (!state.pendingEvent) return { state, resultText: "" };
  const choice = state.pendingEvent.choices[choiceIndex];
  if (!choice) return { state, resultText: "" };

  const s = { ...state, stats: { ...state.stats }, history: [...state.history], pendingEvent: null };
  const e = choice.effects;

  if (e.happiness) s.stats.happiness = clamp(s.stats.happiness + e.happiness, 0, 100);
  if (e.health) s.stats.health = clamp(s.stats.health + e.health, 0, 100);
  if (e.intelligence) s.stats.intelligence = clamp(s.stats.intelligence + e.intelligence, 0, 100);
  if (e.looks) s.stats.looks = clamp(s.stats.looks + e.looks, 0, 100);
  if (e.money) s.money += e.money;
  if (e.karma) s.karma = clamp(s.karma + e.karma, 0, 100);
  if (e.fame) s.fame = clamp(s.fame + e.fame, 0, 100);

  // Handle prison escape special case
  if (state.pendingEvent.id === "prison_escape" && choiceIndex === 0) {
    if (e.customText?.includes("escaped")) {
      s.prison = null;
    } else {
      if (s.prison) s.prison = { ...s.prison, yearsLeft: s.prison.yearsLeft + 3 };
    }
  }

  const resultText = e.customText || choice.text;
  s.history.push({ age: s.age, text: resultText, type: "event" });

  return { state: s, resultText };
}

// --- ACTIVITIES ---
export function doActivity(state: GameState, activity: string): { state: GameState; text: string } {
  const s = { ...state, stats: { ...state.stats }, history: [...state.history] };
  let text = "";

  switch (activity) {
    case "gym":
      s.stats.health = clamp(s.stats.health + rand(3, 8), 0, 100);
      s.stats.looks = clamp(s.stats.looks + rand(1, 4), 0, 100);
      s.stats.happiness = clamp(s.stats.happiness + rand(1, 5), 0, 100);
      text = "Hit the gym! Feeling stronger.";
      break;
    case "library":
      s.stats.intelligence = clamp(s.stats.intelligence + rand(3, 8), 0, 100);
      s.stats.happiness = clamp(s.stats.happiness + rand(0, 3), 0, 100);
      text = `Read "${pick(["The Art of War", "Atomic Habits", "A Brief History of Time", "Rich Dad Poor Dad", "The Alchemist", "1984", "Sapiens", "Thinking Fast and Slow"])}" at the library.`;
      break;
    case "meditate":
      s.stats.happiness = clamp(s.stats.happiness + rand(3, 8), 0, 100);
      s.stats.health = clamp(s.stats.health + rand(1, 4), 0, 100);
      s.karma = clamp(s.karma + rand(2, 5), 0, 100);
      text = "Meditated for an hour. Inner peace achieved.";
      break;
    case "diet":
      s.stats.health = clamp(s.stats.health + rand(2, 6), 0, 100);
      s.stats.looks = clamp(s.stats.looks + rand(1, 4), 0, 100);
      s.stats.happiness = clamp(s.stats.happiness - rand(0, 3), 0, 100);
      text = "Went on a healthy diet. Body is thanking you.";
      break;
    case "walk":
      s.stats.health = clamp(s.stats.health + rand(1, 4), 0, 100);
      s.stats.happiness = clamp(s.stats.happiness + rand(2, 5), 0, 100);
      text = "Took a long walk outside. Fresh air feels great.";
      break;
    case "martialarts":
      if (!s.martialArt) {
        const style = pick(MARTIAL_ARTS);
        s.martialArt = { style, belt: "White", yearsTraining: 0 };
        text = `Started training ${style}! White belt.`;
      } else {
        s.martialArt = { ...s.martialArt, yearsTraining: s.martialArt.yearsTraining + 1 };
        const beltIdx = BELT_ORDER.indexOf(s.martialArt.belt);
        if (s.martialArt.yearsTraining % 2 === 0 && beltIdx < BELT_ORDER.length - 1) {
          s.martialArt.belt = BELT_ORDER[beltIdx + 1];
          text = `Promoted to ${s.martialArt.belt} belt in ${s.martialArt.style}!`;
        } else {
          text = `Trained ${s.martialArt.style}. Getting better.`;
        }
        s.stats.health = clamp(s.stats.health + rand(3, 6), 0, 100);
        s.stats.looks = clamp(s.stats.looks + rand(1, 3), 0, 100);
      }
      break;
    case "doctor":
      s.stats.health = clamp(s.stats.health + rand(5, 15), 0, 100);
      s.money -= 2000;
      text = "Visited the doctor. Health improved! (-$2,000)";
      break;
    case "plasticsurgery":
      if (s.money < 10000) { return { state, text: "Can't afford plastic surgery ($10,000)." }; }
      s.money -= 10000;
      s.stats.looks = clamp(s.stats.looks + rand(8, 20), 0, 100);
      s.stats.health = clamp(s.stats.health - rand(3, 8), 0, 100);
      text = "Got plastic surgery! Looking better. (-$10,000)";
      break;
    case "vacation":
      if (s.money < 3000) { return { state, text: "Can't afford a vacation ($3,000)." }; }
      s.money -= 3000;
      s.stats.happiness = clamp(s.stats.happiness + rand(10, 20), 0, 100);
      s.stats.health = clamp(s.stats.health + rand(2, 5), 0, 100);
      text = `Went on vacation to ${pick(["Hawaii", "Paris", "Tokyo", "Bali", "Cancun", "London", "Maldives", "Iceland"])}! Amazing trip. (-$3,000)`;
      break;
    case "lottery":
      if (s.money < 10) { return { state, text: "Can't afford a lottery ticket ($10)." }; }
      s.money -= 10;
      if (Math.random() < 0.01) {
        const winnings = rand(10000, 500000);
        s.money += winnings;
        s.totalEarned += winnings;
        text = `WON THE LOTTERY!! $${winnings.toLocaleString()}!!! 🎉`;
        s.stats.happiness = 100;
      } else if (Math.random() < 0.1) {
        const small = rand(20, 200);
        s.money += small;
        text = `Won $${small} on a scratch-off! Not bad.`;
      } else {
        text = "Bought a lottery ticket... didn't win. (-$10)";
      }
      break;
    default:
      text = "Did some stuff.";
  }

  s.history.push({ age: s.age, text, type: "activity" });
  return { state: s, text };
}

// --- CASINO ---
export interface BlackjackState {
  playerCards: number[];
  dealerCards: number[];
  bet: number;
  status: "playing" | "won" | "lost" | "push" | "blackjack";
  playerTotal: number;
  dealerTotal: number;
}

function drawCard(): number {
  const card = rand(1, 13);
  return card > 10 ? 10 : card; // J, Q, K = 10
}

function handTotal(cards: number[]): number {
  let total = cards.reduce((sum, c) => sum + (c === 1 ? 11 : c), 0);
  let aces = cards.filter(c => c === 1).length;
  while (total > 21 && aces > 0) { total -= 10; aces--; }
  return total;
}

export function startBlackjack(state: GameState, bet: number): { state: GameState; bj: BlackjackState } | { state: GameState; text: string } {
  if (state.money < bet) return { state, text: "Not enough money!" };
  const playerCards = [drawCard(), drawCard()];
  const dealerCards = [drawCard(), drawCard()];
  const playerTotal = handTotal(playerCards);
  const dealerTotal = handTotal(dealerCards);

  let status: BlackjackState["status"] = "playing";
  if (playerTotal === 21) status = "blackjack";

  const s = { ...state, money: state.money - bet };
  return { state: s, bj: { playerCards, dealerCards, bet, status, playerTotal, dealerTotal } };
}

export function blackjackHit(bj: BlackjackState): BlackjackState {
  const newCards = [...bj.playerCards, drawCard()];
  const total = handTotal(newCards);
  return { ...bj, playerCards: newCards, playerTotal: total, status: total > 21 ? "lost" : "playing" };
}

export function blackjackStand(bj: BlackjackState): BlackjackState {
  let dealerCards = [...bj.dealerCards];
  let dealerTotal = handTotal(dealerCards);
  while (dealerTotal < 17) {
    dealerCards.push(drawCard());
    dealerTotal = handTotal(dealerCards);
  }
  let status: BlackjackState["status"];
  if (dealerTotal > 21) status = "won";
  else if (dealerTotal > bj.playerTotal) status = "lost";
  else if (dealerTotal < bj.playerTotal) status = "won";
  else status = "push";
  return { ...bj, dealerCards, dealerTotal, status };
}

export function settleBlackjack(state: GameState, bj: BlackjackState): { state: GameState; text: string } {
  const s = { ...state, history: [...state.history] };
  let text = "";
  if (bj.status === "blackjack") {
    const winnings = Math.floor(bj.bet * 2.5);
    s.money += winnings;
    s.totalEarned += winnings;
    text = `BLACKJACK! Won $${winnings.toLocaleString()}! 🃏`;
  } else if (bj.status === "won") {
    const winnings = bj.bet * 2;
    s.money += winnings;
    s.totalEarned += winnings;
    text = `Won $${winnings.toLocaleString()}! Dealer bust or you had higher.`;
  } else if (bj.status === "push") {
    s.money += bj.bet;
    text = "Push! Got your bet back.";
  } else {
    text = `Lost $${bj.bet.toLocaleString()}. Better luck next time.`;
  }
  s.history.push({ age: s.age, text: `Casino: ${text}`, type: "casino" });
  return { state: s, text };
}

// SLOTS
export function playSlots(state: GameState, bet: number): { state: GameState; text: string; symbols: string[] } {
  if (state.money < bet) return { state, text: "Not enough money!", symbols: [] };
  const s = { ...state, money: state.money - bet, history: [...state.history] };
  const SYMBOLS = ["🍒", "🍋", "🔔", "⭐", "💎", "7️⃣", "🍀"];
  const reels = [pick(SYMBOLS), pick(SYMBOLS), pick(SYMBOLS)];
  let text = "";
  let winnings = 0;

  if (reels[0] === reels[1] && reels[1] === reels[2]) {
    if (reels[0] === "7️⃣") { winnings = bet * 10; text = `JACKPOT! 7-7-7! Won $${winnings.toLocaleString()}! 🎰`; }
    else if (reels[0] === "💎") { winnings = bet * 7; text = `DIAMONDS! Won $${winnings.toLocaleString()}!`; }
    else { winnings = bet * 4; text = `Three ${reels[0]}! Won $${winnings.toLocaleString()}!`; }
    s.money += winnings;
    s.totalEarned += winnings;
  } else if (reels[0] === reels[1] || reels[1] === reels[2]) {
    winnings = Math.floor(bet * 1.5);
    s.money += winnings;
    text = `Two match! Won $${winnings.toLocaleString()}.`;
  } else {
    text = `No match. Lost $${bet.toLocaleString()}.`;
  }

  s.history.push({ age: s.age, text: `Slots: ${text}`, type: "casino" });
  return { state: s, text, symbols: reels };
}

// HORSE RACING
export function playHorseRace(state: GameState, bet: number, horseIndex: number): { state: GameState; text: string; results: string[] } {
  if (state.money < bet) return { state, text: "Not enough money!", results: [] };
  const s = { ...state, money: state.money - bet, history: [...state.history] };
  const horses = ["Thunder", "Lightning", "Shadow", "Spirit", "Blaze"];
  const results = horses.sort(() => Math.random() - 0.5);
  const winner = results[0];
  let text = "";

  if (horses[horseIndex] === winner) {
    const winnings = bet * 5;
    s.money += winnings;
    s.totalEarned += winnings;
    text = `${winner} wins! You won $${winnings.toLocaleString()}! 🏇`;
  } else {
    text = `${winner} wins. Your horse (${horses[horseIndex]}) lost. -$${bet.toLocaleString()}`;
  }

  s.history.push({ age: s.age, text: `Horse Race: ${text}`, type: "casino" });
  return { state: s, text, results };
}

// ROULETTE
export function playRoulette(state: GameState, bet: number, choice: "red" | "black" | number): { state: GameState; text: string; result: number } {
  if (state.money < bet) return { state, text: "Not enough money!", result: 0 };
  const s = { ...state, money: state.money - bet, history: [...state.history] };
  const result = rand(0, 36);
  const isRed = [1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36].includes(result);
  let text = "";

  if (typeof choice === "number") {
    if (choice === result) {
      const winnings = bet * 35;
      s.money += winnings;
      s.totalEarned += winnings;
      text = `Ball landed on ${result}! Exact match! Won $${winnings.toLocaleString()}! 🎯`;
    } else {
      text = `Ball landed on ${result}. You picked ${choice}. Lost $${bet.toLocaleString()}.`;
    }
  } else {
    const resultColor = result === 0 ? "green" : isRed ? "red" : "black";
    if (choice === resultColor) {
      const winnings = bet * 2;
      s.money += winnings;
      s.totalEarned += winnings;
      text = `Ball landed on ${resultColor} ${result}! Won $${winnings.toLocaleString()}!`;
    } else {
      text = `Ball landed on ${resultColor} ${result}. You bet ${choice}. Lost $${bet.toLocaleString()}.`;
    }
  }

  s.history.push({ age: s.age, text: `Roulette: ${text}`, type: "casino" });
  return { state: s, text, result };
}

// --- CRIME ---
export function commitCrime(state: GameState, crimeType: string): { state: GameState; text: string; caught: boolean } {
  const s = { ...state, stats: { ...state.stats }, history: [...state.history], criminalRecord: [...state.criminalRecord] };
  let text = "";
  let caught = false;
  let catchChance = 0;
  let reward = 0;

  switch (crimeType) {
    case "pickpocket":
      catchChance = 25;
      reward = rand(20, 200);
      if (Math.random() * 100 < catchChance) {
        caught = true;
        text = "Got caught pickpocketing! Arrested!";
        s.prison = { yearsLeft: rand(1, 2), totalSentence: rand(1, 2), escapeAttempts: 0 };
      } else {
        s.money += reward;
        s.totalEarned += reward;
        text = `Pickpocketed $${reward} from a stranger successfully!`;
      }
      break;
    case "shoplift":
      catchChance = 30;
      reward = rand(50, 500);
      if (Math.random() * 100 < catchChance) {
        caught = true;
        text = "Caught shoplifting! Security grabbed you!";
        s.prison = { yearsLeft: rand(1, 2), totalSentence: rand(1, 2), escapeAttempts: 0 };
      } else {
        s.money += reward;
        text = `Shoplifted items worth $${reward} and got away!`;
      }
      break;
    case "burglary":
      catchChance = 35;
      reward = rand(500, 5000);
      if (Math.random() * 100 < catchChance) {
        caught = true;
        text = "Police caught you during a burglary!";
        s.prison = { yearsLeft: rand(2, 5), totalSentence: rand(2, 5), escapeAttempts: 0 };
      } else {
        s.money += reward;
        s.totalEarned += reward;
        text = `Burgled a house! Stole $${reward.toLocaleString()} in valuables!`;
      }
      break;
    case "grandtheftauto":
      catchChance = 40;
      reward = rand(5000, 30000);
      if (Math.random() * 100 < catchChance) {
        caught = true;
        text = "Police chase! Got caught stealing a car!";
        s.prison = { yearsLeft: rand(3, 7), totalSentence: rand(3, 7), escapeAttempts: 0 };
      } else {
        s.money += reward;
        s.totalEarned += reward;
        text = `Stole a car and sold it for $${reward.toLocaleString()}!`;
      }
      break;
    case "bankrobbery":
      catchChance = 55;
      reward = rand(20000, 200000);
      if (Math.random() * 100 < catchChance) {
        caught = true;
        text = "Bank robbery failed! SWAT team arrested you!";
        s.prison = { yearsLeft: rand(10, 25), totalSentence: rand(10, 25), escapeAttempts: 0 };
      } else {
        s.money += reward;
        s.totalEarned += reward;
        text = `BANK HEIST SUCCESS! Scored $${reward.toLocaleString()}!! 💰`;
      }
      break;
    case "fraud":
      catchChance = 30;
      reward = rand(5000, 50000);
      if (Math.random() * 100 < catchChance) {
        caught = true;
        text = "FBI caught your fraud scheme!";
        s.prison = { yearsLeft: rand(3, 8), totalSentence: rand(3, 8), escapeAttempts: 0 };
      } else {
        s.money += reward;
        s.totalEarned += reward;
        text = `Wire fraud successful! Gained $${reward.toLocaleString()}!`;
      }
      break;
    default:
      text = "Nothing happened.";
  }

  if (caught) {
    s.criminalRecord.push(crimeType);
    s.stats.happiness = clamp(s.stats.happiness - 20, 0, 100);
    s.karma = clamp(s.karma - 15, 0, 100);
  } else {
    s.karma = clamp(s.karma - 10, 0, 100);
  }

  s.history.push({ age: s.age, text, type: "crime" });
  return { state: s, text, caught };
}

// --- JOBS ---
export const ALL_JOBS: JobListing[] = [
  // No education
  { title: "Cashier", field: "Retail", salary: 18000, requiresEducation: "none", requiresIntelligence: 0 },
  { title: "Waiter/Waitress", field: "Food Service", salary: 22000, requiresEducation: "none", requiresIntelligence: 0 },
  { title: "Janitor", field: "Maintenance", salary: 24000, requiresEducation: "none", requiresIntelligence: 0 },
  { title: "Fast Food Worker", field: "Food Service", salary: 19000, requiresEducation: "none", requiresIntelligence: 0 },
  { title: "Delivery Driver", field: "Transport", salary: 28000, requiresEducation: "none", requiresIntelligence: 5 },
  { title: "Barista", field: "Food Service", salary: 20000, requiresEducation: "none", requiresIntelligence: 5 },
  { title: "Security Guard", field: "Security", salary: 30000, requiresEducation: "none", requiresIntelligence: 10 },
  { title: "Construction Worker", field: "Labor", salary: 38000, requiresEducation: "none", requiresIntelligence: 10 },
  { title: "Uber Driver", field: "Transport", salary: 32000, requiresEducation: "none", requiresIntelligence: 5 },
  { title: "Landscaper", field: "Labor", salary: 26000, requiresEducation: "none", requiresIntelligence: 0 },
  { title: "Factory Worker", field: "Manufacturing", salary: 34000, requiresEducation: "none", requiresIntelligence: 5 },
  // High school
  { title: "Office Assistant", field: "Admin", salary: 30000, requiresEducation: "high_school", requiresIntelligence: 20 },
  { title: "Sales Associate", field: "Sales", salary: 35000, requiresEducation: "high_school", requiresIntelligence: 25 },
  { title: "Mechanic", field: "Auto", salary: 42000, requiresEducation: "high_school", requiresIntelligence: 25 },
  { title: "Electrician", field: "Trade", salary: 50000, requiresEducation: "high_school", requiresIntelligence: 30 },
  { title: "Plumber", field: "Trade", salary: 48000, requiresEducation: "high_school", requiresIntelligence: 25 },
  { title: "Real Estate Agent", field: "Sales", salary: 55000, requiresEducation: "high_school", requiresIntelligence: 35 },
  { title: "Bank Teller", field: "Finance", salary: 32000, requiresEducation: "high_school", requiresIntelligence: 30 },
  { title: "Firefighter", field: "Public Service", salary: 50000, requiresEducation: "high_school", requiresIntelligence: 25 },
  { title: "Police Officer", field: "Law Enforcement", salary: 55000, requiresEducation: "high_school", requiresIntelligence: 30 },
  { title: "Fitness Trainer", field: "Health", salary: 40000, requiresEducation: "high_school", requiresIntelligence: 20 },
  // College
  { title: "Software Developer", field: "Tech", salary: 85000, requiresEducation: "college", requiresIntelligence: 50 },
  { title: "Accountant", field: "Finance", salary: 65000, requiresEducation: "college", requiresIntelligence: 45 },
  { title: "Marketing Manager", field: "Marketing", salary: 72000, requiresEducation: "college", requiresIntelligence: 40 },
  { title: "Nurse", field: "Healthcare", salary: 62000, requiresEducation: "college", requiresIntelligence: 45 },
  { title: "Teacher", field: "Education", salary: 50000, requiresEducation: "college", requiresIntelligence: 40 },
  { title: "Graphic Designer", field: "Design", salary: 58000, requiresEducation: "college", requiresIntelligence: 35 },
  { title: "Financial Analyst", field: "Finance", salary: 78000, requiresEducation: "college", requiresIntelligence: 50 },
  { title: "Civil Engineer", field: "Engineering", salary: 80000, requiresEducation: "college", requiresIntelligence: 50 },
  { title: "Journalist", field: "Media", salary: 52000, requiresEducation: "college", requiresIntelligence: 40 },
  { title: "Pharmacist", field: "Healthcare", salary: 95000, requiresEducation: "college", requiresIntelligence: 55 },
  { title: "Dentist", field: "Healthcare", salary: 120000, requiresEducation: "college", requiresIntelligence: 55 },
  { title: "Pilot", field: "Aviation", salary: 100000, requiresEducation: "college", requiresIntelligence: 50 },
  { title: "Architect", field: "Design", salary: 80000, requiresEducation: "college", requiresIntelligence: 50 },
  { title: "Data Analyst", field: "Tech", salary: 75000, requiresEducation: "college", requiresIntelligence: 45 },
  // Masters
  { title: "Data Scientist", field: "Tech", salary: 130000, requiresEducation: "masters", requiresIntelligence: 65 },
  { title: "Lawyer", field: "Law", salary: 140000, requiresEducation: "masters", requiresIntelligence: 60 },
  { title: "Psychologist", field: "Healthcare", salary: 90000, requiresEducation: "masters", requiresIntelligence: 55 },
  { title: "MBA Executive", field: "Business", salary: 150000, requiresEducation: "masters", requiresIntelligence: 60 },
  { title: "Investment Banker", field: "Finance", salary: 180000, requiresEducation: "masters", requiresIntelligence: 65 },
  { title: "Consultant", field: "Business", salary: 120000, requiresEducation: "masters", requiresIntelligence: 55 },
  // PhD
  { title: "Surgeon", field: "Healthcare", salary: 300000, requiresEducation: "phd", requiresIntelligence: 80 },
  { title: "Professor", field: "Education", salary: 110000, requiresEducation: "phd", requiresIntelligence: 70 },
  { title: "Research Scientist", field: "Science", salary: 120000, requiresEducation: "phd", requiresIntelligence: 75 },
  { title: "Neurosurgeon", field: "Healthcare", salary: 450000, requiresEducation: "phd", requiresIntelligence: 85 },
  { title: "CEO", field: "Business", salary: 250000, requiresEducation: "masters", requiresIntelligence: 70 },
];

export function getAvailableJobs(s: GameState): JobListing[] {
  const eduRank: Record<string, number> = { none: 0, elementary: 1, middle_school: 2, high_school: 3, college: 4, masters: 5, phd: 6 };
  return ALL_JOBS
    .filter(j => eduRank[s.education.level] >= eduRank[j.requiresEducation] && s.stats.intelligence >= j.requiresIntelligence)
    .sort(() => Math.random() - 0.5)
    .slice(0, 6);
}

export function applyForJob(state: GameState, job: JobListing): { state: GameState; success: boolean; text: string } {
  const chance = Math.min(85, 30 + state.stats.intelligence * 0.4 + state.stats.looks * 0.2);
  const success = Math.random() * 100 < chance;
  if (success) {
    const newJob: Job = { title: job.title, field: job.field, salary: job.salary, yearsWorked: 0, performance: 50, bossRelation: 50 };
    return {
      state: { ...state, job: newJob, salary: job.salary, history: [...state.history, { age: state.age, text: `Started working as a ${job.title} ($${job.salary.toLocaleString()}/yr).`, type: "job" }] },
      success: true,
      text: `Hired as a ${job.title}! Salary: $${job.salary.toLocaleString()}/yr.`,
    };
  }
  return { state, success: false, text: `Rejected for the ${job.title} position. Not qualified enough.` };
}

export function quitJob(state: GameState): { state: GameState; text: string } {
  if (!state.job) return { state, text: "You don't have a job." };
  const title = state.job.title;
  return { state: { ...state, job: null, salary: 0, history: [...state.history, { age: state.age, text: `Quit job as ${title}.`, type: "job" }] }, text: `Quit your job as ${title}.` };
}

export function workHarder(state: GameState): { state: GameState; text: string } {
  if (!state.job) return { state, text: "You don't have a job." };
  const perf = clamp(state.job.performance + rand(5, 15), 0, 100);
  const s = { ...state, job: { ...state.job, performance: perf }, stats: { ...state.stats, happiness: clamp(state.stats.happiness - rand(1, 5), 0, 100) } };
  return { state: s, text: `Worked extra hard. Performance: ${perf}%. (Happiness -3)` };
}

export function askForRaise(state: GameState): { state: GameState; text: string } {
  if (!state.job) return { state, text: "You don't have a job." };
  const chance = state.job.performance * 0.5 + state.job.bossRelation * 0.3;
  if (Math.random() * 100 < chance) {
    const raise = Math.floor(state.job.salary * (rand(5, 15) / 100));
    const newJob = { ...state.job, salary: state.job.salary + raise };
    return { state: { ...state, job: newJob, salary: newJob.salary, history: [...state.history, { age: state.age, text: `Got a raise! Now earning $${newJob.salary.toLocaleString()}/yr.`, type: "job" }] }, text: `Your boss approved! Raise of $${raise.toLocaleString()}/yr!` };
  }
  const newJob = { ...state.job, bossRelation: clamp(state.job.bossRelation - 10, 0, 100) };
  return { state: { ...state, job: newJob }, text: "Your boss said no. They seem annoyed you asked." };
}

export function schmoozeBoard(state: GameState): { state: GameState; text: string } {
  if (!state.job) return { state, text: "You don't have a job." };
  const newJob = { ...state.job, bossRelation: clamp(state.job.bossRelation + rand(5, 15), 0, 100) };
  return { state: { ...state, job: newJob }, text: `Complimented your boss and brought coffee. Relations: ${newJob.bossRelation}%` };
}

// --- SHOPPING / ASSETS ---
export interface ShopCategory {
  name: string;
  items: { name: string; price: number; category: OwnedItem["category"] }[];
}

export const SHOP: ShopCategory[] = [
  { name: "🚗 Cars", items: [
    { name: "Used Honda Civic", price: 5000, category: "car" },
    { name: "Toyota Corolla", price: 22000, category: "car" },
    { name: "Ford Mustang", price: 45000, category: "car" },
    { name: "BMW 3 Series", price: 55000, category: "car" },
    { name: "Tesla Model 3", price: 65000, category: "car" },
    { name: "Mercedes E-Class", price: 80000, category: "car" },
    { name: "Porsche 911", price: 120000, category: "car" },
    { name: "Lamborghini Huracan", price: 250000, category: "car" },
    { name: "Ferrari F8", price: 350000, category: "car" },
    { name: "Bugatti Chiron", price: 3000000, category: "car" },
  ]},
  { name: "🏠 Houses", items: [
    { name: "Studio Apartment", price: 80000, category: "house" },
    { name: "1-Bed Apartment", price: 150000, category: "house" },
    { name: "Townhouse", price: 300000, category: "house" },
    { name: "Suburban Home", price: 450000, category: "house" },
    { name: "Luxury Condo", price: 700000, category: "house" },
    { name: "Beach House", price: 1200000, category: "house" },
    { name: "Penthouse", price: 2500000, category: "house" },
    { name: "Mansion", price: 5000000, category: "house" },
    { name: "Private Island Villa", price: 15000000, category: "house" },
  ]},
  { name: "⛵ Boats", items: [
    { name: "Kayak", price: 800, category: "boat" },
    { name: "Jet Ski", price: 12000, category: "boat" },
    { name: "Fishing Boat", price: 35000, category: "boat" },
    { name: "Speed Boat", price: 80000, category: "boat" },
    { name: "Sailboat", price: 150000, category: "boat" },
    { name: "Yacht", price: 500000, category: "boat" },
    { name: "Mega Yacht", price: 5000000, category: "boat" },
  ]},
  { name: "💎 Jewelry", items: [
    { name: "Silver Necklace", price: 200, category: "jewelry" },
    { name: "Gold Ring", price: 1500, category: "jewelry" },
    { name: "Diamond Earrings", price: 5000, category: "jewelry" },
    { name: "Rolex Watch", price: 15000, category: "jewelry" },
    { name: "Diamond Necklace", price: 50000, category: "jewelry" },
    { name: "Patek Philippe", price: 100000, category: "jewelry" },
  ]},
  { name: "📱 Electronics", items: [
    { name: "Smartphone", price: 1000, category: "electronics" },
    { name: "Laptop", price: 1500, category: "electronics" },
    { name: "Gaming PC", price: 3000, category: "electronics" },
    { name: "Gaming Console", price: 500, category: "electronics" },
    { name: "4K TV", price: 2000, category: "electronics" },
    { name: "Home Theater System", price: 8000, category: "electronics" },
  ]},
];

export function buyAsset(state: GameState, item: { name: string; price: number; category: OwnedItem["category"] }): { state: GameState; text: string } {
  if (state.money < item.price) return { state, text: `Can't afford ${item.name}. Need $${item.price.toLocaleString()}.` };
  const owned: OwnedItem = { name: item.name, category: item.category, value: item.price, condition: 100, year: 2024 + state.age };
  const s = {
    ...state,
    money: state.money - item.price,
    totalSpent: state.totalSpent + item.price,
    inventory: [...state.inventory, owned],
    stats: { ...state.stats, happiness: clamp(state.stats.happiness + Math.min(15, Math.floor(item.price / 10000) + 3), 0, 100) },
    history: [...state.history, { age: state.age, text: `Bought a ${item.name} for $${item.price.toLocaleString()}.`, type: "purchase" as const }],
  };
  return { state: s, text: `Bought ${item.name} for $${item.price.toLocaleString()}!` };
}

export function sellAsset(state: GameState, index: number): { state: GameState; text: string } {
  const item = state.inventory[index];
  if (!item) return { state, text: "Item not found." };
  const sellPrice = Math.floor(item.value * (item.condition / 100) * (item.category === "house" ? 1.1 : 0.6));
  return {
    state: { ...state, money: state.money + sellPrice, inventory: state.inventory.filter((_, i) => i !== index), history: [...state.history, { age: state.age, text: `Sold ${item.name} for $${sellPrice.toLocaleString()}.`, type: "purchase" }] },
    text: `Sold ${item.name} for $${sellPrice.toLocaleString()}.`,
  };
}

// --- INVESTMENTS ---
export const INVESTMENT_OPTIONS = [
  { type: "Stock", name: "Apple Inc.", price: 180 },
  { type: "Stock", name: "Tesla", price: 250 },
  { type: "Stock", name: "Amazon", price: 175 },
  { type: "Stock", name: "Microsoft", price: 420 },
  { type: "Stock", name: "Google", price: 170 },
  { type: "Stock", name: "Netflix", price: 600 },
  { type: "Crypto", name: "Bitcoin", price: 65000 },
  { type: "Crypto", name: "Ethereum", price: 3500 },
  { type: "Crypto", name: "Dogecoin", price: 8 },
  { type: "Crypto", name: "Solana", price: 150 },
  { type: "Real Estate", name: "Commercial Plot", price: 100000 },
  { type: "Real Estate", name: "Rental Apartment", price: 200000 },
  { type: "Real Estate", name: "Office Building", price: 500000 },
];

export function buyInvestment(state: GameState, option: typeof INVESTMENT_OPTIONS[0], qty: number): { state: GameState; text: string } {
  const cost = option.price * qty;
  if (state.money < cost) return { state, text: `Can't afford it. Need $${cost.toLocaleString()}.` };
  const existing = state.investments.find(i => i.name === option.name);
  let newInvestments: Investment[];
  if (existing) {
    newInvestments = state.investments.map(i => i.name === option.name ? { ...i, quantity: i.quantity + qty, buyPrice: Math.round((i.buyPrice * i.quantity + option.price * qty) / (i.quantity + qty)) } : i);
  } else {
    newInvestments = [...state.investments, { type: option.type, name: option.name, buyPrice: option.price, currentPrice: option.price, quantity: qty }];
  }
  return {
    state: { ...state, money: state.money - cost, investments: newInvestments, totalSpent: state.totalSpent + cost, history: [...state.history, { age: state.age, text: `Invested $${cost.toLocaleString()} in ${option.name}.`, type: "invest" }] },
    text: `Bought ${qty}x ${option.name} for $${cost.toLocaleString()}.`,
  };
}

export function sellInvestment(state: GameState, index: number): { state: GameState; text: string } {
  const inv = state.investments[index];
  if (!inv) return { state, text: "Not found." };
  const value = inv.currentPrice * inv.quantity;
  const profit = value - (inv.buyPrice * inv.quantity);
  return {
    state: { ...state, money: state.money + value, totalEarned: state.totalEarned + value, investments: state.investments.filter((_, i) => i !== index), history: [...state.history, { age: state.age, text: `Sold ${inv.name} for $${value.toLocaleString()} (${profit >= 0 ? "+" : ""}$${profit.toLocaleString()}).`, type: "invest" }] },
    text: `Sold ${inv.name} for $${value.toLocaleString()} (${profit >= 0 ? "profit" : "loss"}: $${Math.abs(profit).toLocaleString()}).`,
  };
}

// --- EDUCATION ---
export function enrollCollege(state: GameState): { state: GameState; text: string } {
  if (state.education.level !== "high_school") return { state, text: "Need high school diploma." };
  if (state.money < 25000) return { state, text: "Need $25,000 for tuition." };
  const degrees = ["Computer Science", "Business", "Engineering", "Biology", "Psychology", "Economics", "Art", "Pre-Med", "Law", "Communications", "Nursing"];
  const degree = pick(degrees);
  const school = pick(["State University", "City College", "Tech Institute", "Liberal Arts College", "Community College"]);
  return {
    state: { ...state, money: state.money - 25000, education: { level: "college", gpa: parseFloat((rand(25, 40) / 10).toFixed(1)), degree, schoolName: school }, stats: { ...state.stats, intelligence: clamp(state.stats.intelligence + 10, 0, 100) }, history: [...state.history, { age: state.age, text: `Enrolled at ${school} studying ${degree}.`, type: "education" }] },
    text: `Enrolled at ${school} — studying ${degree}! (-$25,000)`,
  };
}

export function enrollGradSchool(state: GameState, level: "masters" | "phd"): { state: GameState; text: string } {
  const cost = level === "masters" ? 50000 : 80000;
  const req = level === "masters" ? "college" : "masters";
  if (state.education.level !== req) return { state, text: `Need a ${req} degree first.` };
  if (state.money < cost) return { state, text: `Need $${cost.toLocaleString()} for tuition.` };
  return {
    state: { ...state, money: state.money - cost, education: { ...state.education, level }, stats: { ...state.stats, intelligence: clamp(state.stats.intelligence + 15, 0, 100) }, history: [...state.history, { age: state.age, text: `Earned a ${level === "masters" ? "Master's" : "PhD"} degree!`, type: "education" }] },
    text: `Earned your ${level === "masters" ? "Master's" : "PhD"} degree! (-$${cost.toLocaleString()})`,
  };
}

// --- RELATIONSHIPS ---
export function findPartner(state: GameState): { state: GameState; text: string } {
  if (state.partner) return { state, text: "You're already in a relationship!" };
  const chance = 20 + state.stats.looks * 0.4 + state.stats.happiness * 0.2;
  if (Math.random() * 100 > chance) return { state, text: pick(["Went on a date but no chemistry.", "Tried dating apps — no luck.", "Asked someone out. Got rejected."]) };
  const pGender = state.gender === "male" ? "female" : "male";
  const name = randName(pGender);
  const p: Relationship = { name, type: "partner", closeness: rand(40, 65), age: state.age + rand(-5, 5), gender: pGender, alive: true };
  return {
    state: { ...state, partner: p, relationships: [...state.relationships, p], stats: { ...state.stats, happiness: clamp(state.stats.happiness + 10, 0, 100) }, history: [...state.history, { age: state.age, text: `Started dating ${name}.`, type: "relationship" }] },
    text: `Started dating ${name}! ❤️`,
  };
}

export function interactRelationship(state: GameState, index: number, action: "compliment" | "gift" | "spend_time" | "argue" | "insult"): { state: GameState; text: string } {
  const r = state.relationships[index];
  if (!r || !r.alive) return { state, text: "Can't interact." };
  const s = { ...state, relationships: state.relationships.map((rel, i) => i === index ? { ...rel } : rel), stats: { ...state.stats } };
  const target = s.relationships[index];
  let text = "";

  switch (action) {
    case "compliment":
      target.closeness = clamp(target.closeness + rand(3, 10), 0, 100);
      text = `Complimented ${r.name}. They smiled! (+${rand(3, 10)} closeness)`;
      break;
    case "gift":
      if (s.money < 100) return { state, text: "Need at least $100 for a gift." };
      s.money -= 100;
      target.closeness = clamp(target.closeness + rand(5, 15), 0, 100);
      text = `Gave ${r.name} a gift. They loved it! (-$100)`;
      break;
    case "spend_time":
      target.closeness = clamp(target.closeness + rand(3, 8), 0, 100);
      s.stats.happiness = clamp(s.stats.happiness + rand(2, 5), 0, 100);
      text = `Spent quality time with ${r.name}. Good times!`;
      break;
    case "argue":
      target.closeness = clamp(target.closeness - rand(10, 25), 0, 100);
      s.stats.happiness = clamp(s.stats.happiness - rand(3, 8), 0, 100);
      text = `Got into an argument with ${r.name}. Tensions are high.`;
      break;
    case "insult":
      target.closeness = clamp(target.closeness - rand(15, 35), 0, 100);
      if (target.closeness <= 10) target.type = "enemy";
      text = `Insulted ${r.name}! They're furious.`;
      break;
  }

  if (target.type === "partner" || target.type === "spouse") {
    s.partner = target;
  }

  return { state: s, text };
}

export function marry(state: GameState): { state: GameState; text: string } {
  if (!state.partner) return { state, text: "Need a partner first!" };
  if (state.partner.type === "spouse") return { state, text: "Already married!" };
  if (state.partner.closeness < 60) return { state, text: "Relationship isn't strong enough yet. (Need 60%+ closeness)" };
  if (state.money < 5000) return { state, text: "Need $5,000 for wedding." };
  const p = { ...state.partner, type: "spouse" as const };
  return {
    state: { ...state, money: state.money - 5000, partner: p, relationships: state.relationships.map(r => r.name === p.name ? p : r), stats: { ...state.stats, happiness: clamp(state.stats.happiness + 20, 0, 100) }, history: [...state.history, { age: state.age, text: `Married ${p.name}! 💍`, type: "relationship" }] },
    text: `Married ${state.partner.name}! 💍 (-$5,000)`,
  };
}

export function haveChild(state: GameState): { state: GameState; text: string } {
  if (!state.partner || state.partner.type !== "spouse") return { state, text: "Need to be married first." };
  const childGender = Math.random() > 0.5 ? "male" : "female";
  const childName = pick(childGender === "male" ? MALE_NAMES : FEMALE_NAMES) + " " + state.name.split(" ").pop();
  const child = { name: childName, age: 0, gender: childGender };
  return {
    state: { ...state, children: [...state.children, child], stats: { ...state.stats, happiness: clamp(state.stats.happiness + 15, 0, 100) }, history: [...state.history, { age: state.age, text: `Your ${childGender === "male" ? "son" : "daughter"} ${childName} was born! 👶`, type: "relationship" }] },
    text: `Your ${childGender === "male" ? "son" : "daughter"} ${childName} was born! 👶`,
  };
}

export function breakUp(state: GameState): { state: GameState; text: string } {
  if (!state.partner) return { state, text: "Not in a relationship." };
  const name = state.partner.name;
  const wasMarried = state.partner.type === "spouse";
  const cost = wasMarried ? rand(10000, 50000) : 0;
  return {
    state: { ...state, partner: null, money: state.money - cost, relationships: state.relationships.filter(r => r.name !== name), stats: { ...state.stats, happiness: clamp(state.stats.happiness - 20, 0, 100) }, history: [...state.history, { age: state.age, text: wasMarried ? `Divorced ${name}. Lost $${cost.toLocaleString()} in settlement.` : `Broke up with ${name}.`, type: "relationship" }] },
    text: wasMarried ? `Divorced ${name}. (-$${cost.toLocaleString()})` : `Broke up with ${name}. 💔`,
  };
}

// --- SOCIAL MEDIA ---
export function createSocialMedia(state: GameState, platform: string): { state: GameState; text: string } {
  if (state.socialMedia.find(s => s.platform === platform)) return { state, text: `Already have a ${platform} account!` };
  return {
    state: { ...state, socialMedia: [...state.socialMedia, { platform, followers: rand(0, 50), posts: 0, verified: false }] },
    text: `Created a ${platform} account!`,
  };
}

export function postOnSocial(state: GameState, platform: string): { state: GameState; text: string } {
  const sm = state.socialMedia.find(s => s.platform === platform);
  if (!sm) return { state, text: `No ${platform} account.` };
  const newSM = state.socialMedia.map(s => {
    if (s.platform !== platform) return s;
    const viral = Math.random() < 0.05;
    const gained = viral ? rand(5000, 50000) : rand(5, 500) + Math.floor(s.followers * 0.01);
    return { ...s, followers: s.followers + gained, posts: s.posts + 1 };
  });
  const updated = newSM.find(s => s.platform === platform)!;
  const gained = updated.followers - sm.followers;
  const viral = gained > 5000;
  return {
    state: { ...state, socialMedia: newSM, fame: clamp(state.fame + (viral ? 10 : 1), 0, 100) },
    text: viral ? `Your post went VIRAL on ${platform}! +${gained.toLocaleString()} followers! 🔥` : `Posted on ${platform}. +${gained.toLocaleString()} followers.`,
  };
}

// --- HELPERS ---
function checkAchievements(s: GameState): string[] {
  const a: string[] = [];
  if (s.money >= 1000000) a.push("Millionaire 💰");
  if (s.money >= 1000000000) a.push("Billionaire 🏦");
  if (s.age >= 100) a.push("Centenarian 🎂");
  if (s.stats.intelligence >= 95) a.push("Genius 🧠");
  if (s.stats.looks >= 95) a.push("Supermodel ✨");
  if (s.stats.happiness >= 95) a.push("Blissful 😊");
  if (s.inventory.length >= 10) a.push("Shopaholic 🛍️");
  if (s.children.length >= 5) a.push("Big Family 👨‍👩‍👧‍👦");
  if (s.totalEarned >= 5000000) a.push("High Roller 🎲");
  if (s.education.level === "phd") a.push("Scholar 📚");
  if (s.fame >= 80) a.push("Famous ⭐");
  if (s.criminalRecord.length >= 5) a.push("Criminal Mastermind 🦹");
  if (s.criminalRecord.length === 0 && s.karma > 80 && s.age > 50) a.push("Saint 😇");
  if (s.investments.length >= 5) a.push("Investor 📈");
  return a;
}

export function getNetWorth(s: GameState): number {
  const invValue = s.investments.reduce((sum, i) => sum + i.currentPrice * i.quantity, 0);
  const itemValue = s.inventory.reduce((sum, i) => sum + i.value, 0);
  return s.money + invValue + itemValue;
}

// --- STREAK ---
export function getStreak(): number {
  if (typeof window === "undefined") return 0;
  const data = localStorage.getItem("bc_streak");
  if (!data) return 0;
  try {
    const { count, lastPlayed } = JSON.parse(data);
    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    if (lastPlayed === today || lastPlayed === yesterday) return count;
  } catch { /* ignore */ }
  return 0;
}

export function updateStreak(): number {
  if (typeof window === "undefined") return 0;
  const data = localStorage.getItem("bc_streak");
  const today = new Date().toDateString();
  if (!data) { localStorage.setItem("bc_streak", JSON.stringify({ count: 1, lastPlayed: today })); return 1; }
  try {
    const { count, lastPlayed } = JSON.parse(data);
    if (lastPlayed === today) return count;
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    const newCount = lastPlayed === yesterday ? count + 1 : 1;
    localStorage.setItem("bc_streak", JSON.stringify({ count: newCount, lastPlayed: today }));
    return newCount;
  } catch { localStorage.setItem("bc_streak", JSON.stringify({ count: 1, lastPlayed: today })); return 1; }
}
