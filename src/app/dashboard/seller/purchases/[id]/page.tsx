import { OrderDetailView } from "@/components/orders/OrderDetailView"

export default async function SellerPurchaseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <OrderDetailView id={id} backHref="/dashboard/seller/purchases" />
}
