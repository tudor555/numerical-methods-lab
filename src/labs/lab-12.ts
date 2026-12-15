import { greenFunction } from "@/lib/methods/lab12/green-function";
import { secondOrderSuccessiveApproximations } from "@/lib/methods/lab12/successive-approximations";
import { parseFields } from "./fields";
import { checkInterval, greenFunctionFields, secondOrderCauchyFields } from "./shared-fields";
import type { ExplanationBlock, FieldValues, MethodDefinition, Preset, ReadyLab } from "./types";

/** 12a's example: y″ = (2/3)eˣ + (1/3)y, y(0) = y′(0) = 1 on [0, 1], n = 10, ε = 10⁻¹⁴, y = eˣ. */
const cauchyExampleValues: FieldValues = {
  a: "0",
  b: "1",
  y0: "1",
  dy0: "1",
  n: "10",
  f: "(2/3) e^x + (1/3) y",
  eps: "1e-14",
  maxIter: "1000",
  exact: "e^x",
};

/**
 * 12b's example: x⁗ = 23/(t + 1)⁵ + x⁵, x(0) = 1, x(1) = 1/2, x′(0) = −1, x′(1) = −1/4 on [0, 1],
 * n = 10, ε = 10⁻¹⁴, with x = 1/(t + 1).
 */
const greenExampleValues: FieldValues = {
  a: "0",
  b: "1",
  c: "1",
  d: "1/2",
  w: "-1",
  r: "-1/4",
  n: "10",
  f: "23/(t + 1)^5 + x^5",
  eps: "1e-14",
  maxIter: "1000",
  exact: "1/(t + 1)",
};

type Part = "idea" | "steps" | "failure" | "chart";

const cauchyText = (part: Part): ExplanationBlock => ({
  kind: "text",
  key: `lab12.method.cauchy.${part}`,
});

const greenText = (part: Part | "kernel"): ExplanationBlock => ({
  kind: "text",
  key: `lab12.method.green.${part}`,
});

const aligned = (...lines: string[]) => `\\begin{aligned} ${lines.join(" \\\\ ")} \\end{aligned}`;

/** y[m, i] and x[m, i] as the lab writes them. */
const y = (m: string, i: string) => `y[${m},\\, ${i}]`;
const x = (m: string, i: string) => `x[${m},\\, ${i}]`;

const CAUCHY_ITERATION_TEX = aligned(
  `${y("0", "i")} &= y_0 + (x_i - x_0)\\,y_0', \\quad i = 0, 1, \\dots, n`,
  `${y("m", "0")} &= y_0`,
  `${y("m", "i")} &= ${y("0", "i")} + \\frac{h}{2} \\sum_{j=1}^{i} \\Big[ (x_i - x_{j-1})\\, f\\big(x_{j-1}, ${y("m-1", "j-1")}\\big) + (x_i - x_j)\\, f\\big(x_j, ${y("m-1", "j")}\\big) \\Big], \\quad i = 1, \\dots, n`,
);

/** The nodes, then the stop rule: one box beside the paragraph that explains both. */
const CAUCHY_NODES_TEX = `\\begin{gathered} h = \\frac{b - a}{n}, \\quad x_i = a + i\\,h, \\quad i = 0, 1, \\dots, n \\\\[4pt] \\max_{1 \\le i \\le n} \\big| ${y("m", "i")} - ${y("m-1", "i")} \\big| < \\varepsilon \\end{gathered}`;

const KERNEL_TEX = `\\begin{gathered} \\tau = \\frac{t - a}{b - a}, \\quad \\sigma = \\frac{s - a}{b - a} \\\\[4pt] H(t, s) = \\frac{(b - a)^3}{6}\\, \\sigma^2 (1 - \\tau)^2 \\big[ (\\tau - \\sigma) + 2(1 - \\sigma)\\tau \\big], \\quad s \\le t \\\\[4pt] K(t, s) = \\frac{(b - a)^3}{6}\\, \\tau^2 (1 - \\sigma)^2 \\big[ (\\sigma - \\tau) + 2(1 - \\tau)\\sigma \\big], \\quad s \\ge t \\end{gathered}`;

/** One trapezoid of a sum: the kernel and f at tⱼ₋₁ and tⱼ, as the lab writes them. */
const trapezoid = (kernel: "H" | "K") =>
  `\\Big[ ${kernel}(t_i, t_{j-1})\\, f\\big(t_{j-1}, ${x("m-1", "j-1")}\\big) + ${kernel}(t_i, t_j)\\, f\\big(t_j, ${x("m-1", "j")}\\big) \\Big]`;

const GREEN_ITERATION_TEX = aligned(
  `${x("0", "i")} &= g_i, \\quad i = 0, 1, \\dots, n`,
  `${x("m", "0")} &= c, \\quad ${x("m", "n")} = d`,
  `${x("m", "i")} &= g_i + \\frac{b - a}{2n} \\sum_{j=1}^{i} ${trapezoid("H")}`,
  `&\\quad + \\frac{b - a}{2n} \\sum_{j=i+1}^{n} ${trapezoid("K")}, \\quad i = 1, \\dots, n - 1`,
);

