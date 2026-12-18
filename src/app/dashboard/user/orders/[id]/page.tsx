import { OrderDetailView } from "@/components/orders/OrderDetailView"

export default async function UserOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <OrderDetailView id={id} backHref="/dashboard/user/orders" />
}
