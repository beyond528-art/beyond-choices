"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function HomePage() {
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    const data = localStorage.getItem("bc_streak");
    if (data) {
      const { count, lastPlayed } = JSON.parse(data);
      const today = new Date().toDateString();
      const yesterday = new Date(Date.now() - 86400000).toDateString();
      if (lastPlayed === today || lastPlayed === yesterday) {
        setStreak(count);
      }
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-pink/5 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 left-1/3 w-[300px] h-[300px] bg-pink-soft/5 rounded-full blur-[80px]" />
      </div>

      <div className="relative z-10 text-center space-y-8 max-w-md">
        {/* Logo / Title */}
        <div className="space-y-3">
          <h1 className="text-5xl font-bold">
            <span className="text-pink">Beyond</span>{" "}
            <span className="text-white">Choices</span>
          </h1>
          <p className="text-muted text-lg">
            Every choice shapes your story.
            <br />
            <span className="text-pink-soft">See what humanity decides.</span>
          </p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 gap-3 text-left">
          <div className="bg-card rounded-xl p-4 border border-[#2a2a2a]">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🎭</span>
              <div>
                <p className="text-sm font-medium">Live a Full Life</p>
                <p className="text-xs text-muted">From childhood to old age — your choices matter</p>
              </div>
            </div>
          </div>
          <div className="bg-card rounded-xl p-4 border border-[#2a2a2a]">
            <div className="flex items-center gap-3">
              <span className="text-2xl">📊</span>
              <div>
                <p className="text-sm font-medium">See What Others Chose</p>
                <p className="text-xs text-muted">After every decision, discover if you{"'"}re in the majority</p>
              </div>
            </div>
          </div>
          <div className="bg-card rounded-xl p-4 border border-[#2a2a2a]">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🏆</span>
              <div>
                <p className="text-sm font-medium">Unlock Achievements</p>
                <p className="text-xs text-muted">Live to 100, become a millionaire, or die young</p>
              </div>
            </div>
          </div>
        </div>

        {/* CTA */}
        <Link
          href="/play"
          className="block w-full py-4 px-8 rounded-xl bg-pink text-white font-bold text-lg
            transition-all duration-200 hover:bg-pink/80 hover:shadow-[0_0_30px_rgba(255,45,120,0.4)]
            active:scale-[0.98] animate-pulse-pink"
        >
          Start a New Life
        </Link>

        {/* Streak */}
        {streak > 0 && (
          <p className="text-sm text-muted">
            🔥 {streak} day streak — keep it going!
          </p>
        )}

        {/* Footer */}
        <p className="text-xs text-muted/50">
          Each life takes 5-15 minutes. No account needed.
        </p>
      </div>
    </div>
  );
}
