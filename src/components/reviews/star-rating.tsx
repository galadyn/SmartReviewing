import { Star } from "lucide-react";

import { cn } from "@/lib/utils";

type Props = {
  rating: number;
  className?: string;
  size?: "sm" | "md";
};

export function StarRating({ rating, className, size = "md" }: Props) {
  const iconClass = size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";

  return (
    <div
      className={cn("flex gap-0.5", className)}
      role="img"
      aria-label={`${rating} out of 5 stars`}
    >
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={cn(
            iconClass,
            i < rating ? "fill-amber-400 text-amber-400" : "text-slate-300 dark:text-slate-600",
          )}
          strokeWidth={i < rating ? 0 : 1.5}
          aria-hidden
        />
      ))}
    </div>
  );
}
