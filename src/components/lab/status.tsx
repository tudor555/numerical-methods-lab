"use client";

import { CircleCheck, OctagonX, TriangleAlert, type LucideIcon } from "lucide-react";
import type { MessageKey } from "@/i18n/en";
import { useI18n } from "@/i18n/provider";
import type { MethodDefinition } from "@/labs/types";
import type {
  CauchyMethodError,
  MethodError,
  RunStatus,
  ScalarErrorCode,
  SystemErrorCode,
} from "@/lib/methods/types";
import { formatValue } from "@/lib/format";
import { cn } from "@/lib/utils";

export const STATUS_STYLE: Record<RunStatus, { icon: LucideIcon; text: string; tint: string }> = {
  converged: { icon: CircleCheck, text: "text-success", tint: "border-success/40 bg-success/10" },
  completed: { icon: CircleCheck, text: "text-success", tint: "border-success/40 bg-success/10" },
  "max-iterations": {
    icon: TriangleAlert,
    text: "text-warning",
    tint: "border-warning/40 bg-warning/10",
  },
  error: { icon: OctagonX, text: "text-error", tint: "border-error/40 bg-error/10" },
};

/** The message key for a run error: the method's own wording when it has one, else the shared one. */
export function runErrorKey(
  code: ScalarErrorCode | undefined,
  errorKeys?: MethodDefinition["errorKeys"],
): MessageKey {
  const shared = code ?? "undefined-value";
  return errorKeys?.[shared] ?? (`run.error.${shared}` satisfies MessageKey);
}

/** The message of a scalar run error, in the current language: the reason, n and xₙ. */
export function runErrorMessage(
  t: ReturnType<typeof useI18n>["t"],
  error: MethodError | undefined,
  errorKeys?: MethodDefinition["errorKeys"],
): string {
  return t(runErrorKey(error?.code, errorKeys), {
    n: error?.n ?? 0,
    x: formatValue(error?.x ?? Number.NaN),
  });
}

/**
 * The message key for a system run error; its params are `n` and `point` (see `formatPoint`). A
 * run with three unknowns names (xₙ, yₙ, zₙ); only Newton's method, with two, has a Jacobian.
 */
export function systemErrorKey(
  code: SystemErrorCode | undefined,
  threeUnknowns = false,
): MessageKey {
  const shared = code ?? "undefined-value";
  if (threeUnknowns && shared !== "zero-jacobian") {
    return `run.system3Error.${shared}` satisfies MessageKey;
  }
  return `run.systemError.${shared}` satisfies MessageKey;
}

type NodeErrorCode = CauchyMethodError["code"];

/** The codes the labs that step or iterate can end with: only Lab 13's sweep has a pivot. */
function withoutPivot(code: NodeErrorCode | undefined): Exclude<NodeErrorCode, "zero-pivot"> {
  return code === undefined || code === "zero-pivot" ? "undefined-value" : code;
}

/** The message key for a Cauchy run error; its params are `i`, `x` and `y`, the node it names. */
export function cauchyErrorKey(code: NodeErrorCode | undefined): MessageKey {
  return `run.cauchyError.${withoutPivot(code)}` satisfies MessageKey;
}

/**
 * The message key for an error of a run over the whole grid (Lab 10); its params are `m`, `i`, `x`
 * and `y`, the iteration and node it names.
 */
export function picardErrorKey(code: NodeErrorCode | undefined): MessageKey {
  return `run.picardError.${withoutPivot(code)}` satisfies MessageKey;
}

/**
 * The message key for an error of a boundary-value run (Lab 11); its params are `m`, `i`, `x` and `y`,
 * the iteration, the node, tᵢ and x[m, i].
 */
export function boundaryErrorKey(code: NodeErrorCode | undefined): MessageKey {
  return `run.boundaryError.${withoutPivot(code)}` satisfies MessageKey;
}

/**
 * The message key for an error of a finite-difference run (Lab 13); its params are `i` and `x`, the
 * node and tᵢ. The run has no iterations, so it cannot diverge.
 */
export function finiteDifferenceErrorKey(code: NodeErrorCode | undefined): MessageKey {
  const own = code === undefined || code === "diverged" ? "undefined-value" : code;
  return `run.finiteDifferenceError.${own}` satisfies MessageKey;
}

/** Status pill: color, icon and text, so it never relies on color alone. */
export function StatusBadge({ status }: { status: RunStatus }) {
  const { t } = useI18n();
  const style = STATUS_STYLE[status];
  const Icon = style.icon;
  const key = `result.status.${status}` satisfies MessageKey;
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-2 rounded-full border px-2 py-1 text-sm font-semibold",
        style.text,
        style.tint,
      )}
    >
      <Icon className="size-4" aria-hidden />
      {t(key)}
    </span>
  );
}
