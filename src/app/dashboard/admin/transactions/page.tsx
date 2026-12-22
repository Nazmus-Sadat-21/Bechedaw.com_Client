import type { Metadata } from "next"

import { AdminTransactions } from "@/components/admin/AdminTransactions"
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"

export const metadata: Metadata = { title: "Transactions" }

export default function AdminTransactionsPage() {
  return (
    <>
      <DashboardPageHeader title="Transactions" description="Track payments and platform revenue." />
      <AdminTransactions />
    </>
  )
}
