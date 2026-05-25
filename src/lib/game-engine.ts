// === BEYOND CHOICES — FULL LIFE SIMULATOR ENGINE ===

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
  children: { name: string; age: number }[];
  inventory: OwnedItem[];
  investments: Investment[];
  history: HistoryEntry[];
  isAlive: boolean;
  causeOfDeath: string | null;
  achievements: string[];
  totalEarned: number;
  totalSpent: number;
}

export interface Job {
  title: string;
  field: string;
  salary: number;
  yearsWorked: number;
  happiness: number;
}

export interface Education {
  level: "none" | "elementary" | "high_school" | "college" | "masters" | "phd";
  gpa: number;
  degree?: string;
}

export interface Relationship {
  name: string;
  type: "friend" | "partner" | "spouse" | "parent" | "sibling" | "child" | "enemy";
  closeness: number; // 0-100
  age: number;
}

export interface OwnedItem {
  name: string;
  category: string;
  value: number;
  condition: number; // 0-100
}

export interface Investment {
  type: string;
  name: string;
  buyPrice: number;
  currentPrice: number;
  quantity: number;
}

export interface ShopItem {
  name: string;
  category: string;
  price: number;
  happinessBoost: number;
  looksBoost: number;
}

export interface JobListing {
  title: string;
  field: string;
  salary: number;
  requiresEducation: Education["level"];
  requiresIntelligence: number;
  happiness: number;
}

export interface HistoryEntry {
  age: number;
  text: string;
  type: "event" | "job" | "purchase" | "invest" | "relationship" | "education" | "death";
}

export interface ActionResult {
  text: string;
  statChanges?: Partial<Stats>;
  moneyChange?: number;
}

// --- NAMES ---
const MALE_NAMES = ["James","Liam","Noah","Oliver","Ethan","Lucas","Mason","Logan","Alex","Daniel","Jack","Ryan","Leo","Max","Ben","Sam","Jake","Owen","Kai","Zane"];
const FEMALE_NAMES = ["Emma","Olivia","Ava","Sophia","Mia","Luna","Chloe","Ella","Lily","Aria","Zoe","Nora","Ivy","Maya","Ruby","Isla","Alice","Jade","Nova","Iris"];
const LAST_NAMES = ["Smith","Johnson","Williams","Brown","Jones","Garcia","Miller","Davis","Wilson","Moore","Taylor","Clark","Lewis","Lee","Walker","Hall","Young","King"];

function randName(gender: string): string {
  const firsts = gender === "male" ? MALE_NAMES : FEMALE_NAMES;
  return firsts[Math.floor(Math.random() * firsts.length)] + " " + LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
}

