// A grey pulsing shape, shown while content loads.
//
// This file comes from shadcn/ui (https://ui.shadcn.com), a library that copies
// ready-made components into your project. You don't need to understand it to
// work on the app: just import it and use it.
import type { HTMLAttributes } from "react";

import { cn } from "../../lib/utils";

function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="skeleton"
      className={cn("bg-accent animate-pulse rounded-md", className)}
      {...props}
    />
  );
}

export { Skeleton };
