import { solveCauchy, type CauchyStep } from "@/lib/methods/cauchy";
import { heun, runge, rungeKutta2, rungeSimpson } from "@/lib/methods/lab8/runge-kutta";
import { parseFields } from "./fields";
import { eulerMethod, NODES_TEX, stepTex } from "./lab-7";
import { cauchyFields } from "./shared-fields";
import type {
  ComparisonPreset,
  ExplanationBlock,
  FieldValues,
  MethodDefinition,
  Preset,
  ReadyLab,
} from "./types";

/** Every numerical example: y′ = y + x, y(0) = 1 on [0, 1], h = 0.1, with y = 2eˣ − x − 1. */
const exampleValues: FieldValues = {
  x0: "0",
  y0: "1",
  T: "1",
  n: "10",
  f: "y + x",
  exact: "2 e^x - x - 1",
};

/** The examples' tag: h = 1/10 with n = 10, the same in both languages. */
const EXAMPLE_TEX = stepTex(10, 10);

type MethodKey = "heun" | "rk2" | "simpson" | "runge";

const text = (key: MethodKey, part: "idea" | "steps" | "failure" | "chart"): ExplanationBlock => ({
  kind: "text",
  key: `lab8.method.${key}.${part}`,
});

function cauchyMethod(
  id: "8a" | "8b" | "8c" | "8d",
  key: MethodKey,
  formula: string,
  step: CauchyStep,
): MethodDefinition {
  return {
    id,
    tabKey: `lab8.method.${key}.tab`,
    titleKey: `lab8.method.${key}.title`,
    nameKey: `lab8.method.${key}.name`,
    explanation: [
      text(key, "idea"),
      { kind: "formula", tex: formula },
      text(key, "steps"),
      { kind: "formula", tex: NODES_TEX },
      text(key, "failure"),
      text(key, "chart"),
    ],
    fields: cauchyFields,
    defaults: exampleValues,
    prepare(values) {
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
    },
  };
}

const K1_TEX = "K_1 &= f(x_{i-1}, y_{i-1})";
/** The midpoint slope 8c and 8d share. */
const MIDPOINT_K2_TEX =
  "K_2 &= f\\left(x_{i-1} + \\tfrac{h}{2},\\ y_{i-1} + \\tfrac{h K_1}{2}\\right)";
const aligned = (...lines: string[]) => `\\begin{aligned} ${lines.join(" \\\\ ")} \\end{aligned}`;

const heunMethod = cauchyMethod(
  "8a",
  "heun",
  aligned(
    K1_TEX,
    "K_2 &= f\\left(x_{i-1} + \\tfrac{2h}{3},\\ y_{i-1} + \\tfrac{2h}{3}K_1\\right)",
    "y_i &= y_{i-1} + \\tfrac{h}{4}(K_1 + 3K_2)",
  ),
  heun,
);

const rungeKutta2Method = cauchyMethod(
  "8b",
  "rk2",
  aligned(
    K1_TEX,
    "K_2 &= f\\left(x_{i-1} + \\tfrac{3h}{4},\\ y_{i-1} + \\tfrac{3h}{4}K_1\\right)",
    "y_i &= y_{i-1} + \\tfrac{h}{3}(K_1 + 2K_2)",
  ),
  rungeKutta2,
);

const rungeSimpsonMethod = cauchyMethod(
  "8c",
  "simpson",
  aligned(
    K1_TEX,
    MIDPOINT_K2_TEX,
    "K_3 &= f\\big(x_{i-1} + h,\\ y_{i-1} + h(2K_2 - K_1)\\big)",
    "y_i &= y_{i-1} + \\tfrac{h}{6}(K_1 + 4K_2 + K_3)",
  ),
  rungeSimpson,
);

const rungeMethod = cauchyMethod(
  "8d",
  "runge",
  aligned(
    K1_TEX,
    MIDPOINT_K2_TEX,
    "K_3 &= f(x_{i-1} + h,\\ y_{i-1} + h K_1)",
    "K_4 &= f(x_{i-1} + h,\\ y_{i-1} + h K_3)",
    "y_i &= y_{i-1} + \\tfrac{h}{6}(K_1 + 4K_2 + K_4)",
  ),
  runge,
);

const presets: readonly Preset[] = [
  {
    id: "example-heun",
    methodId: "8a",
    labelKey: "lab8.preset.exampleHeun",
    tex: EXAMPLE_TEX,
    values: exampleValues,
  },
  {
    id: "example-rk2",
    methodId: "8b",
    labelKey: "lab8.preset.exampleRk2",
    tex: EXAMPLE_TEX,
    values: exampleValues,
  },
  {
    id: "example-simpson",
    methodId: "8c",
    labelKey: "lab8.preset.exampleSimpson",
    tex: EXAMPLE_TEX,
    values: exampleValues,
  },
  {
    id: "example-runge",
    methodId: "8d",
    labelKey: "lab8.preset.exampleRunge",
    tex: EXAMPLE_TEX,
    values: exampleValues,
  },
];

/** Euler's method on the same problem: the lab compares with it but does not ask to run it here. */
const eulerPreset: ComparisonPreset = {
  id: "example-euler",
  methodId: eulerMethod.id,
  tex: EXAMPLE_TEX,
  values: exampleValues,
};

export const lab8: ReadyLab = {
  number: 8,
  slug: "runge-kutta-2-3",
  status: "ready",
  titleKey: "lab8.title",
  topicKey: "lab8.topic",
  introKey: "lab8.intro",
  methods: [heunMethod, rungeKutta2Method, rungeSimpsonMethod, rungeMethod],
  presets,
  comparisons: [
    {
      kind: "nodes",
      id: "order-2",
      titleKey: "lab8.compare.order2",
      taskKey: "lab8.compare.order2.task",
      noteKey: "lab8.compare.order2.note",
      rows: [
        { methodId: "8a", presetId: "example-heun" },
        { methodId: "8b", presetId: "example-rk2" },
        { methodId: "7a", presetId: "example-euler" },
      ],
    },
    {
      kind: "nodes",
      id: "order-3",
      titleKey: "lab8.compare.order3",
      taskKey: "lab8.compare.order3.task",
      noteKey: "lab8.compare.order3.note",
      rows: [
        { methodId: "8c", presetId: "example-simpson" },
        { methodId: "8d", presetId: "example-runge" },
        { methodId: "7a", presetId: "example-euler" },
        { methodId: "8a", presetId: "example-heun" },
        { methodId: "8b", presetId: "example-rk2" },
      ],
    },
  ],
  comparisonOnly: {
    methods: [eulerMethod],
    presets: [eulerPreset],
  },
};
