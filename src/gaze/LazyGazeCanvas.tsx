"use client"

import dynamic from "next/dynamic"
import type { GazeCanvasProps } from "./GazeCanvas"

export const LazyGazeCanvas = dynamic<GazeCanvasProps>(
  () => import("./GazeCanvas").then((mod) => mod.GazeCanvas),
  { ssr: false },
)
