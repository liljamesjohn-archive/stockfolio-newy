import { cn } from "@repo/design-system/cn"
import { RiLoaderLine } from "@remixicon/react"

function Spinner({ className, children, ...props }: React.ComponentProps<"svg">) {
  return (
    <RiLoaderLine role="status" aria-label="Loading" className={cn("size-4 animate-spin", className)} {...props} />
  )
}

export { Spinner }
