"use client";

import { useState, useCallback, useEffect } from "react";
import {
  GameState, createNewGame, ageUp, getAvailableJobs, applyForJob, quitJob,
  SHOP_ITEMS, buyItem, sellItem, INVESTMENT_OPTIONS, buyInvestment, sellInvestment,
  enrollCollege, enrollGradSchool, findPartner, marry, haveChild,
  updateStreak, getStreak, getNetWorth,
} from "@/lib/game-engine";

type Screen = "name" | "main" | "jobs" | "shop" | "invest" | "education" | "relationships" | "inventory" | "dead";

export default function PlayPage() {
  const [state, setState] = useState<GameState | null>(null);
  const [screen, setScreen] = useState<Screen>("name");
  const [events, setEvents] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [nameInput, setNameInput] = useState("");
  const [gender, setGender] = useState<"male" | "female">("male");
  const [streak] = useState(getStreak());

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 2500); };

  const startGame = useCallback(() => {
    const name = nameInput.trim() || (gender === "male" ? "Alex" : "Emma");
    const s = createNewGame(name, gender);
    setState(s);
    setEvents([`${name} was born!`]);
    setScreen("main");
    updateStreak();
  }, [nameInput, gender]);

  const handleAgeUp = () => {
    if (!state) return;
    const result = ageUp(state);
    setState(result.state);
    setEvents(result.events);
    if (!result.state.isAlive) setScreen("dead");
  };

  const handleApplyJob = (job: ReturnType<typeof getAvailableJobs>[0]) => {
    if (!state) return;
    const result = applyForJob(state, job);
    setState(result.state);
    showToast(result.text);
    if (result.success) setScreen("main");
  };

  const handleBuyItem = (item: typeof SHOP_ITEMS[0]) => {
    if (!state) return;
    const result = buyItem(state, item);
    setState(result.state);
    showToast(result.text);
  };

  const handleSellItem = (idx: number) => {
    if (!state) return;
    const result = sellItem(state, idx);
    setState(result.state);
    showToast(result.text);
  };

  const handleBuyInvestment = (opt: typeof INVESTMENT_OPTIONS[0]) => {
    if (!state) return;
    const result = buyInvestment(state, opt, 1);
    setState(result.state);
    showToast(result.text);
  };

  const handleSellInvestment = (idx: number) => {
    if (!state) return;
    const result = sellInvestment(state, idx);
    setState(result.state);
    showToast(result.text);
  };

  const handleEducation = (type: "college" | "masters" | "phd") => {
    if (!state) return;
    const result = type === "college" ? enrollCollege(state) : enrollGradSchool(state, type);
    setState(result.state);
    showToast(result.text);
  };

  const handleFindPartner = () => {
    if (!state) return;
    const result = findPartner(state);
    setState(result.state);
    showToast(result.text);
  };

  const handleMarry = () => {
    if (!state) return;
    const result = marry(state);
    setState(result.state);
    showToast(result.text);
  };

  const handleHaveChild = () => {
    if (!state) return;
    const result = haveChild(state);
    setState(result.state);
    showToast(result.text);
  };

  // --- NAME SCREEN ---
  if (screen === "name") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-background">
        <div className="max-w-sm w-full space-y-6 text-center">
          <h1 className="text-3xl font-bold"><span className="text-pink">Beyond</span> Choices</h1>
          <p className="text-muted text-sm">Create your character</p>
          <input
            type="text"
            placeholder="Enter your name..."
            value={nameInput}
            onChange={e => setNameInput(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-card border border-[#2a2a2a] text-white text-center focus:border-pink outline-none"
          />
          <div className="flex gap-3">
            <button onClick={() => setGender("male")} className={`flex-1 py-3 rounded-xl border-2 font-medium transition-all ${gender === "male" ? "border-pink bg-pink/20 text-pink" : "border-[#2a2a2a] text-muted"}`}>Male</button>
            <button onClick={() => setGender("female")} className={`flex-1 py-3 rounded-xl border-2 font-medium transition-all ${gender === "female" ? "border-pink bg-pink/20 text-pink" : "border-[#2a2a2a] text-muted"}`}>Female</button>
          </div>
          <button onClick={startGame} className="w-full py-4 rounded-xl bg-pink text-white font-bold text-lg hover:bg-pink/80 active:scale-[0.98] transition-all">Start Life</button>
        </div>
      </div>
    );
  }

  if (!state) return null;

  // --- DEAD SCREEN ---
  if (screen === "dead") {
    const nw = getNetWorth(state);
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-background">
        <div className="max-w-sm w-full space-y-5 text-center animate-fade-in-up">
          <h1 className="text-3xl font-bold text-pink">Game Over</h1>
          <p className="text-muted">{state.causeOfDeath}</p>
          <div className="bg-card rounded-2xl p-5 border border-[#2a2a2a] grid grid-cols-2 gap-4">
            <div><p className="text-2xl font-bold text-pink">{state.age}</p><p className="text-xs text-muted">Age</p></div>
            <div><p className="text-2xl font-bold text-pink">${nw.toLocaleString()}</p><p className="text-xs text-muted">Net Worth</p></div>
            <div><p className="text-2xl font-bold text-pink">{state.children.length}</p><p className="text-xs text-muted">Children</p></div>
            <div><p className="text-2xl font-bold text-pink">{state.education.level}</p><p className="text-xs text-muted">Education</p></div>
          </div>
          {state.job && <p className="text-sm text-muted">Last job: {state.job.title}</p>}
          {state.achievements.length > 0 && (
            <div className="flex flex-wrap gap-2 justify-center">
              {state.achievements.map(a => <span key={a} className="px-3 py-1 rounded-full bg-pink/20 border border-pink/40 text-sm text-pink">🏆 {a}</span>)}
            </div>
          )}
          <button onClick={() => { setScreen("name"); setState(null); setNameInput(""); }} className="w-full py-4 rounded-xl bg-pink text-white font-bold hover:bg-pink/80 active:scale-[0.98] transition-all">New Life</button>
        </div>
      </div>
    );
  }

  // --- MAIN GAME SCREEN ---
  const nw = getNetWorth(state);
  const isChild = state.age < 18;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Toast */}
      {toast && <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-card border border-pink/40 text-white px-4 py-2 rounded-xl text-sm shadow-lg animate-fade-in-up max-w-xs text-center">{toast}</div>}

      {/* Header */}
      <header className="sticky top-0 z-10 bg-background/90 backdrop-blur-md border-b border-[#2a2a2a] px-4 py-2">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-sm font-bold text-pink">{state.name}</h1>
            <p className="text-xs text-muted">{state.job?.title || (isChild ? "Student" : "Unemployed")}</p>
          </div>
          <div className="text-right">
            <p className="text-sm font-bold text-pink">Age {state.age}</p>
            <p className="text-xs text-success font-medium">${state.money.toLocaleString()}</p>
          </div>
        </div>
      </header>

      {/* Stats */}
      <div className="px-4 py-2 border-b border-[#1a1a1a]">
        <div className="max-w-md mx-auto space-y-1.5">
          {([
            ["Happiness", "😊", state.stats.happiness],
            ["Health", "❤️", state.stats.health],
            ["Intelligence", "🧠", state.stats.intelligence],
            ["Looks", "✨", state.stats.looks],
          ] as [string, string, number][]).map(([label, emoji, val]) => (
            <div key={label} className="flex items-center gap-2">
              <span className="text-xs w-5">{emoji}</span>
              <div className="flex-1 h-2.5 bg-[#2a2a2a] rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all duration-500" style={{ width: `${val}%`, background: val > 60 ? "linear-gradient(90deg,#ff2d78,#ff6b9d)" : val > 30 ? "linear-gradient(90deg,#ff6b9d,#ffaa55)" : "linear-gradient(90deg,#ff4444,#ff6644)" }} />
              </div>
              <span className="text-xs text-muted w-7 text-right">{val}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Sub-screens */}
      <main className="flex-1 px-4 py-3 overflow-y-auto">
        <div className="max-w-md mx-auto">

          {screen === "main" && (
            <div className="space-y-3">
              {/* Events */}
              {events.length > 0 && (
                <div className="bg-card rounded-xl p-4 border border-[#2a2a2a] space-y-1">
                  {events.map((e, i) => <p key={i} className="text-sm">{e}</p>)}
                </div>
              )}

              {/* Info cards */}
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="bg-card rounded-lg p-2 border border-[#2a2a2a]"><p className="text-pink font-bold">${nw.toLocaleString()}</p><p className="text-muted">Net Worth</p></div>
                <div className="bg-card rounded-lg p-2 border border-[#2a2a2a]"><p className="text-pink font-bold capitalize">{state.education.level.replace("_", " ")}</p><p className="text-muted">Education</p></div>
                <div className="bg-card rounded-lg p-2 border border-[#2a2a2a]"><p className="text-pink font-bold">{state.partner?.name?.split(" ")[0] || "Single"}</p><p className="text-muted">Partner</p></div>
              </div>

              {/* Action buttons */}
              <div className="grid grid-cols-2 gap-2">
                {!isChild && <ActionBtn icon="💼" label="Jobs" onClick={() => setScreen("jobs")} />}
                {!isChild && <ActionBtn icon="🛍️" label="Shop" onClick={() => setScreen("shop")} />}
                {!isChild && <ActionBtn icon="📈" label="Invest" onClick={() => setScreen("invest")} />}
                {state.age >= 16 && <ActionBtn icon="🎓" label="Education" onClick={() => setScreen("education")} />}
                {state.age >= 16 && <ActionBtn icon="❤️" label="Relationships" onClick={() => setScreen("relationships")} />}
                <ActionBtn icon="🎒" label={`Inventory (${state.inventory.length})`} onClick={() => setScreen("inventory")} />
              </div>

              {/* Age Up */}
              <button onClick={handleAgeUp} className="w-full py-4 rounded-xl bg-pink text-white font-bold text-lg hover:bg-pink/80 active:scale-[0.98] transition-all shadow-[0_0_20px_rgba(255,45,120,0.2)]">
                Age Up →
              </button>
            </div>
          )}

          {/* JOBS SCREEN */}
          {screen === "jobs" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-pink">💼 Jobs</h2>
                <button onClick={() => setScreen("main")} className="text-sm text-muted hover:text-white">← Back</button>
              </div>
              {state.job && (
                <div className="bg-card rounded-xl p-4 border border-pink/30">
                  <p className="font-medium">{state.job.title}</p>
                  <p className="text-sm text-muted">${state.job.salary.toLocaleString()}/yr • {state.job.yearsWorked}yr{state.job.yearsWorked !== 1 ? "s" : ""}</p>
                  <button onClick={() => { setState(quitJob(state)); showToast("You quit your job."); }} className="mt-2 text-sm text-danger hover:underline">Quit Job</button>
                </div>
              )}
              <p className="text-xs text-muted">Available positions:</p>
              {getAvailableJobs(state).map((j, i) => (
                <button key={i} onClick={() => handleApplyJob(j)} className="w-full bg-card rounded-xl p-3 border border-[#2a2a2a] text-left hover:border-pink/40 transition-all">
                  <p className="font-medium">{j.title}</p>
                  <p className="text-sm text-muted">{j.field} • ${j.salary.toLocaleString()}/yr</p>
                </button>
              ))}
            </div>
          )}

          {/* SHOP SCREEN */}
          {screen === "shop" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-pink">🛍️ Shop</h2>
                <button onClick={() => setScreen("main")} className="text-sm text-muted hover:text-white">← Back</button>
              </div>
              <p className="text-xs text-success">Balance: ${state.money.toLocaleString()}</p>
              {["Vehicle", "Housing", "Electronics", "Fashion", "Leisure"].map(cat => (
                <div key={cat}>
                  <p className="text-xs text-muted font-bold mt-2 mb-1">{cat}</p>
                  {SHOP_ITEMS.filter(i => i.category === cat).map((item, i) => (
                    <button key={i} onClick={() => handleBuyItem(item)} disabled={state.money < item.price} className="w-full bg-card rounded-lg p-3 border border-[#2a2a2a] text-left mb-1.5 hover:border-pink/40 transition-all disabled:opacity-40">
                      <div className="flex justify-between items-center">
                        <p className="font-medium text-sm">{item.name}</p>
                        <p className={`text-sm font-bold ${state.money >= item.price ? "text-success" : "text-danger"}`}>${item.price.toLocaleString()}</p>
                      </div>
                    </button>
                  ))}
                </div>
              ))}
            </div>
          )}

          {/* INVEST SCREEN */}
          {screen === "invest" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-pink">📈 Investments</h2>
                <button onClick={() => setScreen("main")} className="text-sm text-muted hover:text-white">← Back</button>
              </div>
              <p className="text-xs text-success">Balance: ${state.money.toLocaleString()}</p>
              {state.investments.length > 0 && (
                <div>
                  <p className="text-xs text-muted font-bold mb-1">Your Portfolio</p>
                  {state.investments.map((inv, i) => {
                    const profit = (inv.currentPrice - inv.buyPrice) * inv.quantity;
                    return (
                      <div key={i} className="bg-card rounded-lg p-3 border border-[#2a2a2a] mb-1.5 flex justify-between items-center">
                        <div>
                          <p className="font-medium text-sm">{inv.name} <span className="text-muted">x{inv.quantity}</span></p>
                          <p className={`text-xs ${profit >= 0 ? "text-success" : "text-danger"}`}>{profit >= 0 ? "+" : ""}${profit.toLocaleString()} ({Math.round((profit / (inv.buyPrice * inv.quantity)) * 100)}%)</p>
                        </div>
                        <button onClick={() => handleSellInvestment(i)} className="text-xs text-pink border border-pink/40 px-3 py-1 rounded-lg hover:bg-pink/10">Sell</button>
                      </div>
                    );
                  })}
                </div>
              )}
              <p className="text-xs text-muted font-bold mb-1">Buy</p>
              {INVESTMENT_OPTIONS.map((opt, i) => (
                <button key={i} onClick={() => handleBuyInvestment(opt)} disabled={state.money < opt.price} className="w-full bg-card rounded-lg p-3 border border-[#2a2a2a] text-left mb-1.5 hover:border-pink/40 transition-all disabled:opacity-40">
                  <div className="flex justify-between items-center">
                    <div><p className="font-medium text-sm">{opt.name}</p><p className="text-xs text-muted">{opt.type}</p></div>
                    <p className={`text-sm font-bold ${state.money >= opt.price ? "text-success" : "text-danger"}`}>${opt.price.toLocaleString()}</p>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* EDUCATION SCREEN */}
          {screen === "education" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-pink">🎓 Education</h2>
                <button onClick={() => setScreen("main")} className="text-sm text-muted hover:text-white">← Back</button>
              </div>
              <div className="bg-card rounded-xl p-4 border border-[#2a2a2a]">
                <p className="font-medium capitalize">{state.education.level.replace("_", " ")}</p>
                {state.education.degree && <p className="text-sm text-muted">{state.education.degree}</p>}
                <p className="text-sm text-muted">GPA: {state.education.gpa.toFixed(1)}</p>
              </div>
              {state.education.level === "high_school" && (
                <button onClick={() => handleEducation("college")} disabled={state.money < 20000} className="w-full bg-card rounded-xl p-4 border border-[#2a2a2a] text-left hover:border-pink/40 disabled:opacity-40">
                  <p className="font-medium">📚 Enroll in College</p>
                  <p className="text-sm text-muted">$20,000 • +Intelligence</p>
                </button>
              )}
              {state.education.level === "college" && (
                <button onClick={() => handleEducation("masters")} disabled={state.money < 40000} className="w-full bg-card rounded-xl p-4 border border-[#2a2a2a] text-left hover:border-pink/40 disabled:opacity-40">
                  <p className="font-medium">📖 Get Master{"'"}s Degree</p>
                  <p className="text-sm text-muted">$40,000 • +Intelligence • Better jobs</p>
                </button>
              )}
              {state.education.level === "masters" && (
                <button onClick={() => handleEducation("phd")} disabled={state.money < 60000} className="w-full bg-card rounded-xl p-4 border border-[#2a2a2a] text-left hover:border-pink/40 disabled:opacity-40">
                  <p className="font-medium">🎓 Earn PhD</p>
                  <p className="text-sm text-muted">$60,000 • +Intelligence • Top-tier jobs</p>
                </button>
              )}
            </div>
          )}

          {/* RELATIONSHIPS SCREEN */}
          {screen === "relationships" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-pink">❤️ Relationships</h2>
                <button onClick={() => setScreen("main")} className="text-sm text-muted hover:text-white">← Back</button>
              </div>
              <div className="flex gap-2">
                {!state.partner && <button onClick={handleFindPartner} className="flex-1 py-3 rounded-xl border-2 border-pink text-pink font-medium hover:bg-pink/10">Find Love</button>}
                {state.partner && state.partner.type === "partner" && <button onClick={handleMarry} className="flex-1 py-3 rounded-xl border-2 border-pink text-pink font-medium hover:bg-pink/10">Marry</button>}
                {state.partner?.type === "spouse" && <button onClick={handleHaveChild} className="flex-1 py-3 rounded-xl border-2 border-pink text-pink font-medium hover:bg-pink/10">Have Child</button>}
              </div>
              {state.relationships.map((r, i) => (
                <div key={i} className="bg-card rounded-lg p-3 border border-[#2a2a2a] flex justify-between items-center">
                  <div>
                    <p className="font-medium text-sm">{r.name}</p>
                    <p className="text-xs text-muted capitalize">{r.type} • Age {r.age}</p>
                  </div>
                  <div className="w-16 h-2 bg-[#2a2a2a] rounded-full overflow-hidden">
                    <div className="h-full rounded-full bg-pink" style={{ width: `${r.closeness}%` }} />
                  </div>
                </div>
              ))}
              {state.children.length > 0 && (
                <div>
                  <p className="text-xs text-muted font-bold mb-1">Children</p>
                  {state.children.map((c, i) => (
                    <div key={i} className="bg-card rounded-lg p-3 border border-[#2a2a2a] mb-1.5">
                      <p className="text-sm">{c.name} <span className="text-muted">• Age {c.age}</span></p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* INVENTORY SCREEN */}
          {screen === "inventory" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-pink">🎒 Inventory</h2>
                <button onClick={() => setScreen("main")} className="text-sm text-muted hover:text-white">← Back</button>
              </div>
              {state.inventory.length === 0 && <p className="text-sm text-muted text-center py-8">No items yet. Visit the shop!</p>}
              {state.inventory.map((item, i) => (
                <div key={i} className="bg-card rounded-lg p-3 border border-[#2a2a2a] flex justify-between items-center">
                  <div>
                    <p className="font-medium text-sm">{item.name}</p>
                    <p className="text-xs text-muted">{item.category} • Condition: {item.condition}%</p>
                  </div>
                  <button onClick={() => handleSellItem(i)} className="text-xs text-pink border border-pink/40 px-3 py-1 rounded-lg hover:bg-pink/10">Sell ${Math.floor(item.value * (item.condition / 100) * 0.7).toLocaleString()}</button>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Bottom nav */}
      {screen === "main" && streak > 0 && (
        <div className="text-center py-2 text-xs text-muted">🔥 {streak} day streak</div>
      )}
    </div>
  );
}

function ActionBtn({ icon, label, onClick }: { icon: string; label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="bg-card rounded-xl p-3 border border-[#2a2a2a] hover:border-pink/40 transition-all active:scale-[0.97] text-left">
      <span className="text-lg">{icon}</span>
      <p className="text-xs font-medium mt-1">{label}</p>
    </button>
  );
}
