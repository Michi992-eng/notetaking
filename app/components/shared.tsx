/** Fisher-Yates shuffle. Call from event handlers only, never during render. */
export function shuffle<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export const card = "rounded-3xl border border-line bg-surface p-5 shadow-lg shadow-black/5 sm:p-6";

export const tile =
  "rounded-2xl border border-line bg-surface p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-(--accent) hover:shadow-lg";

export const primaryButton =
  "rounded-full bg-linear-to-r from-(--accent) to-(--accent-2) px-6 py-2.5 font-semibold text-white shadow-md transition hover:brightness-110 active:scale-95";

export const secondaryButton =
  "rounded-full border border-line bg-surface px-6 py-2.5 font-semibold transition hover:border-(--accent) active:scale-95";

export function ProgressBar({ value, max, label }: { value: number; max: number; label: string }) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      className="h-2.5 overflow-hidden rounded-full bg-line"
    >
      <div
        className="h-full rounded-full bg-linear-to-r from-(--accent) to-(--accent-2) transition-all duration-500"
        style={{ width: `${max ? (value / max) * 100 : 0}%` }}
      />
    </div>
  );
}
