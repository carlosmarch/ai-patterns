"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Files, Folder, Image } from "lucide-react";

import { cn } from "@/lib/utils";

export interface DropOverlayProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onDrop"> {
  /** The surface the overlay covers — usually the whole conversation view, not just the composer. */
  children: React.ReactNode;
  /** Called with the dropped files, e.g. the `research/scout/<date>.md` report you want reviewed. */
  onDropFiles?: (files: File[]) => void;
  /** Main label shown while a file is over the surface. */
  label?: string;
  /** Optional second line: what is accepted and the size limit. */
  hint?: string;
  /** Ignore drags entirely, e.g. while a response is streaming and attachments are locked. */
  disabled?: boolean;
  /** Force the overlay on (a demo or a story state). Otherwise it follows real file drags. */
  active?: boolean;
}

/** True only for drags that carry files — not text or links dragged from the page itself. */
function hasFiles(e: React.DragEvent) {
  return Array.from(e.dataTransfer?.types ?? []).includes("Files");
}

/**
 * Wraps a large surface and, while a file is dragged anywhere over it,
 * blurs the content behind a bordered "Drop files here" target with a
 * small fan of file-type icons. Dropping anywhere on the surface attaches.
 */
export function DropOverlay({
  children,
  onDropFiles,
  label = "Drop files here",
  hint,
  disabled = false,
  active,
  className,
  ...props
}: DropOverlayProps) {
  const [dragging, setDragging] = React.useState(false);
  // dragenter/dragleave fire for every child crossed; count them so the overlay doesn't flicker.
  const depth = React.useRef(0);
  const reduce = useReducedMotion();
  const visible = !disabled && (active ?? dragging);

  React.useEffect(() => {
    // A drag cancelled with Escape or dropped outside the window never fires dragleave here.
    const reset = () => {
      depth.current = 0;
      setDragging(false);
    };
    window.addEventListener("dragend", reset);
    window.addEventListener("drop", reset);
    return () => {
      window.removeEventListener("dragend", reset);
      window.removeEventListener("drop", reset);
    };
  }, []);

  const icons = [
    { Icon: Image, rotate: -14, x: -44, y: 10 },
    { Icon: Files, rotate: 0, x: 0, y: 0 },
    { Icon: Folder, rotate: 14, x: 44, y: 10 },
  ];

  return (
    <div
      {...props}
      className={cn("relative", className)}
      onDragEnter={(e) => {
        if (disabled || !hasFiles(e)) return;
        e.preventDefault();
        depth.current += 1;
        setDragging(true);
      }}
      onDragOver={(e) => {
        if (disabled || !hasFiles(e)) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = "copy";
      }}
      onDragLeave={(e) => {
        if (disabled || !hasFiles(e)) return;
        depth.current = Math.max(0, depth.current - 1);
        if (depth.current === 0) setDragging(false);
      }}
      onDrop={(e) => {
        if (disabled || !hasFiles(e)) return;
        e.preventDefault();
        depth.current = 0;
        setDragging(false);
        const files = Array.from(e.dataTransfer.files);
        if (files.length) onDropFiles?.(files);
      }}
    >
      {children}

      <AnimatePresence>
        {visible && (
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.15 }}
            className="pointer-events-none absolute inset-0 z-20 p-2"
          >
            <div className="flex h-full w-full flex-col items-center justify-center gap-3 rounded-2xl border-2 border-sky-500/80 bg-background/70 backdrop-blur-md">
              <div className="relative h-12 w-32" aria-hidden>
                {icons.map(({ Icon, rotate, x, y }, i) => (
                  <motion.span
                    key={i}
                    className="absolute left-1/2 top-0 -ml-4 flex size-8 items-center justify-center text-sky-600 dark:text-sky-400"
                    initial={reduce ? false : { x: 0, y: 14, rotate: 0, opacity: 0 }}
                    animate={{ x, y, rotate, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 420, damping: 22, delay: reduce ? 0 : i * 0.03 }}
                  >
                    <Icon className="size-7" strokeWidth={1.5} />
                  </motion.span>
                ))}
              </div>
              <p className="text-base font-medium text-sky-600 dark:text-sky-400">{label}</p>
              {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <span className="sr-only" aria-live="polite">
        {visible ? label : ""}
      </span>
    </div>
  );
}
