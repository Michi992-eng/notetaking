"use client";

import Link from "next/link";
import { useState } from "react";
import type { Unit } from "../data/types";
import Games from "./Games";
import Quiz from "./Quiz";
import Study from "./Study";
import { unitTheme } from "./theme";

const tabs = [
  { name: "Study", icon: "📖" },
  { name: "Questions", icon: "❓" },
  { name: "Games", icon: "🎮" },
] as const;

export default function UnitPage({ unit }: { unit: Unit }) {
  const [tab, setTab] = useState<(typeof tabs)[number]["name"]>("Study");
  const { icon, style } = unitTheme(unit.number);

  return (
    <main style={style} className="mx-auto w-full max-w-3xl space-y-4 px-4 py-4">
      <header className="flex items-center gap-3 rounded-2xl bg-linear-to-br from-(--accent) to-(--accent-2) px-4 py-3 text-white shadow-md">
        <Link href="/" className="shrink-0 rounded-full bg-white/15 px-3 py-1 text-sm font-medium hover:bg-white/25">
          ← <span className="sr-only sm:not-sr-only">All units</span>
        </Link>
        <h1 className="flex-1 text-lg font-bold leading-tight sm:text-xl">
          Unit {unit.number}: {unit.title}
        </h1>
        <span aria-hidden className="text-2xl">
          {icon}
        </span>
      </header>
      <nav className="sticky top-2 z-10 grid grid-cols-3 gap-1 rounded-full border border-line bg-surface/90 p-1 shadow-lg backdrop-blur">
        {tabs.map((t) => (
          <button
            key={t.name}
            aria-pressed={t.name === tab}
            onClick={() => setTab(t.name)}
            className={`rounded-full py-2.5 text-sm font-semibold transition ${
              t.name === tab ? "bg-linear-to-r from-(--accent) to-(--accent-2) text-white shadow" : "text-muted hover:bg-line"
            }`}
          >
            <span aria-hidden className="mr-1.5">
              {t.icon}
            </span>
            {t.name}
          </button>
        ))}
      </nav>
      {/* All three stay mounted so switching tabs keeps your progress. */}
      <div hidden={tab !== "Study"}>
        <Study unit={unit} />
      </div>
      <div hidden={tab !== "Questions"}>
        <Quiz unit={unit} />
      </div>
      <div hidden={tab !== "Games"}>
        <Games unit={unit} />
      </div>
    </main>
  );
}