/** The nodes, the cubic that meets the four end conditions, then the stop rule: one box. */
const GREEN_NODES_TEX = `\\begin{gathered} t_i = a + i\\,\\frac{b - a}{n}, \\quad g_i = g(t_i), \\quad i = 0, 1, \\dots, n \\\\[4pt] ${aligned(
  "g(t) &= \\frac{(b - t)^2 \\big[ 2(t - a) + (b - a) \\big]}{(b - a)^3}\\, c + \\frac{(t - a)^2 \\big[ 2(b - t) + (b - a) \\big]}{(b - a)^3}\\, d",
  "&\\quad + \\frac{(b - t)^2 (t - a)}{(b - a)^2}\\, w - \\frac{(t - a)^2 (b - t)}{(b - a)^2}\\, r",
)} \\\\[4pt] \\max_{1 \\le i \\le n - 1} \\big| ${x("m", "i")} - ${x("m-1", "i")} \\big| < \\varepsilon \\end{gathered}`;

const cauchyMethod: MethodDefinition = {
  id: "12a",
  tabKey: "lab12.method.cauchy.tab",
  titleKey: "lab12.method.cauchy.title",
  nameKey: "lab12.method.cauchy.name",
  explanation: [
    cauchyText("idea"),
    { kind: "formula", tex: CAUCHY_ITERATION_TEX },
    cauchyText("steps"),
    { kind: "formula", tex: CAUCHY_NODES_TEX },
    cauchyText("failure"),
    cauchyText("chart"),
  ],
  fields: secondOrderCauchyFields,
  defaults: cauchyExampleValues,
  prepare: (values) => {
    const parsed = parseFields(secondOrderCauchyFields, values);
    checkInterval(parsed);
    const { numbers, functions, errors } = parsed;
    if (Object.keys(errors).length > 0) return { ok: false, errors };
    const { f, exact } = functions;
    const { a, b, y0, dy0, n, eps, maxIter } = numbers;
    return {
      ok: true,
      prepared: {
        kind: "cauchy",
        run: () => secondOrderSuccessiveApproximations({ f, a, b, y0, dy0, eps, n, maxIter }),
        exact: exact ? (x: number) => exact(x) : undefined,
        eps,
      },
    };
  },
};

const greenMethod: MethodDefinition = {
  id: "12b",
  tabKey: "lab12.method.green.tab",
  titleKey: "lab12.method.green.title",
  nameKey: "lab12.method.green.name",
  explanation: [
    greenText("idea"),
    { kind: "formula", tex: KERNEL_TEX },
    greenText("kernel"),
    { kind: "formula", tex: GREEN_ITERATION_TEX },
    greenText("steps"),
    { kind: "formula", tex: GREEN_NODES_TEX },
    greenText("failure"),
    greenText("chart"),
  ],
  fields: greenFunctionFields,
  defaults: greenExampleValues,
  prepare: (values) => {
    const parsed = parseFields(greenFunctionFields, values);
    checkInterval(parsed);
    const { numbers, functions, errors } = parsed;
    if (Object.keys(errors).length > 0) return { ok: false, errors };
    const { f, exact } = functions;
    const { a, b, c, d, w, r, n, eps, maxIter } = numbers;
    return {
      ok: true,
      prepared: {
        kind: "cauchy",
        run: () => greenFunction({ f, a, b, c, d, w, r, eps, n, maxIter }),
        exact: exact ? (t: number) => exact(t) : undefined,
        eps,
        boundaryValue: true,
      },
    };
  },
};

const STEP_TEX = "h = \\frac{1}{10},\\ n = 10";

const presets: readonly Preset[] = [
  {
    id: "example-cauchy",
    methodId: "12a",
    labelKey: "lab12.preset.example-cauchy",
    tex: STEP_TEX,
    values: cauchyExampleValues,
  },
  {
    id: "example-green",
    methodId: "12b",
    labelKey: "lab12.preset.example-green",
    tex: STEP_TEX,
    values: greenExampleValues,
  },
];

export const lab12: ReadyLab = {
  number: 12,
  slug: "green-function",
  status: "ready",
  titleKey: "lab12.title",
  topicKey: "lab12.topic",
  introKey: "lab12.intro",
  methods: [cauchyMethod, greenMethod],
  presets,
  comparisons: [
    {
      kind: "nodes",
      id: "example-cauchy",
      titleKey: "lab12.compare.example-cauchy",
      taskKey: "lab12.compare.example-cauchy.task",
      noteKey: "lab12.compare.example-cauchy.note",
      rows: [{ methodId: "12a", presetId: "example-cauchy" }],
    },
    {
      kind: "nodes",
      id: "example-green",
      titleKey: "lab12.compare.example-green",
      taskKey: "lab12.compare.example-green.task",
      noteKey: "lab12.compare.example-green.note",
      rows: [{ methodId: "12b", presetId: "example-green" }],
    },
  ],
};
