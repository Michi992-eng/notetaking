import Link from "next/link";
import { unitTheme } from "./components/theme";
import { unit6 } from "./data/unit6";
import { unit8 } from "./data/unit8";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-10 px-4 py-16">
      <header className="animate-rise space-y-3 text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-muted">Study · Questions · Games</p>
        <h1 className="bg-linear-to-r from-indigo-600 via-violet-600 to-pink-600 bg-clip-text pb-1 text-4xl font-extrabold tracking-tight text-transparent sm:text-6xl dark:from-indigo-400 dark:via-violet-400 dark:to-pink-400">
          Vocabulary practice
        </h1>
        <p className="text-muted">Choose a unit and start learning.</p>
      </header>
      <div className="grid gap-5 sm:grid-cols-2">
        {[unit6, unit8].map((unit) => {
          const { icon, style } = unitTheme(unit.number);
          const stats = [
            { label: "words", value: unit.topics.reduce((n, t) => n + t.words.length, 0) },
            { label: "phrasal verbs", value: unit.phrasalVerbs.length },
            { label: "idioms", value: unit.idioms.length },
          ];
          return (
            <Link
              key={unit.number}
              href={`/unit-${unit.number}`}
              style={style}
              className="group relative animate-rise overflow-hidden rounded-3xl bg-linear-to-br from-(--accent) to-(--accent-2) p-6 text-white shadow-xl transition hover:-translate-y-1 hover:shadow-2xl"
            >
              <span aria-hidden className="absolute -right-4 -top-4 text-9xl opacity-20 transition group-hover:rotate-12 group-hover:scale-110">
                {icon}
              </span>
              <p className="text-sm font-semibold uppercase tracking-widest opacity-80">Unit</p>
              <p className="text-7xl font-extrabold leading-none">{unit.number}</p>
              <h2 className="mt-4 min-h-14 text-xl font-bold">{unit.title}</h2>
              <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
                {stats.map((s) => (
                  <div key={s.label} className="flex flex-col-reverse justify-end rounded-xl bg-white/15 px-1 py-2">
                    <dt className="text-[0.7rem] leading-tight opacity-90">{s.label}</dt>
                    <dd className="text-xl font-bold">{s.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-5 font-semibold">
                Start learning <span aria-hidden className="inline-block transition group-hover:translate-x-1">→</span>
              </p>
            </Link>
          );
        })}
      </div>
    </main>
  );
}
