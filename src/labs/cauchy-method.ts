import { solveCauchy, type CauchyStep } from "@/lib/methods/cauchy";
import { parseFields } from "./fields";
import { cauchyFields } from "./shared-fields";
import type { MethodDefinition } from "./types";

/** The node layout every Cauchy-problem method shares, shown under its steps. */
export const NODES_TEX = "h = \\frac{T}{n}, \\qquad x_i = x_0 + i\\,h, \\quad i = 0, 1, \\dots, n";

/** Language-neutral tag for comparison rows: the step as the lab writes it, and n. */
export const stepTex = (denominator: number, n: number) =>
  `h = \\frac{1}{${denominator}},\\ n = ${n}`;

/**
 * The `prepare` of a Labs 7–9 method: reads x₀, y₀, T, n, f and the optional exact y(x), then runs
 * `step` at every node.
 */
export const prepareCauchy =
  (step: CauchyStep): MethodDefinition["prepare"] =>
  (values) => {
    const { numbers, functions, errors } = parseFields(cauchyFields, values);
    if (Object.keys(errors).length > 0) return { ok: false, errors };
    const { f, exact } = functions;
    const { x0, y0, T, n } = numbers;
    return {
      ok: true,
      prepared: {
        kind: "cauchy",
        run: () => solveCauchy({ f, x0, y0, T, n }, step),
        exact: exact ? (x: number) => exact(x) : undefined,
      },
    };
  };
