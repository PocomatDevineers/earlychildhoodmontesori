import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const sizes = { sm: "size-4", md: "size-6", lg: "size-8" } as const;

export function LoadingSpinner({
  size = "md",
  className,
  label,
}: {
  size?: keyof typeof sizes;
  className?: string;
  label?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center gap-2", className)}>
      <Loader2 className={cn("animate-spin text-muted-foreground", sizes[size])} />
      {label && <p className="text-sm text-muted-foreground">{label}</p>}
    </div>
  );
}

export function LoadingPage({ label = "Loading..." }: { label?: string }) {
  return (
    <div className="grid min-h-[400px] place-items-center">
      <LoadingSpinner size="lg" label={label} />
    </div>
  );
}