"use client";

import { useState, useCallback } from "react";
import {
  GameState, createNewGame, ageUp, resolveEvent,
  getAvailableJobs, applyForJob, quitJob, workHarder, askForRaise, schmoozeBoard,
  doActivity, commitCrime,
  startBlackjack, blackjackHit, blackjackStand, settleBlackjack, BlackjackState,
  playSlots, playHorseRace, playRoulette,
  SHOP, buyAsset, sellAsset,
  INVESTMENT_OPTIONS, buyInvestment, sellInvestment,
  enrollCollege, enrollGradSchool,
  findPartner, interactRelationship, marry, haveChild, breakUp,
  createSocialMedia, postOnSocial,
  updateStreak, getNetWorth, LifeEvent,
} from "@/lib/game-engine";

type Tab = "main" | "activities" | "occupation" | "assets" | "relationships";
type SubScreen = null | "casino" | "crime" | "shop" | "invest" | "education" | "social" | "blackjack" | "slots" | "horses" | "roulette" | "joblist";

export default function PlayPage() {
  const [state, setState] = useState<GameState | null>(null);
  const [tab, setTab] = useState<Tab>("main");
  const [sub, setSub] = useState<SubScreen>(null);
  const [events, setEvents] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [nameInput, setNameInput] = useState("");
  const [gender, setGender] = useState<"male" | "female">("male");
  const [lifeEvent, setLifeEvent] = useState<LifeEvent | null>(null);
  const [eventResult, setEventResult] = useState<string | null>(null);
  const [bjState, setBjState] = useState<BlackjackState | null>(null);
  const [betAmount, setBetAmount] = useState(100);
  const [slotSymbols, setSlotSymbols] = useState<string[]>([]);
  const [screen, setScreen] = useState<"name" | "game" | "dead">("name");

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 3000); };

  const startGame = useCallback(() => {
    const name = nameInput.trim() || (gender === "male" ? "Alex" : "Emma");
    const s = createNewGame(name, gender);
    setState(s);
    setEvents([`${name} was born!`]);
    setScreen("game");
    setTab("main");
    updateStreak();
  }, [nameInput, gender]);

  const handleAgeUp = () => {
    if (!state) return;
    const result = ageUp(state);
    setState(result.state);
    setEvents(result.events);
    if (result.lifeEvent) {
      setLifeEvent(result.lifeEvent);
      setState(prev => prev ? { ...prev, pendingEvent: result.lifeEvent } : null);
    }
    if (!result.state.isAlive) setScreen("dead");
  };

  const handleEventChoice = (idx: number) => {
    if (!state) return;
    const result = resolveEvent({ ...state, pendingEvent: lifeEvent }, idx);
    setState(result.state);
    setEventResult(result.resultText);
    setTimeout(() => { setLifeEvent(null); setEventResult(null); }, 2500);
  };

  // --- NAME SCREEN ---
  if (screen === "name") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-[#0a0a0a]">
        <div className="max-w-sm w-full space-y-6 text-center">
          <div className="space-y-2">
            <h1 className="text-4xl font-black"><span className="text-[#ff2d78]">Beyond</span> <span className="text-white">Choices</span></h1>
            <p className="text-[#888] text-sm">Live a life. Make choices. Face consequences.</p>
          </div>
          <input
            type="text" placeholder="Enter your name..."
            value={nameInput} onChange={e => setNameInput(e.target.value)}
            className="w-full px-4 py-3.5 rounded-xl bg-[#1a1a1a] border border-[#333] text-white text-center text-lg focus:border-[#ff2d78] outline-none transition-colors"
          />
          <div className="flex gap-3">
            <button onClick={() => setGender("male")} className={`flex-1 py-3.5 rounded-xl border-2 font-bold transition-all ${gender === "male" ? "border-[#ff2d78] bg-[#ff2d78]/15 text-[#ff2d78]" : "border-[#333] text-[#888] hover:border-[#555]"}`}>♂ Male</button>
            <button onClick={() => setGender("female")} className={`flex-1 py-3.5 rounded-xl border-2 font-bold transition-all ${gender === "female" ? "border-[#ff2d78] bg-[#ff2d78]/15 text-[#ff2d78]" : "border-[#333] text-[#888] hover:border-[#555]"}`}>♀ Female</button>
          </div>
          <button onClick={startGame} className="w-full py-4 rounded-xl bg-[#ff2d78] text-white font-bold text-lg hover:bg-[#e0256a] active:scale-[0.98] transition-all shadow-[0_0_30px_rgba(255,45,120,0.3)]">
            Start Life →
          </button>
        </div>
      </div>
    );
  }

  if (!state) return null;

  // --- DEAD SCREEN ---
  if (screen === "dead") {
    const nw = getNetWorth(state);
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-[#0a0a0a]">
        <div className="max-w-sm w-full space-y-5 text-center">
          <h1 className="text-3xl font-black text-[#ff2d78]">R.I.P.</h1>
          <h2 className="text-xl font-bold text-white">{state.name}</h2>
          <p className="text-[#888] text-sm">{state.causeOfDeath}</p>
          <div className="bg-[#1a1a1a] rounded-2xl p-5 border border-[#333] grid grid-cols-2 gap-4">
            <StatBox label="Age" value={`${state.age}`} />
            <StatBox label="Net Worth" value={`$${nw.toLocaleString()}`} />
            <StatBox label="Children" value={`${state.children.length}`} />
            <StatBox label="Education" value={state.education.level.replace("_", " ")} />
            <StatBox label="Karma" value={`${state.karma}%`} />
            <StatBox label="Fame" value={`${state.fame}%`} />
          </div>
          {state.job && <p className="text-sm text-[#888]">Last job: {state.job.title} (${state.job.salary.toLocaleString()}/yr)</p>}
          {state.achievements.length > 0 && (
            <div className="flex flex-wrap gap-2 justify-center">
              {state.achievements.map(a => <span key={a} className="px-3 py-1 rounded-full bg-[#ff2d78]/15 border border-[#ff2d78]/40 text-xs text-[#ff2d78]">{a}</span>)}
            </div>
          )}
          <button onClick={() => { setScreen("name"); setState(null); setNameInput(""); setEvents([]); }} className="w-full py-4 rounded-xl bg-[#ff2d78] text-white font-bold hover:bg-[#e0256a] active:scale-[0.98] transition-all">
            New Life
          </button>
        </div>
      </div>
    );
  }

  // --- MAIN GAME ---
  const nw = getNetWorth(state);
  const inPrison = !!state.prison;

  return (
    <div className="min-h-screen flex flex-col bg-[#0a0a0a]">
      {/* Toast */}
      {toast && <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] bg-[#1a1a1a] border border-[#ff2d78]/50 text-white px-4 py-2.5 rounded-xl text-sm shadow-[0_0_20px_rgba(255,45,120,0.2)] max-w-[85%] text-center animate-[fadeInUp_0.3s]">{toast}</div>}

      {/* Life Event Modal */}
      {lifeEvent && !eventResult && (
        <div className="fixed inset-0 z-[90] bg-black/80 flex items-center justify-center px-4">
          <div className="bg-[#1a1a1a] rounded-2xl p-5 max-w-sm w-full border border-[#ff2d78]/30 space-y-4 animate-[fadeInUp_0.3s]">
            <p className="text-white text-base leading-relaxed">{lifeEvent.text}</p>
            <div className="space-y-2">
              {lifeEvent.choices.map((c, i) => (
                <button key={i} onClick={() => handleEventChoice(i)} className="w-full py-3 px-4 rounded-xl border border-[#333] bg-[#0a0a0a] text-white text-sm text-left hover:border-[#ff2d78] transition-all active:scale-[0.98]">
                  {c.text}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
      {eventResult && (
        <div className="fixed inset-0 z-[90] bg-black/80 flex items-center justify-center px-4">
          <div className="bg-[#1a1a1a] rounded-2xl p-5 max-w-sm w-full border border-[#ff2d78]/30 text-center animate-[fadeInUp_0.3s]">
            <p className="text-white text-base">{eventResult}</p>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="bg-[#0a0a0a] border-b border-[#222] px-4 py-2">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-sm font-bold text-white">{state.name} {inPrison && <span className="text-[#ff4444]">⛓️ PRISON</span>}</h1>
            <p className="text-xs text-[#888]">{state.job?.title || (state.age < 6 ? "Baby" : state.age < 18 ? "Student" : inPrison ? `${state.prison?.yearsLeft}yr left` : "Unemployed")}</p>
          </div>
          <div className="text-right">
            <p className="text-sm font-bold text-[#ff2d78]">Age {state.age}</p>
            <p className="text-xs text-[#4ade80] font-medium">${state.money.toLocaleString()}</p>
          </div>
        </div>
      </header>

      {/* Stats */}
      <div className="px-4 py-2 border-b border-[#1a1a1a]">
        <div className="max-w-md mx-auto grid grid-cols-4 gap-2">
          <MiniStat label="Happy" value={state.stats.happiness} />
          <MiniStat label="Health" value={state.stats.health} />
          <MiniStat label="Smart" value={state.stats.intelligence} />
          <MiniStat label="Looks" value={state.stats.looks} />
        </div>
      </div>

      {/* Content */}
      <main className="flex-1 px-4 py-3 overflow-y-auto pb-24">
        <div className="max-w-md mx-auto">
          {/* MAIN TAB */}
          {tab === "main" && sub === null && (
            <div className="space-y-3">
              {/* Event Log */}
              {events.length > 0 && (
                <div className="bg-[#1a1a1a] rounded-xl p-3 border border-[#222] space-y-1.5">
                  <p className="text-xs text-[#888] font-bold">Age {state.age}</p>
                  {events.map((e, i) => <p key={i} className="text-sm text-white">{e}</p>)}
                </div>
              )}
              {/* Quick Info */}
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="bg-[#1a1a1a] rounded-lg p-2 border border-[#222]"><p className="text-[#ff2d78] font-bold text-xs">${nw >= 1000000 ? `${(nw/1000000).toFixed(1)}M` : nw.toLocaleString()}</p><p className="text-[#666]">Net Worth</p></div>
                <div className="bg-[#1a1a1a] rounded-lg p-2 border border-[#222]"><p className="text-[#ff2d78] font-bold text-xs capitalize">{state.education.level.replace("_", " ")}</p><p className="text-[#666]">Education</p></div>
                <div className="bg-[#1a1a1a] rounded-lg p-2 border border-[#222]"><p className="text-[#ff2d78] font-bold text-xs">{state.partner?.name?.split(" ")[0] || "Single"}</p><p className="text-[#666]">Love</p></div>
              </div>
              {/* Recent history */}
              <div className="bg-[#1a1a1a] rounded-xl p-3 border border-[#222]">
                <p className="text-xs text-[#888] font-bold mb-2">Life Story</p>
                <div className="space-y-1 max-h-40 overflow-y-auto">
                  {state.history.slice(-8).reverse().map((h, i) => (
                    <p key={i} className="text-xs text-[#aaa]"><span className="text-[#ff2d78]">Age {h.age}</span> — {h.text}</p>
                  ))}
                </div>
              </div>
              {/* AGE UP BUTTON */}
              <button onClick={handleAgeUp} className="w-full py-4 rounded-xl bg-[#ff2d78] text-white font-bold text-lg hover:bg-[#e0256a] active:scale-[0.97] transition-all shadow-[0_0_25px_rgba(255,45,120,0.25)]">
                + Age Up
              </button>
            </div>
          )}

          {/* ACTIVITIES TAB */}
          {tab === "activities" && sub === null && (
            <div className="space-y-2">
              <h2 className="text-lg font-bold text-white mb-3">Activities</h2>
              {/* Mind & Body */}
              <p className="text-xs text-[#888] font-bold mt-2">🧘 Mind & Body</p>
              <ActivityBtn icon="🏋️" label="Gym" desc="+Health, +Looks" onClick={() => { const r = doActivity(state, "gym"); setState(r.state); showToast(r.text); }} />
              <ActivityBtn icon="📚" label="Library" desc="+Intelligence" onClick={() => { const r = doActivity(state, "library"); setState(r.state); showToast(r.text); }} />
              <ActivityBtn icon="🧘" label="Meditate" desc="+Happiness, +Health" onClick={() => { const r = doActivity(state, "meditate"); setState(r.state); showToast(r.text); }} />
              <ActivityBtn icon="🥗" label="Diet" desc="+Health, +Looks" onClick={() => { const r = doActivity(state, "diet"); setState(r.state); showToast(r.text); }} />
              <ActivityBtn icon="🚶" label="Walk" desc="+Health, +Happiness" onClick={() => { const r = doActivity(state, "walk"); setState(r.state); showToast(r.text); }} />
              <ActivityBtn icon="🥋" label="Martial Arts" desc="+Health, +Looks, Belt progression" onClick={() => { const r = doActivity(state, "martialarts"); setState(r.state); showToast(r.text); }} />
              {state.martialArt && <p className="text-xs text-[#888] ml-10">{state.martialArt.style} — {state.martialArt.belt} Belt</p>}

              {/* Health */}
              <p className="text-xs text-[#888] font-bold mt-4">🏥 Health</p>
              <ActivityBtn icon="👨‍⚕️" label="Doctor" desc="+Health ($2,000)" onClick={() => { const r = doActivity(state, "doctor"); setState(r.state); showToast(r.text); }} />
              {state.age >= 18 && <ActivityBtn icon="💉" label="Plastic Surgery" desc="+Looks ($10,000)" onClick={() => { const r = doActivity(state, "plasticsurgery"); setState(r.state); showToast(r.text); }} />}

              {/* Fun */}
              <p className="text-xs text-[#888] font-bold mt-4">🎉 Fun</p>
              <ActivityBtn icon="✈️" label="Vacation" desc="+Happiness ($3,000)" onClick={() => { const r = doActivity(state, "vacation"); setState(r.state); showToast(r.text); }} />
              <ActivityBtn icon="🎰" label="Casino" desc="Gamble your money" onClick={() => setSub("casino")} />
              <ActivityBtn icon="🎟️" label="Lottery" desc="Try your luck ($10)" onClick={() => { const r = doActivity(state, "lottery"); setState(r.state); showToast(r.text); }} />

              {/* Crime */}
              {state.age >= 13 && !inPrison && <>
                <p className="text-xs text-[#888] font-bold mt-4">🔪 Crime</p>
                <ActivityBtn icon="🦹" label="Crime" desc="Risk prison for money" onClick={() => setSub("crime")} />
              </>}

              {/* Social Media */}
              {state.age >= 13 && <>
                <p className="text-xs text-[#888] font-bold mt-4">📱 Social Media</p>
                <ActivityBtn icon="📱" label="Social Media" desc="Build your following" onClick={() => setSub("social")} />
              </>}

              {/* Education */}
              {state.age >= 17 && <>
                <p className="text-xs text-[#888] font-bold mt-4">🎓 Education</p>
                <ActivityBtn icon="🎓" label="Education" desc="Enroll in school" onClick={() => setSub("education")} />
              </>}
            </div>
          )}

          {/* CASINO SUB */}
          {sub === "casino" && (
            <div className="space-y-3">
              <BackBtn onClick={() => setSub(null)} />
              <h2 className="text-lg font-bold text-white">🎰 Casino</h2>
              <p className="text-xs text-[#4ade80]">Balance: ${state.money.toLocaleString()}</p>
              {/* Bet Selector */}
              <div className="flex gap-2 items-center">
                <p className="text-xs text-[#888]">Bet:</p>
                {[50, 100, 500, 1000, 5000].map(b => (
                  <button key={b} onClick={() => setBetAmount(b)} className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${betAmount === b ? "bg-[#ff2d78] text-white" : "bg-[#222] text-[#888] hover:bg-[#333]"}`}>${b >= 1000 ? `${b/1000}k` : b}</button>
                ))}
              </div>
              <ActivityBtn icon="🃏" label="Blackjack" desc="Beat the dealer to 21" onClick={() => setSub("blackjack")} />
              <ActivityBtn icon="🎰" label="Slots" desc="Match 3 symbols" onClick={() => {
                const r = playSlots(state, betAmount);
                setState(r.state); showToast(r.text); setSlotSymbols(r.symbols);
              }} />
              {slotSymbols.length > 0 && <div className="text-center text-3xl py-2">{slotSymbols.join(" ")}</div>}
              <ActivityBtn icon="🏇" label="Horse Racing" desc="Pick a winner (5x payout)" onClick={() => setSub("horses")} />
              <ActivityBtn icon="🎯" label="Roulette" desc="Red, Black, or exact number" onClick={() => setSub("roulette")} />
            </div>
          )}

          {/* BLACKJACK */}
          {sub === "blackjack" && (
            <div className="space-y-3">
              <BackBtn onClick={() => { setSub("casino"); setBjState(null); }} />
              <h2 className="text-lg font-bold text-white">🃏 Blackjack</h2>
              {!bjState ? (
                <div className="space-y-3">
                  <p className="text-sm text-[#888]">Bet: ${betAmount.toLocaleString()}</p>
                  <button onClick={() => {
                    const r = startBlackjack(state, betAmount);
                    if ("bj" in r) { setState(r.state); setBjState(r.bj); if (r.bj.status === "blackjack") { const s = settleBlackjack(r.state, r.bj); setState(s.state); showToast(s.text); setBjState(null); } }
                    else showToast(r.text);
                  }} className="w-full py-3 rounded-xl bg-[#ff2d78] text-white font-bold">Deal Cards</button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="bg-[#0f3d0f] rounded-xl p-4 space-y-3">
                    <div><p className="text-xs text-[#888]">Dealer: {bjState.status === "playing" ? bjState.dealerCards[0] + " + ?" : bjState.dealerTotal}</p>
                      <p className="text-2xl">{bjState.dealerCards.map((c, i) => i > 0 && bjState.status === "playing" ? "🂠" : cardEmoji(c)).join(" ")}</p>
                    </div>
                    <div><p className="text-xs text-[#888]">You: {bjState.playerTotal}</p>
                      <p className="text-2xl">{bjState.playerCards.map(c => cardEmoji(c)).join(" ")}</p>
                    </div>
                  </div>
                  {bjState.status === "playing" ? (
                    <div className="flex gap-3">
                      <button onClick={() => { const nb = blackjackHit(bjState); setBjState(nb); if (nb.status === "lost") { const s = settleBlackjack(state, nb); setState(s.state); showToast(s.text); setTimeout(() => setBjState(null), 1500); } }} className="flex-1 py-3 rounded-xl bg-[#222] border border-[#444] text-white font-bold hover:bg-[#333]">Hit</button>
                      <button onClick={() => { const nb = blackjackStand(bjState); setBjState(nb); const s = settleBlackjack(state, nb); setState(s.state); showToast(s.text); setTimeout(() => setBjState(null), 1500); }} className="flex-1 py-3 rounded-xl bg-[#ff2d78] text-white font-bold">Stand</button>
                    </div>
                  ) : (
                    <p className="text-center text-white font-bold">{bjState.status === "won" ? "You WIN! 🎉" : bjState.status === "push" ? "Push! Tie game." : "Dealer wins. 😞"}</p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* HORSE RACING */}
          {sub === "horses" && (
            <div className="space-y-3">
              <BackBtn onClick={() => setSub("casino")} />
              <h2 className="text-lg font-bold text-white">🏇 Horse Racing</h2>
              <p className="text-sm text-[#888]">Pick a horse. Win = 5x your bet (${betAmount.toLocaleString()})</p>
              {["Thunder", "Lightning", "Shadow", "Spirit", "Blaze"].map((horse, i) => (
                <button key={i} onClick={() => { const r = playHorseRace(state, betAmount, i); setState(r.state); showToast(r.text); }} className="w-full py-3 px-4 rounded-xl border border-[#333] bg-[#1a1a1a] text-white text-left hover:border-[#ff2d78] transition-all">
                  🐎 {horse}
                </button>
              ))}
            </div>
          )}

          {/* ROULETTE */}
          {sub === "roulette" && (
            <div className="space-y-3">
              <BackBtn onClick={() => setSub("casino")} />
              <h2 className="text-lg font-bold text-white">🎯 Roulette</h2>
              <p className="text-sm text-[#888]">Bet: ${betAmount.toLocaleString()}</p>
              <div className="flex gap-3">
                <button onClick={() => { const r = playRoulette(state, betAmount, "red"); setState(r.state); showToast(r.text); }} className="flex-1 py-3 rounded-xl bg-red-700 text-white font-bold">Red (2x)</button>
                <button onClick={() => { const r = playRoulette(state, betAmount, "black"); setState(r.state); showToast(r.text); }} className="flex-1 py-3 rounded-xl bg-[#222] border border-[#444] text-white font-bold">Black (2x)</button>
              </div>
              <p className="text-xs text-[#888] text-center">— or pick an exact number (35x) —</p>
              <div className="grid grid-cols-6 gap-1.5">
                {Array.from({ length: 36 }, (_, i) => i + 1).map(n => (
                  <button key={n} onClick={() => { const r = playRoulette(state, betAmount, n); setState(r.state); showToast(r.text); }} className="py-2 rounded-lg bg-[#222] text-white text-xs font-bold hover:bg-[#ff2d78] transition-all">{n}</button>
                ))}
              </div>
            </div>
          )}

          {/* CRIME SUB */}
          {sub === "crime" && (
            <div className="space-y-3">
              <BackBtn onClick={() => setSub(null)} />
              <h2 className="text-lg font-bold text-white">🔪 Crime</h2>
              <p className="text-xs text-[#ff4444]">Warning: Getting caught means prison!</p>
              {state.criminalRecord.length > 0 && <p className="text-xs text-[#888]">Record: {state.criminalRecord.length} offense(s)</p>}
              <CrimeBtn label="Pickpocket" desc="Low risk, low reward ($20-$200)" risk="25%" onClick={() => { const r = commitCrime(state, "pickpocket"); setState(r.state); showToast(r.text); if (r.caught) setSub(null); }} />
              <CrimeBtn label="Shoplift" desc="Steal from stores ($50-$500)" risk="30%" onClick={() => { const r = commitCrime(state, "shoplift"); setState(r.state); showToast(r.text); if (r.caught) setSub(null); }} />
              {state.age >= 16 && <CrimeBtn label="Burglary" desc="Break into homes ($500-$5K)" risk="35%" onClick={() => { const r = commitCrime(state, "burglary"); setState(r.state); showToast(r.text); if (r.caught) setSub(null); }} />}
              {state.age >= 18 && <CrimeBtn label="Grand Theft Auto" desc="Steal cars ($5K-$30K)" risk="40%" onClick={() => { const r = commitCrime(state, "grandtheftauto"); setState(r.state); showToast(r.text); if (r.caught) setSub(null); }} />}
              {state.age >= 21 && <CrimeBtn label="Bank Robbery" desc="The big score ($20K-$200K)" risk="55%" onClick={() => { const r = commitCrime(state, "bankrobbery"); setState(r.state); showToast(r.text); if (r.caught) setSub(null); }} />}
              {state.age >= 18 && <CrimeBtn label="Wire Fraud" desc="Digital crime ($5K-$50K)" risk="30%" onClick={() => { const r = commitCrime(state, "fraud"); setState(r.state); showToast(r.text); if (r.caught) setSub(null); }} />}
            </div>
          )}

          {/* SOCIAL MEDIA SUB */}
          {sub === "social" && (
            <div className="space-y-3">
              <BackBtn onClick={() => setSub(null)} />
              <h2 className="text-lg font-bold text-white">📱 Social Media</h2>
              {state.fame > 0 && <p className="text-xs text-[#ff2d78]">Fame: {state.fame}% ⭐</p>}
              <p className="text-xs text-[#888] font-bold mt-2">Your Accounts</p>
              {state.socialMedia.length === 0 && <p className="text-xs text-[#666]">No accounts yet. Create one below!</p>}
              {state.socialMedia.map((sm, i) => (
                <div key={i} className="bg-[#1a1a1a] rounded-xl p-3 border border-[#222] flex justify-between items-center">
                  <div>
                    <p className="text-sm font-medium text-white">{sm.platform} {sm.verified && "✓"}</p>
                    <p className="text-xs text-[#888]">{sm.followers.toLocaleString()} followers • {sm.posts} posts</p>
                  </div>
                  <button onClick={() => { const r = postOnSocial(state, sm.platform); setState(r.state); showToast(r.text); }} className="text-xs text-[#ff2d78] border border-[#ff2d78]/40 px-3 py-1.5 rounded-lg hover:bg-[#ff2d78]/10 font-bold">Post</button>
                </div>
              ))}
              <p className="text-xs text-[#888] font-bold mt-3">Create Account</p>
              {["Instagram", "TikTok", "YouTube", "Twitter"].filter(p => !state.socialMedia.find(s => s.platform === p)).map(p => (
                <button key={p} onClick={() => { const r = createSocialMedia(state, p); setState(r.state); showToast(r.text); }} className="w-full py-3 px-4 rounded-xl border border-[#333] bg-[#1a1a1a] text-white text-left hover:border-[#ff2d78] transition-all text-sm">
                  + Join {p}
                </button>
              ))}
            </div>
          )}

          {/* EDUCATION SUB */}
          {sub === "education" && (
            <div className="space-y-3">
              <BackBtn onClick={() => setSub(null)} />
              <h2 className="text-lg font-bold text-white">🎓 Education</h2>
              <div className="bg-[#1a1a1a] rounded-xl p-4 border border-[#222]">
                <p className="font-medium capitalize text-white">{state.education.level.replace("_", " ")}</p>
                {state.education.degree && <p className="text-sm text-[#888]">{state.education.degree}</p>}
                {state.education.schoolName && <p className="text-xs text-[#666]">{state.education.schoolName}</p>}
                <p className="text-sm text-[#888]">GPA: {state.education.gpa.toFixed(1)}</p>
              </div>
              {state.education.level === "high_school" && (
                <button onClick={() => { const r = enrollCollege(state); setState(r.state); showToast(r.text); }} disabled={state.money < 25000} className="w-full py-3 rounded-xl border border-[#333] bg-[#1a1a1a] text-white text-left px-4 hover:border-[#ff2d78] disabled:opacity-40"><p className="font-medium">📚 Enroll in College</p><p className="text-xs text-[#888]">$25,000 • +Intelligence</p></button>
              )}
              {state.education.level === "college" && (
                <button onClick={() => { const r = enrollGradSchool(state, "masters"); setState(r.state); showToast(r.text); }} disabled={state.money < 50000} className="w-full py-3 rounded-xl border border-[#333] bg-[#1a1a1a] text-white text-left px-4 hover:border-[#ff2d78] disabled:opacity-40"><p className="font-medium">📖 Master&apos;s Degree</p><p className="text-xs text-[#888]">$50,000 • +Intelligence • Better jobs</p></button>
              )}
              {state.education.level === "masters" && (
                <button onClick={() => { const r = enrollGradSchool(state, "phd"); setState(r.state); showToast(r.text); }} disabled={state.money < 80000} className="w-full py-3 rounded-xl border border-[#333] bg-[#1a1a1a] text-white text-left px-4 hover:border-[#ff2d78] disabled:opacity-40"><p className="font-medium">🎓 PhD</p><p className="text-xs text-[#888]">$80,000 • +Intelligence • Top careers</p></button>
              )}
            </div>
          )}

          {/* OCCUPATION TAB */}
          {tab === "occupation" && sub === null && (
            <div className="space-y-3">
              <h2 className="text-lg font-bold text-white">💼 Occupation</h2>
              {inPrison ? (
                <div className="bg-[#1a1a1a] rounded-xl p-4 border border-[#ff4444]/30">
                  <p className="text-[#ff4444] font-bold">⛓️ In Prison</p>
                  <p className="text-sm text-[#888]">{state.prison?.yearsLeft} year(s) remaining of {state.prison?.totalSentence} year sentence</p>
                </div>
              ) : state.job ? (
                <div className="bg-[#1a1a1a] rounded-xl p-4 border border-[#ff2d78]/20 space-y-2">
                  <p className="font-bold text-white">{state.job.title}</p>
                  <p className="text-sm text-[#888]">{state.job.field} • ${state.job.salary.toLocaleString()}/yr • {state.job.yearsWorked}yr(s)</p>
                  <div className="flex gap-2 text-xs">
                    <span className="text-[#888]">Performance: <span className="text-[#ff2d78]">{state.job.performance}%</span></span>
                    <span className="text-[#888]">Boss: <span className="text-[#ff2d78]">{state.job.bossRelation}%</span></span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    <button onClick={() => { const r = workHarder(state); setState(r.state); showToast(r.text); }} className="py-2 rounded-lg bg-[#222] border border-[#333] text-white text-xs font-medium hover:border-[#ff2d78]">Work Harder</button>
                    <button onClick={() => { const r = askForRaise(state); setState(r.state); showToast(r.text); }} className="py-2 rounded-lg bg-[#222] border border-[#333] text-white text-xs font-medium hover:border-[#ff2d78]">Ask for Raise</button>
                    <button onClick={() => { const r = schmoozeBoard(state); setState(r.state); showToast(r.text); }} className="py-2 rounded-lg bg-[#222] border border-[#333] text-white text-xs font-medium hover:border-[#ff2d78]">Schmooze Boss</button>
                    <button onClick={() => { const r = quitJob(state); setState(r.state); showToast(r.text); }} className="py-2 rounded-lg bg-[#222] border border-[#ff4444]/30 text-[#ff4444] text-xs font-medium hover:bg-[#ff4444]/10">Quit</button>
                  </div>
                </div>
              ) : (
                <div className="bg-[#1a1a1a] rounded-xl p-4 border border-[#222]">
                  <p className="text-[#888] text-sm">{state.age < 16 ? "Too young to work." : "Currently unemployed."}</p>
                </div>
              )}
              {!inPrison && state.age >= 16 && (
                <button onClick={() => setSub("joblist")} className="w-full py-3 rounded-xl border border-[#ff2d78] text-[#ff2d78] font-bold hover:bg-[#ff2d78]/10 transition-all">
                  Browse Job Listings
                </button>
              )}
            </div>
          )}

          {/* JOB LISTINGS */}
          {sub === "joblist" && (
            <div className="space-y-3">
              <BackBtn onClick={() => setSub(null)} />
              <h2 className="text-lg font-bold text-white">📋 Job Listings</h2>
              {getAvailableJobs(state).map((j, i) => (
                <button key={i} onClick={() => { const r = applyForJob(state, j); setState(r.state); showToast(r.text); if (r.success) setSub(null); }} className="w-full bg-[#1a1a1a] rounded-xl p-3 border border-[#222] text-left hover:border-[#ff2d78]/40 transition-all">
                  <p className="font-medium text-white">{j.title}</p>
                  <p className="text-xs text-[#888]">{j.field} • ${j.salary.toLocaleString()}/yr</p>
                </button>
              ))}
            </div>
          )}

          {/* ASSETS TAB */}
          {tab === "assets" && sub === null && (
            <div className="space-y-3">
              <h2 className="text-lg font-bold text-white">🏦 Assets</h2>
              <div className="grid grid-cols-2 gap-2 text-center text-xs">
                <div className="bg-[#1a1a1a] rounded-lg p-2 border border-[#222]"><p className="text-[#4ade80] font-bold">${state.money.toLocaleString()}</p><p className="text-[#666]">Cash</p></div>
                <div className="bg-[#1a1a1a] rounded-lg p-2 border border-[#222]"><p className="text-[#ff2d78] font-bold">${nw.toLocaleString()}</p><p className="text-[#666]">Net Worth</p></div>
              </div>
              {/* Owned items */}
              {state.inventory.length > 0 && (
                <div>
                  <p className="text-xs text-[#888] font-bold mb-2">Owned ({state.inventory.length})</p>
                  {state.inventory.map((item, i) => (
                    <div key={i} className="bg-[#1a1a1a] rounded-lg p-3 border border-[#222] mb-1.5 flex justify-between items-center">
                      <div><p className="text-sm font-medium text-white">{item.name}</p><p className="text-xs text-[#888]">{item.condition}% condition • Worth ${item.value.toLocaleString()}</p></div>
                      <button onClick={() => { const r = sellAsset(state, i); setState(r.state); showToast(r.text); }} className="text-xs text-[#ff2d78] border border-[#ff2d78]/40 px-2.5 py-1 rounded-lg hover:bg-[#ff2d78]/10">Sell</button>
                    </div>
                  ))}
                </div>
              )}
              {/* Investments */}
              {state.investments.length > 0 && (
                <div>
                  <p className="text-xs text-[#888] font-bold mb-2">Investments</p>
                  {state.investments.map((inv, i) => {
                    const profit = (inv.currentPrice - inv.buyPrice) * inv.quantity;
                    return (
                      <div key={i} className="bg-[#1a1a1a] rounded-lg p-3 border border-[#222] mb-1.5 flex justify-between items-center">
                        <div><p className="text-sm font-medium text-white">{inv.name} <span className="text-[#888]">x{inv.quantity}</span></p><p className={`text-xs ${profit >= 0 ? "text-[#4ade80]" : "text-[#ff4444]"}`}>{profit >= 0 ? "+" : ""}${profit.toLocaleString()}</p></div>
                        <button onClick={() => { const r = sellInvestment(state, i); setState(r.state); showToast(r.text); }} className="text-xs text-[#ff2d78] border border-[#ff2d78]/40 px-2.5 py-1 rounded-lg hover:bg-[#ff2d78]/10">Sell</button>
                      </div>
                    );
                  })}
                </div>
              )}
              {/* Actions */}
              <div className="flex gap-2">
                <button onClick={() => setSub("shop")} className="flex-1 py-3 rounded-xl border border-[#ff2d78] text-[#ff2d78] font-bold text-sm hover:bg-[#ff2d78]/10">🛍️ Go Shopping</button>
                <button onClick={() => setSub("invest")} className="flex-1 py-3 rounded-xl border border-[#ff2d78] text-[#ff2d78] font-bold text-sm hover:bg-[#ff2d78]/10">📈 Invest</button>
              </div>
            </div>
          )}

          {/* SHOP SUB */}
          {sub === "shop" && (
            <div className="space-y-3">
              <BackBtn onClick={() => setSub(null)} />
              <h2 className="text-lg font-bold text-white">🛍️ Shopping</h2>
              <p className="text-xs text-[#4ade80]">Balance: ${state.money.toLocaleString()}</p>
              {SHOP.map((cat, ci) => (
                <div key={ci}>
                  <p className="text-sm text-[#888] font-bold mt-3 mb-1.5">{cat.name}</p>
                  {cat.items.map((item, ii) => (
                    <button key={ii} onClick={() => { const r = buyAsset(state, item); setState(r.state); showToast(r.text); }} disabled={state.money < item.price} className="w-full bg-[#1a1a1a] rounded-lg p-2.5 border border-[#222] text-left mb-1 hover:border-[#ff2d78]/40 transition-all disabled:opacity-30">
                      <div className="flex justify-between items-center">
                        <p className="text-sm text-white">{item.name}</p>
                        <p className={`text-xs font-bold ${state.money >= item.price ? "text-[#4ade80]" : "text-[#ff4444]"}`}>${item.price.toLocaleString()}</p>
                      </div>
                    </button>
                  ))}
                </div>
              ))}
            </div>
          )}

          {/* INVEST SUB */}
          {sub === "invest" && (
            <div className="space-y-3">
              <BackBtn onClick={() => setSub(null)} />
              <h2 className="text-lg font-bold text-white">📈 Investments</h2>
              <p className="text-xs text-[#4ade80]">Balance: ${state.money.toLocaleString()}</p>
              {["Stock", "Crypto", "Real Estate"].map(type => (
                <div key={type}>
                  <p className="text-sm text-[#888] font-bold mt-3 mb-1.5">{type}</p>
                  {INVESTMENT_OPTIONS.filter(o => o.type === type).map((opt, i) => (
                    <button key={i} onClick={() => { const r = buyInvestment(state, opt, 1); setState(r.state); showToast(r.text); }} disabled={state.money < opt.price} className="w-full bg-[#1a1a1a] rounded-lg p-2.5 border border-[#222] text-left mb-1 hover:border-[#ff2d78]/40 transition-all disabled:opacity-30">
                      <div className="flex justify-between items-center">
                        <p className="text-sm text-white">{opt.name}</p>
                        <p className={`text-xs font-bold ${state.money >= opt.price ? "text-[#4ade80]" : "text-[#ff4444]"}`}>${opt.price.toLocaleString()}</p>
                      </div>
                    </button>
                  ))}
                </div>
              ))}
            </div>
          )}

          {/* RELATIONSHIPS TAB */}
          {tab === "relationships" && sub === null && (
            <div className="space-y-3">
              <h2 className="text-lg font-bold text-white">❤️ Relationships</h2>
              {/* Partner Actions */}
              <div className="flex gap-2 flex-wrap">
                {!state.partner && state.age >= 16 && <button onClick={() => { const r = findPartner(state); setState(r.state); showToast(r.text); }} className="px-4 py-2 rounded-xl border border-[#ff2d78] text-[#ff2d78] text-xs font-bold hover:bg-[#ff2d78]/10">💕 Find Love</button>}
                {state.partner && state.partner.type === "partner" && <button onClick={() => { const r = marry(state); setState(r.state); showToast(r.text); }} className="px-4 py-2 rounded-xl border border-[#ff2d78] text-[#ff2d78] text-xs font-bold hover:bg-[#ff2d78]/10">💍 Propose</button>}
                {state.partner?.type === "spouse" && <button onClick={() => { const r = haveChild(state); setState(r.state); showToast(r.text); }} className="px-4 py-2 rounded-xl border border-[#ff2d78] text-[#ff2d78] text-xs font-bold hover:bg-[#ff2d78]/10">👶 Have Child</button>}
                {state.partner && <button onClick={() => { const r = breakUp(state); setState(r.state); showToast(r.text); }} className="px-4 py-2 rounded-xl border border-[#ff4444]/50 text-[#ff4444] text-xs font-bold hover:bg-[#ff4444]/10">💔 Break Up</button>}
              </div>
              {/* People */}
              {state.relationships.filter(r => r.alive).map((r, i) => (
                <div key={i} className="bg-[#1a1a1a] rounded-xl p-3 border border-[#222]">
                  <div className="flex justify-between items-center mb-2">
                    <div>
                      <p className="text-sm font-medium text-white">{r.name}</p>
                      <p className="text-xs text-[#888] capitalize">{r.type} • Age {r.age}</p>
                    </div>
                    <div className="text-right">
                      <div className="w-16 h-2 bg-[#222] rounded-full overflow-hidden"><div className="h-full rounded-full bg-[#ff2d78]" style={{ width: `${r.closeness}%` }} /></div>
                      <p className="text-[10px] text-[#888]">{r.closeness}%</p>
                    </div>
                  </div>
                  <div className="flex gap-1.5 flex-wrap">
                    <RelBtn label="💬" onClick={() => { const res = interactRelationship(state, i, "compliment"); setState(res.state); showToast(res.text); }} />
                    <RelBtn label="🎁" onClick={() => { const res = interactRelationship(state, i, "gift"); setState(res.state); showToast(res.text); }} />
                    <RelBtn label="👫" onClick={() => { const res = interactRelationship(state, i, "spend_time"); setState(res.state); showToast(res.text); }} />
                    <RelBtn label="😡" onClick={() => { const res = interactRelationship(state, i, "argue"); setState(res.state); showToast(res.text); }} />
                  </div>
                </div>
              ))}
              {/* Children */}
              {state.children.length > 0 && (
                <div>
                  <p className="text-xs text-[#888] font-bold mb-2">Children</p>
                  {state.children.map((c, i) => (
                    <div key={i} className="bg-[#1a1a1a] rounded-lg p-3 border border-[#222] mb-1.5">
                      <p className="text-sm text-white">{c.name} <span className="text-[#888]">• Age {c.age} • {c.gender}</span></p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Bottom Tab Navigation - BitLife style */}
      <nav className="fixed bottom-0 left-0 right-0 bg-[#111] border-t border-[#222] z-50">
        <div className="max-w-md mx-auto flex">
          <TabBtn icon="🏠" label="Home" active={tab === "main"} onClick={() => { setTab("main"); setSub(null); }} />
          <TabBtn icon="⚡" label="Activities" active={tab === "activities"} onClick={() => { setTab("activities"); setSub(null); }} />
          <TabBtn icon="💼" label="Job" active={tab === "occupation"} onClick={() => { setTab("occupation"); setSub(null); }} />
          <TabBtn icon="💰" label="Assets" active={tab === "assets"} onClick={() => { setTab("assets"); setSub(null); }} />
          <TabBtn icon="❤️" label="People" active={tab === "relationships"} onClick={() => { setTab("relationships"); setSub(null); }} />
        </div>
      </nav>
    </div>
  );
}

// --- UI COMPONENTS ---
function TabBtn({ icon, label, active, onClick }: { icon: string; label: string; active: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} className={`flex-1 py-2.5 flex flex-col items-center gap-0.5 transition-all ${active ? "text-[#ff2d78]" : "text-[#666] hover:text-[#aaa]"}`}>
      <span className="text-lg">{icon}</span>
      <span className="text-[10px] font-medium">{label}</span>
    </button>
  );
}

function MiniStat({ label, value }: { label: string; value: number }) {
  const color = value > 60 ? "#ff2d78" : value > 30 ? "#ffaa55" : "#ff4444";
  return (
    <div className="text-center">
      <div className="h-1.5 bg-[#222] rounded-full overflow-hidden mx-1"><div className="h-full rounded-full transition-all duration-500" style={{ width: `${value}%`, backgroundColor: color }} /></div>
      <p className="text-[10px] text-[#888] mt-0.5">{label} {value}</p>
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: string }) {
  return <div><p className="text-lg font-bold text-[#ff2d78]">{value}</p><p className="text-[10px] text-[#888]">{label}</p></div>;
}

function ActivityBtn({ icon, label, desc, onClick }: { icon: string; label: string; desc: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="w-full flex items-center gap-3 py-3 px-3 rounded-xl bg-[#1a1a1a] border border-[#222] hover:border-[#ff2d78]/40 transition-all active:scale-[0.98] text-left">
      <span className="text-xl w-8 text-center">{icon}</span>
      <div><p className="text-sm font-medium text-white">{label}</p><p className="text-xs text-[#888]">{desc}</p></div>
    </button>
  );
}

function CrimeBtn({ label, desc, risk, onClick }: { label: string; desc: string; risk: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="w-full flex items-center justify-between py-3 px-4 rounded-xl bg-[#1a1a1a] border border-[#222] hover:border-[#ff4444]/40 transition-all active:scale-[0.98] text-left">
      <div><p className="text-sm font-medium text-white">{label}</p><p className="text-xs text-[#888]">{desc}</p></div>
      <span className="text-xs text-[#ff4444] font-bold">{risk}</span>
    </button>
  );
}

function BackBtn({ onClick }: { onClick: () => void }) {
  return <button onClick={onClick} className="text-sm text-[#888] hover:text-white mb-2">← Back</button>;
}

function RelBtn({ label, onClick }: { label: string; onClick: () => void }) {
  return <button onClick={onClick} className="px-2.5 py-1.5 rounded-lg bg-[#222] hover:bg-[#333] text-sm transition-all">{label}</button>;
}

function cardEmoji(value: number): string {
  if (value === 1) return "A";
  if (value >= 10) return "10";
  return String(value);
}
