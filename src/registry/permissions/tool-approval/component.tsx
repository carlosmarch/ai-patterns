"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown, ChevronRight, ShieldCheck, X } from "lucide-react";

import { cn } from "@/lib/utils";

export type ToolApprovalDecision = "allow" | "always-allow" | "deny";

export interface ToolApprovalScope {
  id: string;
  label: string;
}

/**
 * One argument of the call, exactly as the agent sent it. A value that is a
 * list of params renders as a collapsible group (e.g. the files in a
 * `publish_files` call, each with its `as` and `path`).
 */
export interface ToolApprovalParam {
  name: string;
  value: string | ToolApprovalParam[];
}

export interface ToolApprovalProps {
  icon: React.ComponentType<{ className?: string }>;
  toolName: string;
  summary: string;
  /** The literal call as one line, e.g. a shell command: `npm run skill:build`. */
  detail?: string;
  /** The call's arguments as name/value rows, for tools whose input is structured (MCP tools). */
  params?: ToolApprovalParam[];
  /** Caption above the arguments, naming who sent them, e.g. "What Claude sent". */
  paramsLabel?: string;
  scopes?: ToolApprovalScope[];
  onDecision?: (decision: ToolApprovalDecision, scope?: ToolApprovalScope) => void;
  className?: string;
}

const defaultScopes: ToolApprovalScope[] = [
  { id: "command", label: "this command" },
  { id: "project", label: "this project" },
  { id: "always", label: "always" },
];

interface Resolution {
  decision: ToolApprovalDecision;
  scope?: ToolApprovalScope;
}

