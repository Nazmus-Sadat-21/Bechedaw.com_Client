"use client"

import { Reveal } from "@/components/motion/Reveal"
import { Stagger, StaggerItem } from "@/components/motion/Stagger"
import { Container } from "@/components/shared/Container"
import { SectionHeading } from "@/components/shared/SectionHeading"
import { Logo } from "@/components/shared/Logo"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { ConditionBadge } from "@/components/shared/ConditionBadge"
import { PriceTag } from "@/components/shared/PriceTag"
import { Rating } from "@/components/shared/Rating"
import { EmptyState } from "@/components/shared/EmptyState"
import { ErrorState } from "@/components/shared/ErrorState"
import { ConfirmDialog } from "@/components/shared/ConfirmDialog"
import { ListingCardSkeleton } from "@/components/listings/ListingCardSkeleton"
import { TableSkeleton } from "@/components/dashboard/TableSkeleton"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const buttonVariants = [
  "default",
  "secondary",
  "outline",
  "ghost",
  "destructive",
  "link",
] as const

const badgeVariants = [
  "default",
  "secondary",
  "success",
  "destructive",
  "outline",
  "ghost",
  "link",
] as const

const colors = [
  { name: "bone", className: "bg-bone", token: "70%" },
  { name: "bone-50", className: "bg-bone-50", token: "surface" },
  { name: "bone-200", className: "bg-bone-200", token: "border" },
  { name: "graphite", className: "bg-graphite", token: "20%" },
  { name: "graphite-800", className: "bg-graphite-800", token: "hover" },
  { name: "ignition", className: "bg-ignition", token: "10%" },
  { name: "ignition-100", className: "bg-ignition-100", token: "soft" },
  { name: "success", className: "bg-success", token: "status" },
  { name: "danger", className: "bg-danger", token: "status" },
]

const statuses = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
  "unpaid",
  "paid",
  "failed",
  "refunded",
  "approved",
  "active",
  "rejected",
  "sold",
]

export default function DesignPage() {
  return (
    <main className="min-h-screen bg-background py-12">
      <Container className="flex flex-col gap-16">
        <Reveal>
          <Logo />
          <SectionHeading
            className="mt-12"
            eyebrow="Visual QA"
            title="Bechedaw design system"
            description="Every token, component and state in one temporary preview."
            action={<StatusBadge status="approved" />}
          />
        </Reveal>

        <Card className="surface-card">
          <CardHeader>
            <CardTitle>Palette</CardTitle>
          </CardHeader>
          <CardContent>
            <Stagger className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
              {colors.map((color) => (
                <StaggerItem key={color.name} className="flex flex-col gap-2">
                  <div className={`h-20 rounded-lg border border-bone-300 ${color.className}`} />
                  <span className="font-mono text-xs uppercase tracking-widest">{color.name}</span>
                  <span className="font-mono text-xs text-graphite-muted">{color.token}</span>
                </StaggerItem>
              ))}
            </Stagger>
          </CardContent>
        </Card>

        <Card className="surface-card">
          <CardHeader>
            <CardTitle>Buttons</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-3">
            {buttonVariants.map((variant) => (
              <Button key={variant} variant={variant}>
                {variant}
              </Button>
            ))}
            <Button size="sm">Small</Button>
            <Button size="lg">Large</Button>
            <Button disabled>Disabled</Button>
          </CardContent>
        </Card>

        <Card className="surface-card">
          <CardHeader>
            <CardTitle>Badges &amp; status</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-wrap gap-2">
              {badgeVariants.map((variant) => (
                <Badge key={variant} variant={variant}>
                  {variant}
                </Badge>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              {statuses.map((status) => (
                <StatusBadge key={status} status={status} />
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              {(["new", "like-new", "used", "refurbished"] as const).map((condition) => (
                <ConditionBadge key={condition} condition={condition} />
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="surface-card">
          <CardHeader>
            <CardTitle>Prices &amp; ratings</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-8">
            <PriceTag value={28500} />
            <PriceTag value={1250000} size="lg" />
            <Rating value={4.5} count={28} />
            <Rating value={3} size="sm" />
          </CardContent>
        </Card>

        <div className="grid gap-6 lg:grid-cols-2">
          <EmptyState
            title="No listings found"
            description="Try changing your filters or browse another category."
            action={<Button>Clear filters</Button>}
          />
          <ErrorState
            message="The preview request failed."
            onRetry={() => undefined}
          />
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <ListingCardSkeleton />
          <ListingCardSkeleton />
          <ListingCardSkeleton />
          <ListingCardSkeleton />
        </div>

        <Card className="surface-card overflow-hidden p-4">
          <TableSkeleton rows={3} columns={4} />
        </Card>

        <ConfirmDialog
          trigger="Delete listing"
          title="Delete this listing?"
          description="This action cannot be undone. Existing orders will not be affected."
          confirmLabel="Delete listing"
          onConfirm={() => undefined}
        />
      </Container>
    </main>
  )
}
