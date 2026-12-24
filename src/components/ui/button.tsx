import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border border-transparent bg-clip-padding text-sm font-semibold whitespace-nowrap shadow-brand transition-all outline-none select-none focus-visible:ring-2 focus-visible:ring-ignition focus-visible:ring-offset-2 active:scale-[0.98] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:ring-2 aria-invalid:ring-danger/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-ignition text-ink hover:bg-ignition-600",
        outline:
          "border-graphite bg-transparent text-graphite hover:bg-bone-200 aria-expanded:bg-bone-200",
        secondary:
          "bg-graphite text-bone hover:bg-graphite-800 aria-expanded:bg-graphite-800",
        ghost: "text-graphite hover:bg-bone-200 aria-expanded:bg-bone-200",
        destructive:
          "bg-danger text-bone-50 hover:bg-danger/90 focus-visible:ring-danger",
        link: "text-graphite underline decoration-ignition underline-offset-4 hover:decoration-2",
      },
      size: {
        default: "h-10 px-4",
        xs: "h-8 px-2 text-xs",
        sm: "h-9 px-3 text-sm",
        lg: "h-12 px-6 text-base",
        icon: "size-10 p-0",
        "icon-xs": "size-8 p-0 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-9 p-0",
        "icon-lg": "size-12 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
