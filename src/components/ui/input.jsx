
import * as React from "react"
import { cn } from "@/lib/utils"

const Input = React.forwardRef(({ className, type, ...props }, ref) => {
  return (
    <div className="relative group w-full">
      <div className="absolute -inset-0.5 bg-gradient-to-r from-primary to-secondary rounded-xl opacity-0 group-focus-within:opacity-100 transition duration-500 blur-sm pointer-events-none"></div>
      <input
        type={type}
        className={cn(
          "relative flex h-12 w-full rounded-xl border border-input bg-white/50 backdrop-blur-sm px-4 py-2 text-base shadow-sm transition-all duration-300 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:border-transparent disabled:cursor-not-allowed disabled:opacity-50 md:text-sm dark:bg-slate-900/50",
          className
        )}
        ref={ref}
        {...props} />
    </div>
  );
})
Input.displayName = "Input"

export { Input }
