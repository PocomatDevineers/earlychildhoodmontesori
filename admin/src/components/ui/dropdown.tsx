import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils/cn"; 

/* ------------------------------------------------------------------ */
/*  Context                                                            */
/* ------------------------------------------------------------------ */

interface DropdownContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
  contentRef: React.RefObject<HTMLDivElement | null>;
  contentId: string;
}

const DropdownContext = createContext<DropdownContextValue | null>(null);

function useDropdownContext() {
  const ctx = useContext(DropdownContext);
  if (!ctx) {
    throw new Error("Dropdown components must be used inside <Dropdown>");
  }
  return ctx;
}

/* ------------------------------------------------------------------ */
/*  Root                                                               */
/* ------------------------------------------------------------------ */

export function Dropdown({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const contentId = useId();

  // Close on outside click
  useEffect(() => {
    if (!open) return;

    function handlePointerDown(e: MouseEvent | TouchEvent) {
      const target = e.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        contentRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <DropdownContext.Provider
      value={{ open, setOpen, triggerRef, contentRef, contentId }}
    >
      <div className={cn("relative inline-block", className)}>{children}</div>
    </DropdownContext.Provider>
  );
}

/* ------------------------------------------------------------------ */
/*  Trigger                                                            */
/* ------------------------------------------------------------------ */

export function DropdownTrigger({
  children,
  className,
  disabled,
  asChild = false,
}: {
  children: ReactNode;
  className?: string;
  disabled?: boolean;
  /** When true, the child element becomes the trigger (button semantics preserved). */
  asChild?: boolean;
}) {
  const { open, setOpen, triggerRef, contentId } = useDropdownContext();

  function toggle() {
    if (disabled) return;
    setOpen(!open);
  }

  // asChild path: clone the child and attach props/ref
  if (asChild) {
    // We rely on the child being a valid element; if not, fall back.
    const child = children as React.ReactElement<any>;
    return (
      <span
        ref={triggerRef as unknown as React.RefObject<HTMLSpanElement>}
        onClick={toggle}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={contentId}
        className="inline-flex"
      >
        {child}
      </span>
    );
  }

  return (
    <button
      ref={triggerRef}
      type="button"
      onClick={toggle}
      disabled={disabled}
      aria-haspopup="menu"
      aria-expanded={open}
      aria-controls={contentId}
      className={cn(
        "inline-flex items-center",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
    >
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Content                                                            */
/* ------------------------------------------------------------------ */

export function DropdownContent({
  children,
  className,
  align = "start",
  side = "bottom",
  sideOffset = 4,
}: {
  children: ReactNode;
  className?: string;
  align?: "start" | "center" | "end";
  side?: "top" | "bottom";
  sideOffset?: number;
}) {
  const { open, contentRef, contentId } = useDropdownContext();
  const [visible, setVisible] = useState(false);
  const [flipUp, setFlipUp] = useState(false);

  // Trigger enter animation once mounted
  useEffect(() => {
    if (!open) {
      setVisible(false);
      return;
    }
    // Position check: if not enough space below, flip up
    const trigger = contentRef.current?.parentElement?.querySelector(
      "[aria-haspopup='menu']",
    ) as HTMLElement | null;

    if (trigger) {
      const rect = trigger.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      setFlipUp(side === "top" || (spaceBelow < 220 && spaceAbove > spaceBelow));
    }

    // Defer next frame so the initial render has opacity-0 and can transition
    const frame = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(frame);
  }, [open, side, contentRef]);

  if (!open) return null;

  const alignClass =
    align === "end"
      ? "right-0"
      : align === "center"
        ? "left-1/2 -translate-x-1/2"
        : "left-0";

  const sideClass = flipUp
    ? "bottom-full mb-1"
    : "top-full mt-1";

  return (
    <div
      ref={contentRef}
      id={contentId}
      role="menu"
      aria-orientation="vertical"
      style={{ ["--offset" as any]: `${sideOffset}px` }}
      className={cn(
        "absolute z-50 min-w-[10rem] overflow-hidden rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-lg",
        "origin-top-left transition-all duration-150 ease-out",
        visible
          ? "scale-100 opacity-100 translate-y-0"
          : "scale-95 opacity-0 -translate-y-1",
        alignClass,
        sideClass,
        className,
      )}
    >
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Item                                                               */
/* ------------------------------------------------------------------ */

export function DropdownItem({
  children,
  className,
  disabled,
  onClick,
  inset,
}: {
  children: ReactNode;
  className?: string;
  disabled?: boolean;
  onClick?: () => void;
  inset?: boolean;
}) {
  const { setOpen } = useDropdownContext();

  function handleClick() {
    if (disabled) return;
    onClick?.();
    setOpen(false);
  }

  return (
    <button
      type="button"
      role="menuitem"
      disabled={disabled}
      onClick={handleClick}
      className={cn(
        "flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm outline-none transition-colors",
        "hover:bg-accent hover:text-accent-foreground",
        "focus-visible:bg-accent focus-visible:text-accent-foreground",
        "disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent",
        inset && "pl-8",
        className,
      )}
    >
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Separator                                                          */
/* ------------------------------------------------------------------ */

export function DropdownSeparator({
  className,
}: {
  className?: string;
}) {
  return <div className={cn("-mx-1 my-1 h-px bg-border", className)} />;
}

/* ------------------------------------------------------------------ */
/*  Label                                                              */
/* ------------------------------------------------------------------ */

export function DropdownLabel({
  children,
  className,
  inset,
}: {
  children: ReactNode;
  className?: string;
  inset?: boolean;
}) {
  return (
    <div
      className={cn(
        "px-2 py-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground",
        inset && "pl-8",
        className,
      )}
    >
      {children}
    </div>
  );
}