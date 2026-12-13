"use client";

import { useMemo } from "react";
import { useI18n } from "@/i18n/provider";
import type { RunView } from "@/labs/lab-state";
import { formatSmall, formatValue } from "@/lib/format";
import type { CauchyNodeRow, CauchyRunResult } from "@/lib/methods/types";
import { cn } from "@/lib/utils";
import { CauchyNodeTable, exactAt } from "./cauchy-node-table";
import {
  buildCauchyErrorChart,
  buildCauchySolutionChart,
  buildConvergenceChart,
  GRID_CONVERGENCE,
  nodeError,
} from "./charts";
import { Tex } from "./formula";
import { PlotlyChart } from "./plotly-chart";
import { Stat, useChartLabels } from "./results-common";
import { cauchyErrorKey, picardErrorKey, STATUS_STYLE, StatusBadge } from "./status";

type CauchyRunView = Extract<RunView, { kind: "cauchy" }>;

/**
 * The iteration m whose rows a run over the whole grid (Lab 10) shows: its last iteration, or 0
 * when it failed before the first one finished. Null for Labs 7–9, which do not iterate.
 */
export function lastIteration(result: CauchyRunResult): number | null {
  if (!result.iterations) return null;
  return result.iterations[result.iterations.length - 1]?.m ?? 0;
}

/** The largest |y(xᵢ) − yᵢ| over the nodes computed; null when no node has a defined error. */
export function maxNodeError(
  rows: readonly CauchyNodeRow[],
  exact: (x: number) => number,
): number | null {
  let largest: number | null = null;
  for (const row of rows) {
    const error = nodeError(row, exact);
    if (error !== null && (largest === null || error > largest)) largest = error;
  }
  return largest;
}

/**
 * Results of a Cauchy run: status, yₙ, h and n; with an exact solution also y(xₙ), the error there
 * and the largest error at the nodes. Then the solution and error charts, and the node table. A run
 * over the whole grid (Lab 10) also shows its last iteration m and a convergence chart against ε.
 */
export function CauchyResultsPanel({ view }: { view: CauchyRunView }) {
  const { t } = useI18n();
  const { result, exact, eps } = view;
  const style = STATUS_STYLE[result.status];
  const x0 = result.rows[0]?.x ?? Number.NaN;
  const end = x0 + result.n * result.h;

  const m = lastIteration(result);
  const params = { n: result.n, h: formatValue(result.h), m: m ?? 0 };

  let message: string;
  if (result.status === "completed") {
    message = t("result.cauchy.completed", params);
  } else if (result.status === "converged") {
    message = t("result.picard.converged", params);
  } else if (result.status === "max-iterations") {
    message = t("result.picard.maxIterations", params);
  } else if (m !== null) {
    const error = result.error;
    message = t(picardErrorKey(error?.code), {
      m: error?.m ?? 0,
      i: error?.i ?? 0,
      x: formatValue(error?.x ?? Number.NaN),
      y: formatValue(error?.y ?? Number.NaN),
    });
  } else {
    const error = result.error;
    const detail = t(cauchyErrorKey(error?.code), {
      i: error?.i ?? 0,
      x: formatValue(error?.x ?? Number.NaN),
      y: formatValue(error?.y ?? Number.NaN),
    });
    message = `${detail} ${t("result.cauchy.partial")}`;
  }

  const labels = useChartLabels();
  const solutionChart = useMemo(
    () => buildCauchySolutionChart(result.rows, labels, exact, end),
    [result, labels, exact, end],
  );
  const errorChart = useMemo(
    () =>
      exact
        ? buildCauchyErrorChart([{ name: labels.nodeError, rows: result.rows, exact }], labels)
        : null,
    [result, labels, exact],
  );

  const convergenceChart = useMemo(
    () =>
      result.iterations && eps !== undefined
        ? buildConvergenceChart(
            result.iterations.map(({ m, diff }) => ({ n: m, diff })),
            eps,
            labels,
            undefined,
            GRID_CONVERGENCE,
          )
        : null,
    [result, eps, labels],
  );

  const exactEnd = exact ? exactAt(exact, end) : null;

  return (
    <div className="flex flex-col gap-4">
      <div
        role={result.status === "completed" || result.status === "converged" ? "status" : "alert"}
        className={cn("flex flex-col gap-2 rounded-xl border p-4", style.tint)}
      >
        <StatusBadge status={result.status} />
        <p className="text-base">{message}</p>
      </div>

      <div
        className={cn(
          "grid grid-cols-1 gap-4",
          m === null
            ? "sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]"
            : "sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)]",
        )}
      >
        <Stat
          label={
            <>
              {t(m === null ? "result.valueAtEnd" : "result.picard.valueAtEnd")} <Tex tex="y_n" />
            </>
          }
        >
          {result.result === null ? "—" : formatValue(result.result)}
        </Stat>
        <Stat
          label={
            <>
              {t("result.stepH")} <Tex tex="h" />
            </>
          }
        >
          {formatValue(result.h)}
        </Stat>
        <Stat
          label={
            <>
              {t("result.steps")} <Tex tex="n" />
            </>
          }
        >
          {result.n}
        </Stat>
        {m !== null && (
          <Stat
            label={
              <>
                {t("result.lastIteration")} <Tex tex="m" />
              </>
            }
          >
            {m}
          </Stat>
        )}
      </div>

      {exact && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <Stat
            label={
              <>
                {t("result.exact")} <Tex tex="y(x_n)" />
              </>
            }
          >
            {exactEnd === null ? "—" : formatValue(exactEnd)}
          </Stat>
          <Stat
            label={
              <>
                {t("result.error")} <Tex tex="|y(x_n) - y_n|" />
              </>
            }
          >
            {result.result === null || exactEnd === null
              ? "—"
              : formatSmall(Math.abs(exactEnd - result.result))}
          </Stat>
          <Stat
            label={
              <>
                {t("result.maxError")} <Tex tex="\max_i |y(x_i) - y_i|" />
              </>
            }
          >
            {formatSmall(maxNodeError(result.rows, exact))}
          </Stat>
        </div>
      )}

      {(convergenceChart || solutionChart || errorChart) && (
        <div className="grid min-w-0 gap-4">
          {convergenceChart && (
            <PlotlyChart title={t("chart.picardConvergence")} spec={convergenceChart} />
          )}
          {solutionChart && <PlotlyChart title={t("chart.cauchySolution")} spec={solutionChart} />}
          {errorChart && <PlotlyChart title={t("chart.cauchyError")} spec={errorChart} />}
        </div>
      )}

      {result.rows.length > 0 && (
        <section className="flex flex-col gap-2">
          <h3 className="text-base font-semibold">{t("table.node")}</h3>
          <CauchyNodeTable
            rows={result.rows}
            errorAt={result.status === "error" ? result.error?.i : undefined}
            exact={exact}
          />
        </section>
      )}
    </div>
  );
}
