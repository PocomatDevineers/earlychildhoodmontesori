import React from "react";
import { cn } from "@/lib/utils/cn";

// --- The Umbrella & Children Animation Component ---
export function MontessoriLoader({ className }: { className?: string }) {
  return (
    <div className={cn("relative flex flex-col items-center justify-center", className)}>
      {/* Umbrella Container */}
      <div className="relative animate-[bounce-in_0.8s_ease-out_forwards]">
        {/* Umbrella Canopy */}
        <div 
          className="w-24 h-12 rounded-t-full relative shadow-lg"
          style={{
            background: `conic-gradient(
              from 180deg,
              #2A3B6E 0deg 45deg,   /* Dark Blue */
              #8A4F9E 45deg 90deg,  /* Purple */
              #E63946 90deg 135deg, /* Red */
              #4CB9B9 135deg 180deg,/* Teal */
              #2A3B6E 180deg 270deg,/* Dark Blue */
              #2A3B6E 270deg 360deg /* Base */
            )`,
            clipPath: "polygon(0% 100%, 100% 100%, 85% 0%, 15% 0%)", // Creates the dome shape
          }}
        >
          {/* Umbrella Tip */}
          <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-1.5 h-3 bg-[#2A3B6E] rounded-t-full" />
        </div>
        
        {/* Umbrella Pole */}
        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-1 h-14 bg-[#2A3B6E] rounded-b-full shadow-md" />
      </div>

      {/* Children Silhouettes (Abstracted) */}
      <div className="absolute top-[52px] flex gap-3 z-10">
        {/* Child 1 (Boy) */}
        <div className="flex flex-col items-center animate-float">
          <div className="w-3 h-3 rounded-full bg-[#2A3B6E]" />
          <div className="w-4 h-6 rounded-t-lg bg-[#2A3B6E] mt-0.5" />
          <div className="flex gap-0.5 mt-0.5">
            <div className="w-1.5 h-3 bg-[#2A3B6E] rounded-b" />
            <div className="w-1.5 h-3 bg-[#2A3B6E] rounded-b" />
          </div>
        </div>
        
        {/* Child 2 (Girl with pigtails) */}
        <div className="flex flex-col items-center animate-float [animation-delay:0.2s]">
          <div className="flex items-center gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-[#2A3B6E]" />
            <div className="w-3 h-3 rounded-full bg-[#2A3B6E]" />
            <div className="w-1.5 h-1.5 rounded-full bg-[#2A3B6E]" />
          </div>
          <div className="w-4 h-6 rounded-t-lg bg-[#2A3B6E] mt-0.5" />
          <div className="flex gap-0.5 mt-0.5">
            <div className="w-1.5 h-3 bg-[#2A3B6E] rounded-b" />
            <div className="w-1.5 h-3 bg-[#2A3B6E] rounded-b" />
          </div>
        </div>
      </div>

      {/* Ground Shadow */}
      <div className="mt-16 w-20 h-2 bg-[#2A3B6E]/10 rounded-full blur-[2px] animate-pulse" />
    </div>
  );
}

// --- The Main Loading UI ---
export function LoadingSpinner({
  size = "md",
  className,
  label,
}: {
  size?: "sm" | "md" | "lg";
  className?: string;
  label?: string;
}) {
  const scale = {
    sm: "scale-75",
    md: "scale-100",
    lg: "scale-125",
  }[size];

  return (
    <div className={cn("flex flex-col items-center gap-6", className)}>
      <div className={cn("transition-transform duration-300", scale)}>
        <MontessoriLoader />
      </div>
      
      {label && (
        <div className="flex flex-col items-center gap-3">
          <p className="text-sm font-medium text-[#2A3B6E] tracking-widest uppercase animate-pulse">
            {label}
          </p>
          {/* Modern Progress Bar */}
          <div className="w-48 h-1.5 bg-slate-100 rounded-full overflow-hidden relative">
            <div className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#4CB9B9] via-[#8A4F9E] to-[#E63946] w-1/2 rounded-full animate-shimmer" />
          </div>
        </div>
      )}
    </div>
  );
}

export function LoadingPage({ label = "Loading..." }: { label?: string }) {
  return (
    <div className="grid min-h-[400px] w-full place-items-center bg-slate-50/50">
      <LoadingSpinner size="lg" label={label} />
    </div>
  );
}