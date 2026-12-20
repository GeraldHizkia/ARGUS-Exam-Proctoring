import { mulberry32, pickSpectrumIndex } from "./palette"

export type MorphShape = "phone" | "gadget" | "headTurn" | "twoFaces"

export interface MeshPoint {
  // Normalized target coordinates in [-1, 1]
  tx: number
  ty: number
  // Scattered start coordinates for assembly
  sx: number
  sy: number
  // Triangle size & rotation
  size: number
  rot: number
  spin: number
  colorIdx: number
  phase: number
  amp: number
  role: "eye" | "feature" | "stray"
}

const cache = new Map<string, MeshPoint[]>()

function sampleSegment(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  t: number,
): [number, number] {
  return [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t]
}

function sampleRect(
  cx: number,
  cy: number,
  w: number,
  h: number,
  u: number,
  jitter: number,
  rng: () => number,
): [number, number] {
  const hw = w / 2
  const hh = h / 2
  const perim = u * 4
  let x = cx
  let y = cy
  if (perim < 1) {
    ;[x, y] = sampleSegment(cx - hw, cy - hh, cx + hw, cy - hh, perim)
  } else if (perim < 2) {
    ;[x, y] = sampleSegment(cx + hw, cy - hh, cx + hw, cy + hh, perim - 1)
  } else if (perim < 3) {
    ;[x, y] = sampleSegment(cx + hw, cy + hh, cx - hw, cy + hh, perim - 2)
  } else {
    ;[x, y] = sampleSegment(cx - hw, cy + hh, cx - hw, cy - hh, perim - 3)
  }
  return [x + (rng() - 0.5) * jitter, y + (rng() - 0.5) * jitter]
}

function sampleRing(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  angle: number,
  radialJitter: number,
  rng: () => number,
): [number, number] {
  const rScale = 1 + (rng() - 0.5) * radialJitter
  return [cx + Math.cos(angle) * rx * rScale, cy + Math.sin(angle) * ry * rScale]
}

export function generateFaceMesh(count: number, seed = 202604): MeshPoint[] {
  const key = `face:${count}:${seed}`
  const existing = cache.get(key)
  if (existing) return existing

  const rng = mulberry32(seed)
  const points: MeshPoint[] = []

  for (let i = 0; i < count; i++) {
    const r = rng()
    let tx = 0
    let ty = 0
    let role: MeshPoint["role"] = "feature"

    if (r < 0.22) {
      // Left eye cluster (dense)
      const a = rng() * Math.PI * 2
      const rad = Math.pow(rng(), 0.55) * 0.14
      tx = -0.24 + Math.cos(a) * rad * 1.15
      ty = -0.10 + Math.sin(a) * rad * 0.68
      role = "eye"
    } else if (r < 0.44) {
      // Right eye cluster (dense)
      const a = rng() * Math.PI * 2
      const rad = Math.pow(rng(), 0.55) * 0.14
      tx = 0.24 + Math.cos(a) * rad * 1.15
      ty = -0.10 + Math.sin(a) * rad * 0.68
      role = "eye"
    } else if (r < 0.56) {
      // Brow arches
      const side = rng() < 0.5 ? -1 : 1
      const t = (rng() - 0.5) * 0.30
      tx = side * 0.24 + t
      ty = -0.24 - Math.cos((t / 0.16) * (Math.PI * 0.5)) * 0.05 + (rng() - 0.5) * 0.03
    } else if (r < 0.74) {
      // Jawline & outer oval silhouette
      const a = rng() * Math.PI * 2
      const rx = 0.52
      const ry = 0.68
      ;[tx, ty] = sampleRing(0, 0.02, rx, ry, a, 0.09, rng)
    } else if (r < 0.84) {
      // Lips & nose bridge
      if (rng() < 0.45) {
        // Nose ridge
        tx = (rng() - 0.5) * 0.05
        ty = -0.05 + rng() * 0.24
      } else {
        // Lips arc
        const t = (rng() - 0.5) * 0.26
        tx = t
        ty = 0.33 + Math.sin((t / 0.14) * Math.PI) * 0.02 + (rng() - 0.5) * 0.035
      }
    } else if (r < 0.92) {
      // Sparse cheeks and forehead
      const a = rng() * Math.PI * 2
      const rad = rng() * 0.44
      tx = Math.cos(a) * rad * 0.9
      ty = Math.sin(a) * rad * 1.1
    } else {
      // Stray halo outside silhouette
      const a = rng() * Math.PI * 2
      const rad = 0.68 + rng() * 0.34
      tx = Math.cos(a) * rad
      ty = Math.sin(a) * rad
      role = "stray"
    }

    const sa = rng() * Math.PI * 2
    const sr = 0.9 + rng() * 0.9
    points.push({
      tx,
      ty,
      sx: Math.cos(sa) * sr,
      sy: Math.sin(sa) * sr,
      size: role === "eye" ? 3.2 + rng() * 2.4 : 3.5 + rng() * 3.8,
      rot: rng() * Math.PI * 2,
      spin: (rng() - 0.5) * 0.008,
      colorIdx: pickSpectrumIndex(rng()),
      phase: rng() * Math.PI * 2,
      amp: role === "stray" ? 0.018 : 0.007,
      role,
    })
  }

  cache.set(key, points)
  return points
}

