import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-bold transition",
  {
    variants: {
      variant: {
        default: "border-transparent bg-brand-700 text-white",
        secondary: "border-transparent bg-stone-100 text-stone-700",
        destructive: "border-transparent bg-red-600 text-white",
        outline: "border-stone-300 bg-white/90 text-stone-700 shadow-sm backdrop-blur",
        accent: "border-transparent bg-accent-400 text-stone-900 shadow",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

function Badge({ className, variant, ...props }) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
