import { notFound } from "next/navigation"
import { DesignKitClient } from "./DesignKitClient"

export default function DesignKitPage() {
  if (process.env.NODE_ENV === "production") {
    notFound()
  }
  return <DesignKitClient />
}
