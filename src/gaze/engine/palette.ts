export const PARTICLE_SPECTRUM = [
  { color: "#8052ff", weight: 0.34 }, // violet
  { color: "#4d7cff", weight: 0.22 }, // blue
  { color: "#2fd4a7", weight: 0.18 }, // teal
  { color: "#d946ef", weight: 0.14 }, // magenta
  { color: "#ffb829", weight: 0.12 }, // amber
] as const

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function pickSpectrumIndex(rand: number): number {
  let acc = 0
  for (let i = 0; i < PARTICLE_SPECTRUM.length; i++) {
    acc += PARTICLE_SPECTRUM[i].weight
    if (rand <= acc) return i
  }
  return 0
}
