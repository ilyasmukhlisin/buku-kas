import { useLearn } from "@/context/LearnContext"
import { ReportsPage } from "@/pages/Reports"

export function LearnReportsPage() {
  const { cafeName } = useLearn()
  const warkopTitle = cafeName?.trim() || "Warkop"

  return (
    <ReportsPage
      scope="learn"
      title={`Laporan ${warkopTitle}`}
      description="Neraca, Laba Rugi, Neraca Saldo, dan Buku Besar khusus transaksi simulasi belajar."
    />
  )
}
