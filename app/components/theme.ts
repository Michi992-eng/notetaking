import type { CSSProperties } from "react";

const themes: Record<number, { icon: string; from: string; to: string }> = {
  6: { icon: "⏰", from: "#c2410c", to: "#be185d" },
  8: { icon: "🧭", from: "#0f766e", to: "#1d4ed8" },
};

export function unitTheme(number: number) {
  const { icon, from, to } = themes[number];
  return {
    icon,
    style: { "--accent": from, "--accent-2": to } as CSSProperties,
  };
}