function rand(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

// --- GAME CREATION ---
export function createNewGame(name: string, gender: string): GameState {
  const motherName = randName("female");
  const fatherName = randName("male");
  return {
    age: 0,
    name,
    gender,
    stats: { happiness: rand(50, 80), health: rand(60, 95), intelligence: rand(30, 70), looks: rand(30, 80) },
    money: 0,
    salary: 0,
    job: null,
    education: { level: "none", gpa: 0 },
    relationships: [
      { name: motherName, type: "parent", closeness: rand(70, 100), age: rand(22, 35) },
      { name: fatherName, type: "parent", closeness: rand(50, 90), age: rand(24, 40) },
    ],
    partner: null,
    children: [],
    inventory: [],
    investments: [],
    history: [{ age: 0, text: `${name} was born to ${motherName} and ${fatherName}.`, type: "event" }],
    isAlive: true,
    causeOfDeath: null,
    achievements: [],
    totalEarned: 0,
    totalSpent: 0,
  };
}

// --- AGE UP (core loop) ---
export function ageUp(state: GameState): { state: GameState; events: string[] } {
  const s = { ...state, age: state.age + 1, stats: { ...state.stats }, relationships: state.relationships.map(r => ({ ...r, age: r.age + 1 })), children: state.children.map(c => ({ ...c, age: c.age + 1 })), investments: state.investments.map(i => ({ ...i })), history: [...state.history] };
  const events: string[] = [];

  // Salary
  if (s.job) {
    s.job = { ...s.job, yearsWorked: s.job.yearsWorked + 1 };
    s.money += s.job.salary;
    s.totalEarned += s.job.salary;
    events.push(`Earned $${s.job.salary.toLocaleString()} as a ${s.job.title}.`);
    // Random raise
    if (Math.random() < 0.2 && s.job.yearsWorked > 1) {
      const raise = Math.floor(s.job.salary * (rand(5, 15) / 100));
      s.job = { ...s.job, salary: s.job.salary + raise };
      s.salary = s.job.salary;
      events.push(`Got a raise! Salary is now $${s.job.salary.toLocaleString()}.`);
    }
    // Random fired
    if (Math.random() < 0.05) {
      events.push(`Got fired from ${s.job.title}!`);
      s.job = null;
      s.salary = 0;
      s.stats.happiness = Math.max(0, s.stats.happiness - 15);
    }
  }

  // Investment changes
  for (const inv of s.investments) {
    const change = (Math.random() - 0.4) * 0.3; // slight positive bias
    inv.currentPrice = Math.max(1, Math.round(inv.currentPrice * (1 + change)));
  }

  // Random life events
  const evt = generateRandomEvent(s);
  if (evt) {
    events.push(evt.text);
    if (evt.statChanges) {
      for (const [k, v] of Object.entries(evt.statChanges)) {
        s.stats[k as keyof Stats] = clamp(s.stats[k as keyof Stats] + (v as number), 0, 100);
      }
    }
    if (evt.moneyChange) s.money += evt.moneyChange;
    s.history.push({ age: s.age, text: evt.text, type: "event" });
  }

  // Relationship changes
  for (const r of s.relationships) {
    r.closeness = clamp(r.closeness + rand(-5, 5), 0, 100);
    if (r.closeness <= 0 && r.type === "friend") {
      events.push(`Lost touch with ${r.name}.`);
    }
  }
  s.relationships = s.relationships.filter(r => r.closeness > 0 || r.type === "parent" || r.type === "spouse" || r.type === "child");

  // Aging effects
  if (s.age > 50) s.stats.health = clamp(s.stats.health - rand(1, 3), 0, 100);
  if (s.age > 70) s.stats.health = clamp(s.stats.health - rand(2, 5), 0, 100);
  if (s.age > 60) s.stats.looks = clamp(s.stats.looks - rand(1, 2), 0, 100);

  // Item depreciation
  for (const item of s.inventory) {
    item.condition = Math.max(0, item.condition - rand(2, 8));
    item.value = Math.max(0, Math.floor(item.value * 0.95));
  }

  // Education auto-progress
  if (s.age === 6) { s.education = { ...s.education, level: "elementary", gpa: rand(60, 100) / 100 * 4 }; events.push("Started elementary school."); }
  if (s.age === 14) { s.education = { ...s.education, level: "high_school", gpa: parseFloat((rand(20, 40) / 10).toFixed(1)) }; events.push("Started high school."); }

  // Death check
  if (s.stats.health <= 0) {
    s.isAlive = false;
    s.causeOfDeath = `Died of poor health at age ${s.age}.`;
    events.push(s.causeOfDeath);
  } else if (s.age > 80 && Math.random() < (s.age - 80) * 0.03) {
    s.isAlive = false;
    s.causeOfDeath = `Passed away peacefully at age ${s.age}.`;
    events.push(s.causeOfDeath);
  }

  // Achievements
  s.achievements = checkAchievements(s);

  return { state: s, events };
}

// --- RANDOM EVENTS ---
function generateRandomEvent(s: GameState): ActionResult | null {
  if (Math.random() > 0.6) return null;
  const pool: (() => ActionResult)[] = [];

  if (s.age >= 5 && s.age <= 12) {
    pool.push(
      () => ({ text: "Won a spelling bee at school!", statChanges: { intelligence: 5, happiness: 8 } }),
      () => ({ text: "Fell off the playground and scraped your knee.", statChanges: { health: -5, happiness: -3 } }),
      () => ({ text: "Made a new best friend at school.", statChanges: { happiness: 10 } }),
      () => ({ text: "Got in trouble for talking in class.", statChanges: { intelligence: -2, happiness: -3 } }),
      () => ({ text: "Won first place in the science fair!", statChanges: { intelligence: 8, happiness: 10 } }),
      () => ({ text: "Got bullied at recess.", statChanges: { happiness: -10, health: -3 } }),
      () => ({ text: "Your teacher praised your artwork.", statChanges: { happiness: 8, intelligence: 3 } }),
    );
  }
  if (s.age >= 13 && s.age <= 17) {
    pool.push(
      () => ({ text: "Went viral on social media!", statChanges: { happiness: 10, looks: 3 } }),
      () => ({ text: "Failed a math test.", statChanges: { intelligence: -3, happiness: -5 } }),
      () => ({ text: "Had your first kiss.", statChanges: { happiness: 12 } }),
      () => ({ text: "Got caught sneaking out at night.", statChanges: { happiness: -5 } }),
      () => ({ text: "Joined the debate team and won a tournament!", statChanges: { intelligence: 8, happiness: 5 } }),
      () => ({ text: "Someone spread a rumor about you.", statChanges: { happiness: -10, looks: -3 } }),
      () => ({ text: "Got your driver's permit!", statChanges: { happiness: 10 } }),
    );
  }
  if (s.age >= 18) {
    pool.push(
      () => ({ text: "Found $20 on the street.", moneyChange: 20, statChanges: { happiness: 3 } }),
      () => ({ text: "Got food poisoning from a restaurant.", statChanges: { health: -10, happiness: -5 } }),
      () => ({ text: `A stranger complimented your ${pick(["smile", "style", "hair", "outfit"])}.`, statChanges: { happiness: 5, looks: 2 } }),
      () => ({ text: "Had a minor car accident.", statChanges: { health: -8, happiness: -5 }, moneyChange: -rand(500, 2000) }),
      () => ({ text: "Won a local lottery!", moneyChange: rand(100, 5000), statChanges: { happiness: 10 } }),
      () => ({ text: "Your wallet was stolen.", moneyChange: -rand(50, 500), statChanges: { happiness: -8 } }),
      () => ({ text: "Started going to the gym regularly.", statChanges: { health: 8, looks: 5, happiness: 3 } }),
      () => ({ text: "Went through a period of depression.", statChanges: { happiness: -15, health: -5 } }),
      () => ({ text: "Adopted a pet! Life feels better.", statChanges: { happiness: 12 } }),
      () => ({ text: "Got into a heated argument with a neighbor.", statChanges: { happiness: -5 } }),
    );
  }
  if (s.age >= 30) {
    pool.push(
      () => ({ text: "Had a midlife realization about your priorities.", statChanges: { intelligence: 5, happiness: -3 } }),
      () => ({ text: "Your doctor says you need to exercise more.", statChanges: { health: -5 } }),
      () => ({ text: "Reconnected with an old friend from school.", statChanges: { happiness: 8 } }),
    );
  }
  if (s.age >= 50) {
    pool.push(
      () => ({ text: "Started experiencing back pain.", statChanges: { health: -8, happiness: -3 } }),
      () => ({ text: "Your grandchild was born!", statChanges: { happiness: 15 } }),
      () => ({ text: "Celebrated a milestone anniversary.", statChanges: { happiness: 10 } }),
    );
  }

  if (pool.length === 0) return null;
  return pick(pool)();
}

// --- ACTIONS ---
export function getAvailableJobs(s: GameState): JobListing[] {
  const allJobs: JobListing[] = [
    // No education needed
    { title: "Cashier", field: "Retail", salary: 18000, requiresEducation: "none", requiresIntelligence: 0, happiness: -5 },
    { title: "Waiter", field: "Food", salary: 20000, requiresEducation: "none", requiresIntelligence: 0, happiness: -3 },
    { title: "Janitor", field: "Service", salary: 22000, requiresEducation: "none", requiresIntelligence: 0, happiness: -8 },
    { title: "Delivery Driver", field: "Transport", salary: 25000, requiresEducation: "none", requiresIntelligence: 10, happiness: -2 },
    { title: "Barista", field: "Food", salary: 19000, requiresEducation: "none", requiresIntelligence: 5, happiness: 0 },
    { title: "Security Guard", field: "Security", salary: 28000, requiresEducation: "none", requiresIntelligence: 10, happiness: -5 },
    { title: "Construction Worker", field: "Labor", salary: 35000, requiresEducation: "none", requiresIntelligence: 10, happiness: -3 },
    { title: "Mechanic", field: "Auto", salary: 38000, requiresEducation: "high_school", requiresIntelligence: 20, happiness: 2 },
    // High school
    { title: "Office Assistant", field: "Admin", salary: 28000, requiresEducation: "high_school", requiresIntelligence: 20, happiness: -2 },
    { title: "Sales Associate", field: "Sales", salary: 32000, requiresEducation: "high_school", requiresIntelligence: 25, happiness: 0 },
    { title: "Electrician", field: "Trade", salary: 45000, requiresEducation: "high_school", requiresIntelligence: 30, happiness: 3 },
    { title: "Real Estate Agent", field: "Sales", salary: 50000, requiresEducation: "high_school", requiresIntelligence: 35, happiness: 5 },
    // College
    { title: "Software Developer", field: "Tech", salary: 75000, requiresEducation: "college", requiresIntelligence: 50, happiness: 8 },
    { title: "Accountant", field: "Finance", salary: 60000, requiresEducation: "college", requiresIntelligence: 45, happiness: 2 },
    { title: "Marketing Manager", field: "Marketing", salary: 65000, requiresEducation: "college", requiresIntelligence: 40, happiness: 5 },
    { title: "Nurse", field: "Healthcare", salary: 58000, requiresEducation: "college", requiresIntelligence: 45, happiness: 6 },
    { title: "Teacher", field: "Education", salary: 45000, requiresEducation: "college", requiresIntelligence: 40, happiness: 7 },
    { title: "Graphic Designer", field: "Design", salary: 52000, requiresEducation: "college", requiresIntelligence: 35, happiness: 8 },
    { title: "Financial Analyst", field: "Finance", salary: 70000, requiresEducation: "college", requiresIntelligence: 50, happiness: 3 },
    { title: "Engineer", field: "Engineering", salary: 80000, requiresEducation: "college", requiresIntelligence: 55, happiness: 6 },
    // Masters
    { title: "Data Scientist", field: "Tech", salary: 110000, requiresEducation: "masters", requiresIntelligence: 65, happiness: 7 },
    { title: "Lawyer", field: "Law", salary: 120000, requiresEducation: "masters", requiresIntelligence: 60, happiness: 4 },
    { title: "Architect", field: "Design", salary: 85000, requiresEducation: "masters", requiresIntelligence: 55, happiness: 8 },
    { title: "Psychologist", field: "Healthcare", salary: 80000, requiresEducation: "masters", requiresIntelligence: 55, happiness: 9 },
    // PhD
    { title: "Surgeon", field: "Healthcare", salary: 250000, requiresEducation: "phd", requiresIntelligence: 80, happiness: 7 },
    { title: "Professor", field: "Education", salary: 95000, requiresEducation: "phd", requiresIntelligence: 70, happiness: 9 },
    { title: "Research Scientist", field: "Science", salary: 100000, requiresEducation: "phd", requiresIntelligence: 75, happiness: 8 },
    { title: "CEO", field: "Business", salary: 200000, requiresEducation: "masters", requiresIntelligence: 70, happiness: 5 },
  ];

  const eduRank = { none: 0, elementary: 1, high_school: 2, college: 3, masters: 4, phd: 5 };
  return allJobs
    .filter(j => eduRank[s.education.level] >= eduRank[j.requiresEducation] && s.stats.intelligence >= j.requiresIntelligence)
    .sort(() => Math.random() - 0.5)
    .slice(0, 5);
}

export function applyForJob(state: GameState, job: JobListing): { state: GameState; success: boolean; text: string } {
  const chance = Math.min(90, 40 + state.stats.intelligence + (state.stats.looks * 0.2));
  const success = Math.random() * 100 < chance;
  if (success) {
    const newJob: Job = { title: job.title, field: job.field, salary: job.salary, yearsWorked: 0, happiness: job.happiness };
    return {
      state: { ...state, job: newJob, salary: job.salary, history: [...state.history, { age: state.age, text: `Started working as a ${job.title} ($${job.salary.toLocaleString()}/yr).`, type: "job" }] },
      success: true,
      text: `You got the job as a ${job.title}! Salary: $${job.salary.toLocaleString()}/year.`,
    };
  }
  return { state, success: false, text: `You didn't get the ${job.title} position. Keep trying!` };
}

export function quitJob(state: GameState): GameState {
  if (!state.job) return state;
  const text = `Quit your job as a ${state.job.title}.`;
  return { ...state, job: null, salary: 0, history: [...state.history, { age: state.age, text, type: "job" }] };
}

export const SHOP_ITEMS: ShopItem[] = [
  // Vehicles
  { name: "Used Bicycle", category: "Vehicle", price: 200, happinessBoost: 3, looksBoost: 0 },
  { name: "Skateboard", category: "Vehicle", price: 150, happinessBoost: 4, looksBoost: 1 },
  { name: "Used Car", category: "Vehicle", price: 5000, happinessBoost: 8, looksBoost: 3 },
  { name: "Sedan", category: "Vehicle", price: 25000, happinessBoost: 10, looksBoost: 5 },
  { name: "SUV", category: "Vehicle", price: 40000, happinessBoost: 12, looksBoost: 6 },
  { name: "Sports Car", category: "Vehicle", price: 80000, happinessBoost: 18, looksBoost: 10 },
  { name: "Luxury Car", category: "Vehicle", price: 150000, happinessBoost: 20, looksBoost: 15 },
  { name: "Supercar", category: "Vehicle", price: 500000, happinessBoost: 25, looksBoost: 20 },
  // Housing
  { name: "Studio Apartment", category: "Housing", price: 50000, happinessBoost: 5, looksBoost: 0 },
  { name: "1-Bedroom Apartment", category: "Housing", price: 100000, happinessBoost: 8, looksBoost: 0 },
  { name: "Small House", category: "Housing", price: 200000, happinessBoost: 12, looksBoost: 0 },
  { name: "Family Home", category: "Housing", price: 400000, happinessBoost: 15, looksBoost: 0 },
  { name: "Luxury Condo", category: "Housing", price: 600000, happinessBoost: 18, looksBoost: 5 },
  { name: "Mansion", category: "Housing", price: 2000000, happinessBoost: 25, looksBoost: 10 },
  // Electronics
  { name: "Smartphone", category: "Electronics", price: 800, happinessBoost: 5, looksBoost: 1 },
  { name: "Laptop", category: "Electronics", price: 1200, happinessBoost: 5, looksBoost: 0 },
  { name: "Gaming Console", category: "Electronics", price: 500, happinessBoost: 8, looksBoost: 0 },
  { name: "Smart Watch", category: "Electronics", price: 400, happinessBoost: 3, looksBoost: 2 },
  { name: "VR Headset", category: "Electronics", price: 600, happinessBoost: 7, looksBoost: 0 },
  // Fashion
  { name: "Designer Outfit", category: "Fashion", price: 2000, happinessBoost: 5, looksBoost: 8 },
  { name: "Sneaker Collection", category: "Fashion", price: 1500, happinessBoost: 5, looksBoost: 5 },
  { name: "Luxury Watch", category: "Fashion", price: 10000, happinessBoost: 6, looksBoost: 10 },
  { name: "Designer Bag", category: "Fashion", price: 5000, happinessBoost: 5, looksBoost: 7 },
  { name: "Jewelry", category: "Fashion", price: 8000, happinessBoost: 5, looksBoost: 8 },
  // Leisure
  { name: "Gym Membership", category: "Leisure", price: 500, happinessBoost: 5, looksBoost: 3 },
  { name: "Vacation Trip", category: "Leisure", price: 3000, happinessBoost: 15, looksBoost: 0 },
  { name: "World Cruise", category: "Leisure", price: 15000, happinessBoost: 20, looksBoost: 0 },
  { name: "Private Island Trip", category: "Leisure", price: 50000, happinessBoost: 25, looksBoost: 0 },
];

export function buyItem(state: GameState, item: ShopItem): { state: GameState; success: boolean; text: string } {
  if (state.money < item.price) {
    return { state, success: false, text: `Can't afford ${item.name}. You need $${item.price.toLocaleString()}.` };
  }
  const owned: OwnedItem = { name: item.name, category: item.category, value: item.price, condition: 100 };
  const newStats = { ...state.stats, happiness: clamp(state.stats.happiness + item.happinessBoost, 0, 100), looks: clamp(state.stats.looks + item.looksBoost, 0, 100) };
  return {
    state: { ...state, money: state.money - item.price, totalSpent: state.totalSpent + item.price, stats: newStats, inventory: [...state.inventory, owned], history: [...state.history, { age: state.age, text: `Bought a ${item.name} for $${item.price.toLocaleString()}.`, type: "purchase" }] },
    success: true,
    text: `Bought a ${item.name} for $${item.price.toLocaleString()}!`,
  };
}

export function sellItem(state: GameState, index: number): { state: GameState; text: string } {
  const item = state.inventory[index];
  if (!item) return { state, text: "Item not found." };
  const sellPrice = Math.floor(item.value * (item.condition / 100) * 0.7);
  const newInv = state.inventory.filter((_, i) => i !== index);
  return {
    state: { ...state, money: state.money + sellPrice, inventory: newInv, history: [...state.history, { age: state.age, text: `Sold ${item.name} for $${sellPrice.toLocaleString()}.`, type: "purchase" }] },
    text: `Sold ${item.name} for $${sellPrice.toLocaleString()}.`,
  };
}

// --- INVESTMENTS ---
export const INVESTMENT_OPTIONS = [
  { type: "Stock", name: "TechCorp", price: 150 },
  { type: "Stock", name: "HealthPlus", price: 80 },
  { type: "Stock", name: "GreenEnergy", price: 45 },
  { type: "Stock", name: "FoodChain", price: 60 },
  { type: "Stock", name: "BankGlobal", price: 120 },
  { type: "Crypto", name: "BitCoin", price: 40000 },
  { type: "Crypto", name: "EthCoin", price: 2500 },
  { type: "Crypto", name: "DogeMoon", price: 5 },
  { type: "Crypto", name: "SolanaX", price: 100 },
  { type: "Real Estate", name: "Downtown Condo", price: 200000 },
  { type: "Real Estate", name: "Suburban Plot", price: 50000 },
  { type: "Real Estate", name: "Beach Property", price: 350000 },
];

export function buyInvestment(state: GameState, option: typeof INVESTMENT_OPTIONS[0], qty: number): { state: GameState; success: boolean; text: string } {
  const cost = option.price * qty;
  if (state.money < cost) return { state, success: false, text: `Can't afford it. Need $${cost.toLocaleString()}.` };
  const existing = state.investments.find(i => i.name === option.name);
  let newInvestments: Investment[];
  if (existing) {
    newInvestments = state.investments.map(i => i.name === option.name ? { ...i, quantity: i.quantity + qty, buyPrice: Math.round((i.buyPrice * i.quantity + option.price * qty) / (i.quantity + qty)) } : i);
  } else {
    newInvestments = [...state.investments, { type: option.type, name: option.name, buyPrice: option.price, currentPrice: option.price, quantity: qty }];
  }
  return {
    state: { ...state, money: state.money - cost, investments: newInvestments, totalSpent: state.totalSpent + cost, history: [...state.history, { age: state.age, text: `Invested $${cost.toLocaleString()} in ${option.name}.`, type: "invest" }] },
    success: true,
    text: `Bought ${qty}x ${option.name} for $${cost.toLocaleString()}.`,
  };
}

export function sellInvestment(state: GameState, index: number): { state: GameState; text: string } {
  const inv = state.investments[index];
  if (!inv) return { state, text: "Investment not found." };
  const value = inv.currentPrice * inv.quantity;
  const profit = value - (inv.buyPrice * inv.quantity);
  return {
    state: { ...state, money: state.money + value, totalEarned: state.totalEarned + value, investments: state.investments.filter((_, i) => i !== index), history: [...state.history, { age: state.age, text: `Sold ${inv.name} for $${value.toLocaleString()} (${profit >= 0 ? "+" : ""}$${profit.toLocaleString()}).`, type: "invest" }] },
    text: `Sold ${inv.name} for $${value.toLocaleString()} (${profit >= 0 ? "profit" : "loss"}: $${Math.abs(profit).toLocaleString()}).`,
  };
}

// --- EDUCATION ---
export function enrollCollege(state: GameState): { state: GameState; text: string } {
  if (state.education.level !== "high_school") return { state, text: "You need a high school diploma first." };
  if (state.money < 20000) return { state, text: "Need $20,000 for tuition." };
  const degrees = ["Computer Science", "Business", "Engineering", "Biology", "Psychology", "Economics", "Art", "Literature"];
  const degree = pick(degrees);
  return {
    state: { ...state, money: state.money - 20000, education: { level: "college", gpa: parseFloat((rand(25, 40) / 10).toFixed(1)), degree }, stats: { ...state.stats, intelligence: clamp(state.stats.intelligence + 10, 0, 100) }, history: [...state.history, { age: state.age, text: `Enrolled in college studying ${degree}.`, type: "education" }] },
    text: `Enrolled in college — studying ${degree}! (-$20,000)`,
  };
}

export function enrollGradSchool(state: GameState, level: "masters" | "phd"): { state: GameState; text: string } {
  const cost = level === "masters" ? 40000 : 60000;
  const req = level === "masters" ? "college" : "masters";
  if (state.education.level !== req) return { state, text: `You need a ${req} degree first.` };
  if (state.money < cost) return { state, text: `Need $${cost.toLocaleString()} for tuition.` };
  return {
    state: { ...state, money: state.money - cost, education: { ...state.education, level }, stats: { ...state.stats, intelligence: clamp(state.stats.intelligence + 15, 0, 100) }, history: [...state.history, { age: state.age, text: `Earned a ${level === "masters" ? "Master's" : "PhD"} degree!`, type: "education" }] },
    text: `Earned your ${level === "masters" ? "Master's" : "PhD"} degree! (-$${cost.toLocaleString()})`,
  };
}

// --- RELATIONSHIPS ---
export function findPartner(state: GameState): { state: GameState; text: string } {
  if (state.partner) return { state, text: "You're already in a relationship!" };
  const chance = 20 + state.stats.looks * 0.3 + state.stats.happiness * 0.2;
  if (Math.random() * 100 > chance) return { state, text: "You went on a date but didn't feel a connection." };
  const name = randName(state.gender === "male" ? "female" : "male");
  const p: Relationship = { name, type: "partner", closeness: rand(40, 70), age: state.age + rand(-5, 5) };
  return {
    state: { ...state, partner: p, relationships: [...state.relationships, p], stats: { ...state.stats, happiness: clamp(state.stats.happiness + 10, 0, 100) }, history: [...state.history, { age: state.age, text: `Started dating ${name}.`, type: "relationship" }] },
    text: `You started dating ${name}!`,
  };
}

export function marry(state: GameState): { state: GameState; text: string } {
  if (!state.partner) return { state, text: "You need a partner first!" };
  if (state.partner.type === "spouse") return { state, text: "You're already married!" };
  if (state.money < 5000) return { state, text: "Need at least $5,000 for the wedding." };
  const p = { ...state.partner, type: "spouse" as const };
  return {
    state: { ...state, money: state.money - 5000, partner: p, relationships: state.relationships.map(r => r.name === p.name ? p : r), stats: { ...state.stats, happiness: clamp(state.stats.happiness + 15, 0, 100) }, history: [...state.history, { age: state.age, text: `Married ${p.name}!`, type: "relationship" }] },
    text: `You married ${state.partner.name}! (-$5,000)`,
  };
}

export function haveChild(state: GameState): { state: GameState; text: string } {
  if (!state.partner || state.partner.type !== "spouse") return { state, text: "You need to be married first." };
  const childName = pick(state.gender === "male" ? FEMALE_NAMES : MALE_NAMES) + " " + state.name.split(" ").pop();
  const child = { name: childName, age: 0 };
  return {
    state: { ...state, children: [...state.children, child], stats: { ...state.stats, happiness: clamp(state.stats.happiness + 12, 0, 100) }, history: [...state.history, { age: state.age, text: `Your child ${childName} was born!`, type: "relationship" }] },
    text: `Congratulations! ${childName} was born!`,
  };
}

// --- HELPERS ---
function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function checkAchievements(s: GameState): string[] {
  const a: string[] = [];
  if (s.money >= 1000000) a.push("Millionaire");
  if (s.age >= 100) a.push("Centenarian");
  if (s.stats.intelligence >= 95) a.push("Genius");
  if (s.stats.looks >= 95) a.push("Supermodel");
  if (s.inventory.length >= 10) a.push("Shopaholic");
  if (s.children.length >= 5) a.push("Big Family");
  if (s.totalEarned >= 5000000) a.push("High Roller");
  if (s.education.level === "phd") a.push("Scholar");
  if (s.investments.length >= 5) a.push("Investor");
  if (s.relationships.filter(r => r.type === "friend").length >= 5) a.push("Popular");
  if (s.age < 25 && !s.isAlive) a.push("Gone Too Soon");
  return a;
}

// --- STREAK ---
export function getStreak(): number {
  if (typeof window === "undefined") return 0;
  const data = localStorage.getItem("bc_streak");
  if (!data) return 0;
  const { count, lastPlayed } = JSON.parse(data);
  const today = new Date().toDateString();
  const yesterday = new Date(Date.now() - 86400000).toDateString();
  if (lastPlayed === today || lastPlayed === yesterday) return count;
  return 0;
}

export function updateStreak(): number {
  if (typeof window === "undefined") return 0;
  const data = localStorage.getItem("bc_streak");
  const today = new Date().toDateString();
  if (!data) { localStorage.setItem("bc_streak", JSON.stringify({ count: 1, lastPlayed: today })); return 1; }
  const { count, lastPlayed } = JSON.parse(data);
  if (lastPlayed === today) return count;
  const yesterday = new Date(Date.now() - 86400000).toDateString();
  const newCount = lastPlayed === yesterday ? count + 1 : 1;
  localStorage.setItem("bc_streak", JSON.stringify({ count: newCount, lastPlayed: today }));
  return newCount;
}

export function getNetWorth(s: GameState): number {
  const invValue = s.investments.reduce((sum, i) => sum + i.currentPrice * i.quantity, 0);
  const itemValue = s.inventory.reduce((sum, i) => sum + i.value, 0);
  return s.money + invValue + itemValue;
}