export function ToolApproval({
  icon: Icon,
  toolName,
  summary,
  detail,
  params,
  paramsLabel = "Arguments",
  scopes = defaultScopes,
  onDecision,
  className,
}: ToolApprovalProps) {
  const [resolution, setResolution] = React.useState<Resolution | null>(null);
  const [scopeOpen, setScopeOpen] = React.useState(false);
  const scopeRef = useClickOutside<HTMLDivElement>(() => setScopeOpen(false));

  function resolve(decision: ToolApprovalDecision, scope?: ToolApprovalScope) {
    setScopeOpen(false);
    setResolution({ decision, scope });
    onDecision?.(decision, scope);
  }

  if (resolution) {
    return <ResolvedRow toolName={toolName} resolution={resolution} className={className} />;
  }

  return (
    <div className={cn("w-full overflow-hidden rounded-2xl bg-card border", className)}>
      <div className="flex items-start gap-3 px-4 py-3.5">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground">
          <Icon className="size-4.5" />
        </span>
        <div className="min-w-0 flex-1 pt-0.5">
          <p className="text-sm font-semibold">{toolName}</p>
          <p className="text-xs text-muted-foreground">{summary}</p>
        </div>
      </div>

      {detail && (
        <div className="px-4 pb-3.5">
          <code className="block overflow-x-auto rounded-lg bg-muted px-3 py-2 font-mono text-xs">{detail}</code>
        </div>
      )}

      {params && params.length > 0 && (
        <div className="px-4 pb-3.5">
          <div className="rounded-lg bg-muted px-3 py-2.5">
            <p className="text-[11px] text-muted-foreground">{paramsLabel}</p>
            <ParamList params={params} className="mt-1.5" />
          </div>
        </div>
      )}

      <div className="flex items-center gap-2 border-t px-4 py-3">
        <button
          type="button"
          onClick={() => resolve("deny")}
          className="rounded-full px-3.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          Deny
        </button>

        <div className="ml-auto flex items-center gap-2">
          <div ref={scopeRef} className="relative shrink-0">
            <div className="flex items-center overflow-hidden rounded-full border">
              <button
                type="button"
                onClick={() => resolve("always-allow", scopes[0])}
                className="px-3.5 py-1.5 text-xs font-medium transition-colors hover:bg-accent"
              >
                Always allow
              </button>
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={scopeOpen}
                aria-label="Choose scope for always allow"
                onClick={() => setScopeOpen((v) => !v)}
                className="flex h-full items-center border-l px-2 py-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                <ChevronDown className={cn("size-3.5 transition-transform", scopeOpen && "rotate-180")} />
              </button>
            </div>
            <AnimatePresence>
              {scopeOpen && (
                <motion.div
                  role="menu"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.12 }}
                  className="absolute bottom-full right-0 z-10 mb-2 w-44 overflow-hidden rounded-2xl bg-popover border"
                >
                  {scopes.map((scope) => (
                    <button
                      key={scope.id}
                      type="button"
                      role="menuitem"
                      onClick={() => resolve("always-allow", scope)}
                      className="block w-full px-3 py-2 text-left text-xs hover:bg-accent"
                    >
                      Always allow for {scope.label}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            type="button"
            onClick={() => resolve("allow")}
            className="rounded-full bg-foreground px-4 py-1.5 text-xs font-medium text-background transition-colors hover:bg-foreground/90"
          >
            Allow
          </button>
        </div>
      </div>
    </div>
  );
}

function ParamList({ params, className }: { params: ToolApprovalParam[]; className?: string }) {
  return (
    <dl className={cn("grid grid-cols-[minmax(5.5rem,auto)_1fr] gap-x-4 gap-y-1 text-xs", className)}>
      {params.map((param, i) =>
        typeof param.value === "string" ? (
          // A <div> per row keeps the <dl> valid next to groups; `contents` keeps the grid.
          <div key={`${param.name}-${i}`} className="contents">
            <dt className="text-muted-foreground">{param.name}</dt>
            <dd className="min-w-0 break-all font-mono">{param.value}</dd>
          </div>
        ) : (
          <ParamGroup key={`${param.name}-${i}`} name={param.name} params={param.value} />
        )
      )}
    </dl>
  );
}

function ParamGroup({ name, params }: { name: string; params: ToolApprovalParam[] }) {
  // Groups start open: the prompt hides nothing by default, collapsing is for the reader.
  const [open, setOpen] = React.useState(true);
  const id = React.useId();
  return (
    <div className="col-span-2">
      <dt>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((v) => !v)}
          className="-ml-1 inline-flex items-center gap-1 rounded px-1 text-muted-foreground transition-colors hover:text-foreground"
        >
          <ChevronRight className={cn("size-3 transition-transform", open && "rotate-90")} aria-hidden />
          {name}
          {!open && <span className="text-[10px]">({params.length})</span>}
        </button>
      </dt>
      <dd id={id} hidden={!open} className="mt-1 ml-1.5 border-l pl-3">
        <ParamList params={params} />
      </dd>
    </div>
  );
}

function ResolvedRow({
  toolName,
  resolution,
  className,
}: {
  toolName: string;
  resolution: Resolution;
  className?: string;
}) {
  const label =
    resolution.decision === "deny"
      ? "Denied"
      : resolution.decision === "always-allow"
        ? `Always allowed for ${resolution.scope?.label ?? "this project"}`
        : "Allowed";

  return (
    <div className={cn("flex items-center gap-3 rounded-2xl bg-card px-4 py-3 border", className)}>
      <span
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-full",
          resolution.decision === "deny"
            ? "bg-red-100 text-red-600 dark:bg-red-500/15 dark:text-red-400"
            : "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400"
        )}
      >
        {resolution.decision === "deny" ? (
          <X className="size-4" />
        ) : resolution.decision === "always-allow" ? (
          <ShieldCheck className="size-4" />
        ) : (
          <Check className="size-4" />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium">{toolName}</p>
        <p className="text-[11px] text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

function useClickOutside<T extends HTMLElement>(onOutside: () => void) {
  const ref = React.useRef<T>(null);
  React.useEffect(() => {
    function handle(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onOutside();
    }
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, [onOutside]);
  return ref;
}
