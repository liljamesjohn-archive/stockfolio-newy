import { cn } from "@repo/design-system/cn";
import type { ComponentProps } from "react";

export function MaxWidthWrapper({
  children,
  className,
  ...props
}: ComponentProps<"div">) {
  return (
    <section
      className={cn("mx-auto w-full max-w-7xl px-3 lg:px-10", className)}
      {...props}
    >
      {children}
    </section>
  );
}
