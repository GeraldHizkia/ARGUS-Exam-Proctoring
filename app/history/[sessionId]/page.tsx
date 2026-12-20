import { ReportView } from "@/src/features/history"

export default async function SessionReportPage({
  params,
}: {
  params: Promise<{ sessionId: string }>
}) {
  const { sessionId } = await params
  return <ReportView sessionId={sessionId} />
}