export function generateMorphTargets(
  count: number,
  shape: MorphShape | "orbit",
  seed = 7711,
): Array<[number, number]> {
  const key = `morph:${shape}:${count}:${seed}`
  const rng = mulberry32(seed + shape.length * 97)
  const out: Array<[number, number]> = []

  for (let i = 0; i < count; i++) {
    const u = rng()
    if (shape === "phone") {
      if (u < 0.72) {
        out.push(sampleRect(0, 0, 0.58, 1.04, rng(), 0.03, rng))
      } else if (u < 0.88) {
        // Screen inset & camera notch
        out.push(sampleRect(0, 0, 0.48, 0.84, rng(), 0.02, rng))
      } else {
        out.push(sampleRing(0, -0.44, 0.08, 0.025, rng() * Math.PI * 2, 0.2, rng))
      }
    } else if (shape === "gadget") {
      if (u < 0.52) {
        // Watch face + straps
        if (rng() < 0.6) {
          out.push(sampleRect(-0.26, 0, 0.34, 0.42, rng(), 0.025, rng))
        } else {
          const strapY = rng() < 0.5 ? -0.34 : 0.34
          out.push(sampleRect(-0.26, strapY, 0.18, 0.22, rng(), 0.02, rng))
        }
      } else {
        // Wireless earbud stem + tip
        if (rng() < 0.65) {
          out.push(sampleRing(0.30, -0.14, 0.14, 0.12, rng() * Math.PI * 2, 0.18, rng))
        } else {
          const t = rng()
          const [sx, sy] = sampleSegment(0.24, -0.02, 0.20, 0.36, t)
          out.push([sx + (rng() - 0.5) * 0.04, sy + (rng() - 0.5) * 0.03])
        }
      }
    } else if (shape === "headTurn") {
      // Face turned ~30deg right
      if (u < 0.45) {
        out.push(sampleRing(0.08, 0.02, 0.48, 0.66, rng() * Math.PI * 2, 0.08, rng))
      } else if (u < 0.72) {
        // Shifted eyes
        const left = rng() < 0.5
        out.push(
          sampleRing(left ? -0.04 : 0.32, -0.10, 0.11, 0.07, rng() * Math.PI * 2, 0.35, rng),
        )
      } else {
        // Profile nose/jaw vector
        const t = rng()
        const [x, y] = sampleSegment(0.18, -0.16, 0.26, 0.20, t)
        out.push([x + (rng() - 0.5) * 0.05, y])
      }
    } else if (shape === "twoFaces") {
      const side = u < 0.5 ? -0.38 : 0.38
      const local = (u * 2) % 1
      if (local < 0.55) {
        out.push(sampleRing(side, 0.02, 0.30, 0.44, rng() * Math.PI * 2, 0.10, rng))
      } else if (local < 0.85) {
        const eyeOffset = rng() < 0.5 ? -0.11 : 0.11
        out.push(
          sampleRing(side + eyeOffset, -0.06, 0.06, 0.04, rng() * Math.PI * 2, 0.35, rng),
        )
      } else {
        out.push(sampleRing(side, 0.20, 0.10, 0.03, rng() * Math.PI, 0.3, rng))
      }
    } else {
      // Orbit inside a device frame
      out.push(sampleRing(0, 0, 0.44, 0.32, rng() * Math.PI * 2, 0.25, rng))
    }
  }

  return out
}
