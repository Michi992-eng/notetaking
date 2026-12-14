"use client";

import { useRef, useState } from "react";
import type { Term, Unit } from "../data/types";
import { card, primaryButton, ProgressBar, secondaryButton } from "./shared";

type Row = Term & { tag?: string };

type Section = {
  title: string;
  icon: string;
  rows: Row[];
  /** How many entries are shown at once. */
  size: number;
  /** The meaning is a comma-separated list, shown as separate chips. */
  pills?: boolean;
};

function buildSections(unit: Unit): Section[] {
  return [
    ...unit.topics.map((topic) => ({
      title: `${topic.name} words`,
      icon: "🗂️",
      size: 8,
      rows: topic.words.map((w) => ({ term: w.term, tag: w.pos, meaning: w.meaning })),
    })),
    { title: "Phrasal verbs", icon: "⚡", size: 8, rows: unit.phrasalVerbs },
    { title: "Idioms", icon: "💬", size: 8, rows: unit.idioms },
    {
      title: "Collocations",
      icon: "🔗",
      size: 4,
      pills: true,
      rows: unit.collocations.map((c) => ({ term: c.head, meaning: c.phrases })),
    },
    {
      title: "Word formation",
      icon: "🧱",
      size: 6,
      pills: true,
      rows: unit.wordFormation.map((w) => ({ term: w.root, meaning: w.forms })),
    },
  ];
}

export default function Study({ unit }: { unit: Unit }) {
  const [query, setQuery] = useState("");
  const [sectionIndex, setSectionIndex] = useState(0);
  const [page, setPage] = useState(0);
  const [hide, setHide] = useState(false);
  const [revealed, setRevealed] = useState<string[]>([]);
  const top = useRef<HTMLDivElement>(null);

  const sections = buildSections(unit);
  const section = sections[sectionIndex];
  const pages = Math.ceil(section.rows.length / section.size);
  const first = page * section.size;
  const rows = section.rows.slice(first, first + section.size);
  const next = sections[sectionIndex + 1];

  const q = query.trim().toLowerCase();
  const matches = q
    ? sections
        .map((s) => ({ ...s, rows: s.rows.filter((r) => `${r.term}\n${r.meaning}`.toLowerCase().includes(q)) }))
        .filter((s) => s.rows.length > 0)
    : [];

  function go(nextSection: number, nextPage: number) {
    setSectionIndex(nextSection);
    setPage(nextPage);
    setRevealed([]);
    // Start the new set from its first entry if the reader had scrolled past it.
    if (top.current && top.current.getBoundingClientRect().top < 0) top.current.scrollIntoView();
  }

  return (
    <div ref={top} className="scroll-mt-20 space-y-4">
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="🔍  Search this unit…"
        aria-label="Search this unit"
        className="w-full rounded-full border border-line bg-surface px-5 py-2.5 outline-none focus:border-(--accent) focus:ring-4 focus:ring-(--accent)/20"
      />

      {q ? (
        <>
          {matches.length === 0 && <p className={`${card} text-center text-muted`}>No matches for “{query}”.</p>}
          {matches.map((s) => (
            <section key={s.title} className="space-y-2">
              <h2 className="pt-2 text-sm font-semibold text-muted">
                {s.title} · {s.rows.length}
              </h2>
              <Entries section={s} rows={s.rows} />
            </section>
          ))}
        </>
      ) : (
        <>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Section">
            {sections.map((s, i) => (
              <button
                key={s.title}
                aria-pressed={i === sectionIndex}
                onClick={() => go(i, 0)}
                className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold transition ${
                  i === sectionIndex ? "border-(--accent) bg-(--accent) text-white" : "border-line bg-surface hover:border-(--accent)"
                }`}
              >
                <span aria-hidden className="mr-1.5">
                  {s.icon}
                </span>
                {s.title}
                <span className="ml-1.5 font-normal opacity-70">{s.rows.length}</span>
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <p role="status" className="text-sm font-semibold text-muted">
                Set {page + 1} of {pages} · {first + 1}–{first + rows.length} of {section.rows.length}
              </p>
              <button
                aria-pressed={hide}
                onClick={() => {
                  setHide(!hide);
                  setRevealed([]);
                }}
                className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold transition ${
                  hide ? "border-(--accent) bg-(--accent)/15" : "border-line bg-surface hover:border-(--accent)"
                }`}
              >
                {hide ? "Show meanings" : "Test myself"}
              </button>
            </div>
            <ProgressBar value={page + 1} max={pages} label="Position in this section" />
          </div>

          <Entries
            key={`${sectionIndex}-${page}`}
            section={section}
            rows={rows}
            hide={hide}
            revealed={revealed}
            onReveal={(term) => setRevealed((r) => [...r, term])}
          />

          <div className="flex items-center justify-between gap-3">
            <button
              className={`${secondaryButton} disabled:opacity-40`}
              disabled={page === 0}
              onClick={() => go(sectionIndex, page - 1)}
            >
              ← Back
            </button>
            {page + 1 < pages ? (
              <button className={primaryButton} onClick={() => go(sectionIndex, page + 1)}>
                Next set →
              </button>
            ) : next ? (
              <button className={primaryButton} onClick={() => go(sectionIndex + 1, 0)}>
                Next: {next.title} →
              </button>
            ) : (
              <button className={primaryButton} onClick={() => go(0, 0)}>
                Start over ↻
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function Entries({
  section,
  rows,
  hide = false,
  revealed = [],
  onReveal,
}: {
  section: Section;
  rows: Row[];
  hide?: boolean;
  revealed?: string[];
  onReveal?: (term: string) => void;
}) {
  return (
    <dl className={`grid animate-rise gap-3 ${section.pills && section.size <= 4 ? "" : "sm:grid-cols-2"}`}>
      {rows.map((row) => (
        <div key={row.term} className="rounded-2xl border border-line border-l-4 border-l-(--accent) bg-surface px-4 py-3">
          <dt className="flex flex-wrap items-baseline gap-x-2">
            <span className="text-lg font-bold">{row.term}</span>
            {row.tag && <span className="text-xs italic text-muted">{row.tag}</span>}
          </dt>
          <dd className="mt-1 leading-relaxed">
            {hide && !revealed.includes(row.term) ? (
              <button
                onClick={() => onReveal?.(row.term)}
                className="w-full rounded-xl border border-dashed border-line py-1.5 text-sm text-muted hover:border-(--accent)"
              >
                Show meaning<span className="sr-only"> of {row.term}</span>
              </button>
            ) : section.pills ? (
              <span className="flex flex-wrap gap-1.5">
                {row.meaning.split(", ").map((phrase) => (
                  <span key={phrase} className="rounded-lg bg-background px-2 py-0.5 text-[0.95rem]">
                    {phrase}
                  </span>
                ))}
              </span>
            ) : (
              row.meaning
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
