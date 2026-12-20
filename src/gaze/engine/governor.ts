export type GazeTier = "full" | "reduced" | "off"

export interface GovernorOptions {
  baseFps: number
  minFps?: number
  windowSize?: number
  degradeThresholdMs?: number
  disableThresholdMs?: number
}

export class AdaptiveFrameGovernor {
  private readonly baseFps: number
  private readonly minFps: number
  private readonly windowSize: number
  private readonly degradeThresholdMs: number
  private readonly disableThresholdMs: number

  private tier: GazeTier = "full"
  private samples: number[] = []
  private lastDrawAt = 0

  constructor(options: GovernorOptions) {
    this.baseFps = options.baseFps
    this.minFps = options.minFps ?? 12
    this.windowSize = options.windowSize ?? 12
    this.degradeThresholdMs = options.degradeThresholdMs ?? 12
    this.disableThresholdMs = options.disableThresholdMs ?? 20
  }

  get targetFps(): number {
    if (this.tier === "off") return 0
    if (this.tier === "reduced") return Math.min(this.baseFps, this.minFps)
    return this.baseFps
  }

  get currentTier(): GazeTier {
    return this.tier
  }

  shouldRender(nowMs: number): boolean {
    if (this.tier === "off") return false
    const interval = 1000 / this.targetFps
    if (nowMs - this.lastDrawAt < interval) return false
    this.lastDrawAt = nowMs
    return true
  }

  recordFrameCost(drawDurationMs: number): GazeTier {
    this.samples.push(drawDurationMs)
    if (this.samples.length > this.windowSize) {
      this.samples.shift()
    }
    if (this.samples.length < this.windowSize) {
      return this.tier
    }

    const avg = this.samples.reduce((a, b) => a + b, 0) / this.samples.length

    if (this.tier === "full" && avg > this.degradeThresholdMs) {
      this.tier = "reduced"
      this.samples = []
    } else if (this.tier === "reduced" && avg > this.disableThresholdMs) {
      this.tier = "off"
      this.samples = []
    }

    return this.tier
  }

  reset() {
    this.tier = "full"
    this.samples = []
    this.lastDrawAt = 0
  }
}
