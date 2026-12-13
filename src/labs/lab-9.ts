import type { CauchyStep } from "@/lib/methods/cauchy";
import { rungeKutta4, threeEighths } from "@/lib/methods/lab9/runge-kutta-4";
import { NODES_TEX, prepareCauchy, stepTex } from "./cauchy-method";
import { heunMethod, rungeKutta2Method, rungeMethod, rungeSimpsonMethod } from "./lab-8";
import { cauchyFields } from "./shared-fields";
import type {
  ComparisonPreset,
  ExplanationBlock,
  FieldValues,
  MethodDefinition,
  Preset,
  ReadyLab,
} from "./types";

/** Ex. 1 and the 3/8 example: y′ = y + x, y(0) = 1 on [0, 1], h = 0.1, with y = 2eˣ − x − 1. */
const ex1Values: FieldValues = {
  x0: "0",
  y0: "1",
  T: "1",
  n: "10",
  f: "y + x",
  exact: "2 e^x - x - 1",
};

/** Ex. 2: y′ = 1/(1 + x²) − 2y², y(0) = 0 on [0, 4], h = 1/4, with y = x/(1 + x²). */
const ex2Values: FieldValues = {
  x0: "0",
  y0: "0",
  T: "4",
  n: "16",
  f: "1/(1 + x^2) - 2 y^2",
  exact: "x/(1 + x^2)",
};

/** The y′ = y + x tag: h = 1/10 with n = 10, the same in both languages. */
const EX1_TEX = stepTex(10, 10);

type MethodKey = "rk4" | "threeEighths";

const text = (key: MethodKey, part: "idea" | "steps" | "failure" | "chart"): ExplanationBlock => ({
  kind: "text",
  key: `lab9.method.${key}.${part}`,
});

function cauchyMethod(
  id: "9a" | "9b",
  key: MethodKey,
  formula: string,
  defaults: FieldValues,
  step: CauchyStep,
): MethodDefinition {
  return {
    id,
    tabKey: `lab9.method.${key}.tab`,
    titleKey: `lab9.method.${key}.title`,
    nameKey: `lab9.method.${key}.name`,
    explanation: [
      text(key, "idea"),
      { kind: "formula", tex: formula },
      text(key, "steps"),
      { kind: "formula", tex: NODES_TEX },
      text(key, "failure"),
      text(key, "chart"),
    ],
    fields: cauchyFields,
    defaults,
    prepare: prepareCauchy(step),
  };
}

const aligned = (...lines: string[]) => `\\begin{aligned} ${lines.join(" \\\\ ")} \\end{aligned}`;

export const rungeKutta4Method = cauchyMethod(
  "9a",
  "rk4",
  aligned(
    "K_1 &= h\\,f(x_{i-1}, y_{i-1})",
    "K_2 &= h\\,f\\left(x_{i-1} + \\tfrac{h}{2},\\ y_{i-1} + \\tfrac{K_1}{2}\\right)",
    "K_3 &= h\\,f\\left(x_{i-1} + \\tfrac{h}{2},\\ y_{i-1} + \\tfrac{K_2}{2}\\right)",
    "K_4 &= h\\,f(x_{i-1} + h,\\ y_{i-1} + K_3)",
    "y_i &= y_{i-1} + \\tfrac{1}{6}(K_1 + 2K_2 + 2K_3 + K_4)",
  ),
  ex1Values,
  rungeKutta4,
);

const threeEighthsMethod = cauchyMethod(
  "9b",
  "threeEighths",
  aligned(
    "K_1 &= f(x_{i-1}, y_{i-1})",
    "K_2 &= f\\left(x_{i-1} + \\tfrac{h}{3},\\ y_{i-1} + \\tfrac{h}{3}K_1\\right)",
    "K_3 &= f\\left(x_{i-1} + \\tfrac{2h}{3},\\ y_{i-1} + h\\left(-\\tfrac{K_1}{3} + K_2\\right)\\right)",
    "K_4 &= f\\big(x_{i-1} + h,\\ y_{i-1} + h(K_1 - K_2 + K_3)\\big)",
    "y_i &= y_{i-1} + \\tfrac{h}{8}(K_1 + 3K_2 + 3K_3 + K_4)",
  ),
  ex1Values,
  threeEighths,
);

const presets: readonly Preset[] = [
  { id: "ex1", methodId: "9a", labelKey: "lab9.preset.ex1", tex: EX1_TEX, values: ex1Values },
  {
    id: "ex2",
    methodId: "9a",
    labelKey: "lab9.preset.ex2",
    tex: stepTex(4, 16),
    values: ex2Values,
  },
  {
    id: "example",
    methodId: "9b",
    labelKey: "lab9.preset.example",
    tex: EX1_TEX,
    values: ex1Values,
  },
];

/** Lab 8's methods on y′ = y + x: the lab compares with them but does not ask to run them here. */
const lab8Rows = [
  { method: heunMethod, presetId: "example-heun" },
  { method: rungeKutta2Method, presetId: "example-rk2" },
  { method: rungeSimpsonMethod, presetId: "example-simpson" },
  { method: rungeMethod, presetId: "example-runge" },
];

const lab8Presets: readonly ComparisonPreset[] = lab8Rows.map(({ method, presetId }) => ({
  id: presetId,
  methodId: method.id,
  tex: EX1_TEX,
  values: ex1Values,
}));

/** Heun, RK of order 2, then the order-3 pair, in the lab's order. */
const lab8ComparisonRows = lab8Rows.map(({ method, presetId }) => ({
  methodId: method.id,
  presetId,
}));

export const lab9: ReadyLab = {
  number: 9,
  slug: "runge-kutta-4",
  status: "ready",
  titleKey: "lab9.title",
  topicKey: "lab9.topic",
  introKey: "lab9.intro",
  methods: [rungeKutta4Method, threeEighthsMethod],
  presets,
  comparisons: [
    {
      kind: "nodes",
      id: "ex1",
      titleKey: "lab9.compare.ex1",
      taskKey: "lab9.compare.ex1.task",
      noteKey: "lab9.compare.ex1.note",
      rows: [{ methodId: "9a", presetId: "ex1" }, ...lab8ComparisonRows],
    },
    {
      kind: "nodes",
      id: "ex2",
      titleKey: "lab9.compare.ex2",
      taskKey: "lab9.compare.ex2.task",
      noteKey: "lab9.compare.ex2.note",
      rows: [{ methodId: "9a", presetId: "ex2" }],
    },
    {
      kind: "nodes",
      id: "example",
      titleKey: "lab9.compare.example",
      taskKey: "lab9.compare.example.task",
      noteKey: "lab9.compare.example.note",
      rows: [
        { methodId: "9b", presetId: "example" },
        ...lab8ComparisonRows,
        { methodId: "9a", presetId: "ex1" },
      ],
    },
  ],
  comparisonOnly: {
    methods: lab8Rows.map(({ method }) => method),
    presets: lab8Presets,
  },
};
