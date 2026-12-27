"use client";

import { useMemo } from "react";
import { useI18n } from "@/i18n/provider";
import type { RunView } from "@/labs/lab-state";
import { formatSmall, formatValue } from "@/lib/format";
import type { CauchyNodeRow, CauchyRunResult } from "@/lib/methods/types";
import { cn } from "@/lib/utils";
import { CauchyNodeTable, exactAt } from "./cauchy-node-table";
import {
  BOUNDARY_CONVERGENCE,
  buildCauchyErrorChart,
  buildCauchySolutionChart,
  buildConvergenceChart,
  GRID_CONVERGENCE,
  nodeError,
  nodeNotation,
} from "./charts";
import { Tex } from "./formula";
import { PlotlyChart } from "./plotly-chart";
import { Stat, useChartLabels } from "./results-common";
import {
  boundaryErrorKey,
  cauchyErrorKey,
  finiteDifferenceErrorKey,
  picardErrorKey,
  STATUS_STYLE,
  StatusBadge,
} from "./status";

type CauchyRunView = Extract<RunView, { kind: "cauchy" }>;

/**
 * A boundary-value run's stats with an exact solution: h, n and m in three equal tiles, and the
 * largest error, which needs more room, in a fourth on wide screens or across the row below on a
 * tablet. Without one, h, n and m share three equal columns.
 */
const BOUNDARY_STATS_GRID =
  "sm:grid-cols-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,2fr)] sm:[&>:nth-child(4)]:col-span-3 lg:[&>:nth-child(4)]:col-span-1";

/** A boundary-value run that does not iterate has no m: h, n and the largest error in one row. */
const FINITE_DIFFERENCE_STATS_GRID = "sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,2fr)]";

/** The stats grid of a run: its tiles depend on the kind of run, on m and on the exact solution. */
function statsGrid(boundary: boolean, iterates: boolean, hasExact: boolean): string {
  if (boundary && iterates) return hasExact ? BOUNDARY_STATS_GRID : "sm:grid-cols-3";
  if (boundary) return hasExact ? FINITE_DIFFERENCE_STATS_GRID : "sm:grid-cols-2";
  return iterates
    ? "sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)]"
    : "sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]";
}

/**
 * The iteration m whose rows a run over the whole grid (Labs 10–12) shows: its last iteration, or 0
 * when it failed before the first one finished. Null for Labs 7–9 and 13, which do not iterate.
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
 * over the whole grid (Labs 10–12) also shows its last iteration m and a convergence chart against ε.
 * A boundary-value run (Labs 11, 12b and 13) reads t and x, and leaves out the value at b and its
 * error: the boundary condition gives it.
 */
export function CauchyResultsPanel({ view }: { view: CauchyRunView }) {
  const { t } = useI18n();
  const { result, exact, eps } = view;
  const boundary = view.boundaryValue === true;
  const notation = nodeNotation(boundary);
  const style = STATUS_STYLE[result.status];
  const x0 = result.rows[0]?.x ?? Number.NaN;
  const end = x0 + result.n * result.h;

  const m = lastIteration(result);
  const params = { n: result.n, h: formatValue(result.h), m: m ?? 0 };

  let message: string;
  if (result.status === "completed") {
    message = t(boundary ? "result.boundary.completed" : "result.cauchy.completed", params);
  } else if (result.status === "converged") {
    message = t(boundary ? "result.boundary.converged" : "result.picard.converged", params);
  } else if (result.status === "max-iterations") {
    message = t(boundary ? "result.boundary.maxIterations" : "result.picard.maxIterations", params);
  } else if (m !== null) {
    const error = result.error;
    message = t((boundary ? boundaryErrorKey : picardErrorKey)(error?.code), {
      m: error?.m ?? 0,
      i: error?.i ?? 0,
      x: formatValue(error?.x ?? Number.NaN),
      y: formatValue(error?.y ?? Number.NaN),
    });
  } else if (boundary) {
    const error = result.error;
    message = t(finiteDifferenceErrorKey(error?.code), {
      i: error?.i ?? 0,
      x: formatValue(error?.x ?? Number.NaN),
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

  const labels = useChartLabels(boundary);
  const solutionChart = useMemo(
    () => buildCauchySolutionChart(result.rows, labels, exact, end, notation),
    [result, labels, exact, end, notation],
  );
  const errorChart = useMemo(
    () =>
      exact
        ? buildCauchyErrorChart(
            [{ name: labels.nodeError, rows: result.rows, exact }],
            labels,
            notation,
          )
        : null,
    [result, labels, exact, notation],
  );

  const convergenceChart = useMemo(
    () =>
      result.iterations && eps !== undefined
        ? buildConvergenceChart(
            result.iterations.map(({ m, diff }) => ({ n: m, diff })),
            eps,
            labels,
            undefined,
            boundary ? BOUNDARY_CONVERGENCE : GRID_CONVERGENCE,
          )
        : null,
    [result, eps, labels, boundary],
  );

  const exactEnd = exact ? exactAt(exact, end) : null;
  const { node, value } = notation;
  const maxErrorStat = exact && (
    <Stat
      label={
        <>
          {t("result.maxError")} <Tex tex={`\\max_i |${value}(${node}_i) - ${value}_i|`} />
        </>
      }
    >
      {formatSmall(maxNodeError(result.rows, exact))}
    </Stat>
  );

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
          statsGrid(boundary, m !== null, exact !== undefined),
        )}
      >
        {!boundary && (
          <Stat
            label={
              <>
                {t(m === null ? "result.valueAtEnd" : "result.picard.valueAtEnd")} <Tex tex="y_n" />
              </>
            }
          >
            {result.result === null ? "—" : formatValue(result.result)}
          </Stat>
        )}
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
        {boundary && maxErrorStat}
      </div>

      {exact && !boundary && (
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
          {maxErrorStat}
        </div>
      )}

      {(convergenceChart || solutionChart || errorChart) && (
        <div className="grid min-w-0 gap-4">
          {convergenceChart && (
            <PlotlyChart
              title={t(boundary ? "chart.boundaryConvergence" : "chart.picardConvergence")}
              spec={convergenceChart}
            />
          )}
          {solutionChart && <PlotlyChart title={t("chart.cauchySolution")} spec={solutionChart} />}
          {errorChart && (
            <PlotlyChart
              title={t(boundary ? "chart.boundaryError" : "chart.cauchyError")}
              spec={errorChart}
            />
          )}
        </div>
      )}

      {result.rows.length > 0 && (
        <section className="flex flex-col gap-2">
          <h3 className="text-base font-semibold">{t("table.node")}</h3>
          <CauchyNodeTable
            rows={result.rows}
            errorAt={result.status === "error" ? result.error?.i : undefined}
            exact={exact}
            notation={notation}
          />
        </section>
      )}
    </div>
  );
}
