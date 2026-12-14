"use client";

import { useState } from "react";
import type { Question, Term, Unit } from "../data/types";
import { card, primaryButton, ProgressBar, secondaryButton, shuffle, tile } from "./shared";

type Item = { prompt: string; hint: string; answer: string; options: string[] };

const LENGTH = 10;

function fromTerms(list: Term[], hint: string): Item[] {
  return shuffle(list)
    .slice(0, LENGTH)
    .map(({ term, meaning }) => ({
      prompt: meaning,
      hint,
      answer: term,
      options: shuffle([
        term,
        ...shuffle(list.filter((t) => t.term !== term))
          .slice(0, 3)
          .map((t) => t.term),
      ]),
    }));
}

function fromQuestions(list: Question[]): Item[] {
  return shuffle(list)
    .slice(0, LENGTH)
    .map((q) => ({
      prompt: q.prompt,
      hint: "Complete the sentence",
      answer: q.answer,
      options: shuffle([q.answer, ...q.wrong]),
    }));
}

export default function Quiz({ unit }: { unit: Unit }) {
  const [items, setItems] = useState<Item[] | null>(null);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [missed, setMissed] = useState<Item[]>([]);

  const categories: { name: string; icon: string; build: () => Item[] }[] = [
    { name: "Gap-fill questions", icon: "✏️", build: () => fromQuestions(unit.questions) },
    ...unit.topics.map((topic) => ({
      name: `${topic.name} words`,
      icon: "🗂️",
      build: () => fromTerms(topic.words, "Which word means this?"),
    })),
    { name: "Phrasal verbs", icon: "⚡", build: () => fromTerms(unit.phrasalVerbs, "Which phrasal verb means this?") },
    { name: "Idioms", icon: "💬", build: () => fromTerms(unit.idioms, "Which idiom means this?") },
  ];

  function start(next: Item[]) {
    setItems(next);
    setIndex(0);
    setPicked(null);
    setMissed([]);
  }

  if (!items) {
    return (
      <div className="grid animate-rise gap-3 sm:grid-cols-2">
        {categories.map((c) => (
          <button key={c.name} onClick={() => start(c.build())} className={`${tile} flex items-center gap-4`}>
            <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-2xl bg-(--accent)/12 text-2xl">
              {c.icon}
            </span>
            <span>
              <span className="block font-bold">{c.name}</span>
              <span className="text-sm text-muted">Multiple choice</span>
            </span>
          </button>
        ))}
      </div>
    );
  }

  if (index >= items.length) {
    const score = items.length - missed.length;
    const ratio = score / items.length;
    return (
      <div className={`${card} animate-rise space-y-5 text-center`}>
        <p aria-hidden className="text-6xl">
          {ratio === 1 ? "🏆" : ratio >= 0.7 ? "🎉" : "💪"}
        </p>
        <p className="text-3xl font-extrabold">
          You scored {score} / {items.length}
        </p>
        <ProgressBar value={score} max={items.length} label="Score" />
        {missed.length > 0 && (
          <ul className="space-y-2 text-left">
            {missed.map((m) => (
              <li key={m.prompt} className="rounded-2xl bg-background p-3">
                <span className="font-bold">{m.answer}</span> <span className="text-muted">— {m.prompt}</span>
              </li>
            ))}
          </ul>
        )}
        <div className="flex flex-wrap justify-center gap-3">
          {missed.length > 0 && (
            <button
              className={primaryButton}
              onClick={() => start(shuffle(missed).map((m) => ({ ...m, options: shuffle(m.options) })))}
            >
              Retry mistakes
            </button>
          )}
          <button className={secondaryButton} onClick={() => setItems(null)}>
            Choose another quiz
          </button>
        </div>
      </div>
    );
  }

  const item = items[index];

  function answer(option: string) {
    setPicked(option);
    if (option !== item.answer) setMissed((m) => [...m, item]);
  }

  return (
    <div className={`${card} space-y-5`}>
      <div className="space-y-2">
        <div className="flex justify-between text-sm font-semibold text-muted">
          <span>{item.hint}</span>
          <span>
            {index + 1} / {items.length}
          </span>
        </div>
        <ProgressBar value={index + (picked ? 1 : 0)} max={items.length} label="Quiz progress" />
      </div>
      <p key={index} className="animate-rise text-xl font-bold sm:text-2xl">
        {item.prompt}
      </p>
      <div key={`options-${index}`} className="grid animate-rise gap-3 sm:grid-cols-2">
        {item.options.map((option, i) => {
          const right = picked !== null && option === item.answer;
          const wrong = picked === option && option !== item.answer;
          const state = right
            ? "border-green-600 bg-green-500/15"
            : wrong
              ? "animate-shake border-red-600 bg-red-500/15"
              : picked !== null
                ? "border-line opacity-50"
                : "border-line hover:-translate-y-0.5 hover:border-(--accent) hover:shadow-md";
          return (
            <button
              key={option}
              disabled={picked !== null}
              onClick={() => answer(option)}
              className={`flex items-center gap-3 rounded-2xl border-2 p-3 text-left font-medium transition ${state}`}
            >
              <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-xl bg-line text-sm font-bold">
                {right ? "✓" : wrong ? "✕" : "ABCD"[i]}
              </span>
              {option}
            </button>
          );
        })}
      </div>
      <div className="flex min-h-11 items-center justify-between gap-3">
        <button className="text-sm text-muted underline" onClick={() => setItems(null)}>
          Quit
        </button>
        {picked !== null && (
          <>
            <p role="status" className="font-bold">
              {picked === item.answer ? "Correct!" : `Answer: ${item.answer}`}
            </p>
            <button
              className={primaryButton}
              onClick={() => {
                setIndex(index + 1);
                setPicked(null);
              }}
            >
              Next
            </button>
          </>
        )}
      </div>
    </div>
  );
}
