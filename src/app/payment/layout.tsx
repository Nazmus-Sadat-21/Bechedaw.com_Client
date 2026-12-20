import { PaymentHeader } from "@/components/payment/PaymentHeader"
import { Container } from "@/components/shared/Container"
import { requireBuyerSession } from "@/lib/session"

export default async function PaymentLayout({ children }: { children: React.ReactNode }) {
  await requireBuyerSession()

  return (
    <div className="min-h-screen bg-bone">
      <PaymentHeader />
      <Container className="py-10 md:py-16">{children}</Container>
    </div>
  )
}
