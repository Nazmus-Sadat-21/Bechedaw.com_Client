import { AdminUserDetail } from "@/components/admin/AdminUserDetail"

export default async function AdminUserDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <AdminUserDetail id={id} />
}
