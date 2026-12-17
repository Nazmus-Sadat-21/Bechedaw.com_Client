import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "group/badge inline-flex h-6 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border border-transparent px-2.5 py-0.5 font-mono text-[0.7rem] font-medium uppercase tracking-wide whitespace-nowrap transition-all focus-visible:ring-2 focus-visible:ring-ignition focus-visible:ring-offset-2 [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default: "bg-ignition text-graphite [a]:hover:bg-ignition-600",
        secondary: "bg-graphite text-bone [a]:hover:bg-graphite-800",
        destructive: "bg-danger/10 text-danger [a]:hover:bg-danger/20",
        success: "bg-success/10 text-success [a]:hover:bg-success/20",
        outline: "border-graphite/30 text-graphite [a]:hover:bg-bone-200",
        ghost: "text-graphite-muted hover:bg-bone-200 hover:text-graphite",
        link: "text-graphite underline decoration-ignition underline-offset-4 hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  })
}

export { Badge, badgeVariants }
