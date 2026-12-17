import { Container } from "@/components/shared/Container"
import { SectionHeading } from "@/components/shared/SectionHeading"

export default function Page() {
  return (
    <main className="min-h-[70vh] bg-background py-16">
      <Container>
        <SectionHeading
          eyebrow="Welcome"
          title="Give good things a second life."
          description="A trusted marketplace for verified sellers, moderated listings and secure payments."
        />
      </Container>
    </main>
  )
}
