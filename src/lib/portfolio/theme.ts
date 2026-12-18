import type { CSSProperties } from 'react'

export const DEFAULT_ACCENT = '#2563eb'
export const ACCENT_PATTERN = /^#[0-9a-fA-F]{6}$/

const mix = (rgb: number[], target: number, amount: number) => rgb.map(c => Math.round(c + (target - c) * amount))

/** Colour variables for one portfolio's accent colour (the chosen colour becomes the "600" shade). */
export function accentStyle(hex?: string | null): CSSProperties | undefined {
  if (!hex || !ACCENT_PATTERN.test(hex) || hex.toLowerCase() === DEFAULT_ACCENT) return undefined
  const base = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))
  const scale: Record<number, number[]> = {
    50: mix(base, 255, 0.94), 100: mix(base, 255, 0.88), 200: mix(base, 255, 0.76), 300: mix(base, 255, 0.58),
    400: mix(base, 255, 0.32), 500: mix(base, 255, 0.12), 600: base,
    700: mix(base, 0, 0.16), 800: mix(base, 0, 0.32), 900: mix(base, 0, 0.5), 950: mix(base, 0, 0.68),
  }
  return Object.fromEntries(Object.entries(scale).map(([shade, rgb]) => [`--blue-${shade}`, rgb.join(' ')])) as CSSProperties
}

export const GA_PATTERN = /^G-[A-Z0-9]{4,15}$/
