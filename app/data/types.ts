export type Term = { term: string; meaning: string };

export type TopicWord = Term & { pos: string };

export type Question = {
  prompt: string;
  answer: string;
  wrong: [string, string, string];
};

export type Unit = {
  number: number;
  title: string;
  topics: { name: string; words: TopicWord[] }[];
  phrasalVerbs: Term[];
  idioms: Term[];
  collocations: { head: string; phrases: string }[];
  wordFormation: { root: string; forms: string }[];
  questions: Question[];
};

/** Parses lines written as "term | part of speech | meaning". */
export function topicWords(block: string): TopicWord[] {
  return rows(block).map(([term, pos, meaning]) => ({ term, pos, meaning }));
}

/** Parses lines written as "term | meaning". */
export function terms(block: string): Term[] {
  return rows(block).map(([term, meaning]) => ({ term, meaning }));
}

export function collocationList(block: string) {
  return rows(block).map(([head, phrases]) => ({ head, phrases }));
}

export function formationList(block: string) {
  return rows(block).map(([root, forms]) => ({ root, forms }));
}

function rows(block: string): string[][] {
  return block
    .trim()
    .split("\n")
    .map((line) => line.split("|").map((part) => part.trim()));
}
