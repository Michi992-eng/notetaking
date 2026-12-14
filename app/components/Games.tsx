"use client";

import { useState } from "react";
import type { Term, Unit } from "../data/types";
import { card, primaryButton, ProgressBar, secondaryButton, shuffle, tile } from "./shared";

type Deck = { name: string; list: Term[] };

const games = [
  { name: "Match pairs", icon: "🧩", about: "Link words to meanings" },
  { name: "Word scramble", icon: "🔤", about: "Rebuild the word" },
  { name: "Flashcards", icon: "🃏", about: "Flip and remember" },
] as const;

export default function Games({ unit }: { unit: Unit }) {
  const [game, setGame] = useState<(typeof games)[number]["name"]>("Match pairs");
  const [deckIndex, setDeckIndex] = useState(0);

  const topicDecks: Deck[] = unit.topics.map((t) => ({ name: `${t.name} words`, list: t.words }));
  const phraseDecks: Deck[] = [
    { name: "Phrasal verbs", list: unit.phrasalVerbs },
    { name: "Idioms", list: unit.idioms },
  ];
  // Scramble works best with single words and short phrases.
  const decks = game === "Word scramble" ? topicDecks : [...topicDecks, ...phraseDecks];
  const deck = decks[deckIndex] ?? decks[0];
  const key = `${game}-${deck.name}`;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {games.map((g) => (
          <button
            key={g.name}
            aria-pressed={g.name === game}
            className={`${tile} text-center! ${g.name === game ? "border-(--accent)! ring-4 ring-(--accent)/20" : ""}`}
            onClick={() => setGame(g.name)}
          >
            <span aria-hidden className="block text-3xl">
              {g.icon}
            </span>
            <span className="mt-1 block text-sm font-bold">{g.name}</span>
            <span className="hidden text-xs text-muted sm:block">{g.about}</span>
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Word set">
        {decks.map((d, i) => (
          <button
            key={d.name}
            aria-pressed={d === deck}
            onClick={() => setDeckIndex(i)}
            className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition ${
              d === deck ? "border-(--accent) bg-(--accent)/12" : "border-line bg-surface text-muted"
            }`}
          >
            {d.name}
          </button>
        ))}
      </div>
      {game === "Match pairs" && <Match key={key} list={deck.list} />}
      {game === "Word scramble" && <Scramble key={key} list={deck.list} />}
      {game === "Flashcards" && <Flashcards key={key} list={deck.list} />}
    </div>
  );
}

function StartCard({ text, onStart }: { text: string; onStart: () => void }) {
  return (
    <div className={`${card} animate-rise space-y-4 py-10! text-center`}>
      <p className="text-lg font-medium">{text}</p>
      <button className={primaryButton} onClick={onStart}>
        Start
      </button>
    </div>
  );
}

function Match({ list }: { list: Term[] }) {
  const [board, setBoard] = useState<{ pairs: Term[]; meanings: Term[] } | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [wrong, setWrong] = useState<string | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);

  function start() {
    const pairs = shuffle(list).slice(0, 6);
    setBoard({ pairs, meanings: shuffle(pairs) });
    setSelected(null);
    setWrong(null);
    setDone([]);
    setMistakes(0);
  }

  if (!board) return <StartCard text="Pick a word, then pick its meaning. Six pairs per round." onStart={start} />;

  function guess(term: string) {
    if (!selected) return;
    if (term === selected) {
      setDone((d) => [...d, term]);
      setSelected(null);
      setWrong(null);
    } else {
      setWrong(term);
      setMistakes((m) => m + 1);
    }
  }

  const option =
    "w-full rounded-2xl border-2 bg-surface px-4 py-3 text-left shadow-sm transition enabled:hover:border-(--accent) disabled:border-green-600 disabled:bg-green-500/15 disabled:opacity-60";

  return (
    <div className="space-y-4">
      <ProgressBar value={done.length} max={board.pairs.length} label="Pairs matched" />
      <div className="grid grid-cols-[2fr_3fr] items-start gap-3">
        <div className="space-y-2">
          {board.pairs.map(({ term }) => (
            <button
              key={term}
              disabled={done.includes(term)}
              aria-pressed={selected === term}
              onClick={() => {
                setSelected(term);
                setWrong(null);
              }}
              className={`${option} font-bold ${selected === term ? "border-(--accent) bg-(--accent)/12!" : "border-line"}`}
            >
              {term}
            </button>
          ))}
        </div>
        <div className="space-y-2">
          {board.meanings.map(({ term, meaning }) => (
            <button
              key={term}
              disabled={done.includes(term)}
              onClick={() => guess(term)}
              className={`${option} text-sm ${wrong === term ? "animate-shake border-red-600 bg-red-500/15!" : "border-line"}`}
            >
              {meaning}
            </button>
          ))}
        </div>
      </div>
      <p role="status" className="font-bold">
        {done.length === board.pairs.length ? "🎉 Round complete! " : ""}
        Mistakes: {mistakes}
      </p>
      <button className={secondaryButton} onClick={start}>
        New round
      </button>
    </div>
  );
}

function scrambleWord(word: string) {
  const letters = [...word.replace(/[^a-z]/gi, "")];
  let mixed = letters.join("");
  for (let tries = 0; tries < 10 && mixed === letters.join(""); tries++) {
    mixed = shuffle(letters).join("");
  }
  return mixed;
}

const lettersOnly = (s: string) => s.toLowerCase().replace(/[^a-z]/g, "");

function Scramble({ list }: { list: Term[] }) {
  const [round, setRound] = useState<(Term & { mixed: string }) | null>(null);
  const [queue, setQueue] = useState<Term[]>([]);
  const [input, setInput] = useState("");
  const [result, setResult] = useState<"right" | "wrong" | "shown" | null>(null);
  const [score, setScore] = useState(0);
  const [played, setPlayed] = useState(0);

  function nextWord() {
    const [next, ...rest] = queue.length > 0 ? queue : shuffle(list);
    setQueue(rest);
    setRound({ ...next, mixed: scrambleWord(next.term) });
    setInput("");
    setResult(null);
    setPlayed((p) => p + 1);
  }

  if (!round) return <StartCard text="Unscramble the letters. The meaning is your clue." onStart={nextWord} />;

  const finished = result === "right" || result === "shown";

  return (
    <form
      className={`${card} space-y-5 text-center`}
      onSubmit={(e) => {
        e.preventDefault();
        if (finished) return nextWord();
        const correct = lettersOnly(input) === lettersOnly(round.term);
        setResult(correct ? "right" : "wrong");
        if (correct) setScore((s) => s + 1);
      }}
    >
      <p className="text-sm font-semibold text-muted">
        Score: {score} / {played}
      </p>
      <p aria-label={`Scrambled letters: ${round.mixed}`} className="flex flex-wrap justify-center gap-1.5">
        {[...round.mixed].map((letter, i) => (
          <span
            aria-hidden
            key={`${played}-${i}`}
            className="grid h-12 w-10 animate-rise place-items-center rounded-xl bg-linear-to-br from-(--accent) to-(--accent-2) text-2xl font-extrabold uppercase text-white shadow-md"
          >
            {letter}
          </span>
        ))}
      </p>
      <p className="text-muted">{round.meaning}</p>
      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        readOnly={finished}
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        aria-label="Your answer"
        placeholder="Type the word"
        className="w-full rounded-2xl border-2 border-line bg-background px-4 py-3 text-center text-lg outline-none focus:border-(--accent)"
      />
      <p role="status" className="min-h-6 font-semibold">
        {result === "right" && "Correct!"}
        {result === "wrong" && "Not quite, try again."}
        {result === "shown" && `The word was “${round.term}”.`}
      </p>
      <div className="flex justify-center gap-3">
        <button type="submit" className={primaryButton}>
          {finished ? "Next word" : "Check"}
        </button>
        {!finished && (
          <button type="button" className={secondaryButton} onClick={() => setResult("shown")}>
            Show answer
          </button>
        )}
      </div>
    </form>
  );
}

function Flashcards({ list }: { list: Term[] }) {
  const [pile, setPile] = useState<Term[] | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState(0);

  function start() {
    setPile(shuffle(list));
    setKnown(0);
    setFlipped(false);
  }

  if (!pile) return <StartCard text="Flip each card. Cards you don't know come back later." onStart={start} />;

  if (pile.length === 0) {
    return (
      <div className={`${card} animate-rise space-y-4 py-10! text-center`}>
        <p aria-hidden className="text-6xl">🏆</p>
        <p className="text-xl font-bold">You learned all {known} cards.</p>
        <button className={primaryButton} onClick={start}>
          Start again
        </button>
      </div>
    );
  }

  const [current, ...rest] = pile;

  function advance(knewIt: boolean) {
    setPile(knewIt ? rest : [...rest, current]);
    if (knewIt) setKnown((k) => k + 1);
    setFlipped(false);
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <p className="text-sm font-semibold text-muted">
          {pile.length} left · {known} known
        </p>
        <ProgressBar value={known} max={list.length} label="Cards known" />
      </div>
      {/* Keyed by card so the next one starts face up instead of flipping back past its answer. */}
      <button key={current.term} onClick={() => setFlipped(!flipped)} className="block w-full animate-rise perspective-distant">
        <span className={`grid min-h-64 transition-transform duration-500 transform-3d ${flipped ? "rotate-y-180" : ""}`}>
          <span
            aria-hidden={flipped}
            className="col-start-1 row-start-1 flex flex-col items-center justify-center gap-3 rounded-3xl bg-linear-to-br from-(--accent) to-(--accent-2) p-6 text-white shadow-xl backface-hidden"
          >
            <span className="text-3xl font-extrabold">{current.term}</span>
            <span className="text-xs opacity-75">Click to flip</span>
          </span>
          <span
            aria-hidden={!flipped}
            className="col-start-1 row-start-1 flex items-center justify-center rounded-3xl border-2 border-(--accent) bg-surface p-6 text-lg font-medium shadow-xl backface-hidden rotate-y-180"
          >
            {current.meaning}
          </span>
        </span>
      </button>
      <div className="flex justify-center gap-3">
        <button className={secondaryButton} onClick={() => advance(false)}>
          ↻ Again
        </button>
        <button className={primaryButton} onClick={() => advance(true)}>
          ✓ I knew it
        </button>
      </div>
    </div>
  );
}
