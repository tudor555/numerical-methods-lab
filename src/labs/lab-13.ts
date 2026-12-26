import { finiteDifferences } from "@/lib/methods/lab13/finite-differences";
import { parseFields } from "./fields";
import { checkInterval, finiteDifferenceFields } from "./shared-fields";
import type { ExplanationBlock, FieldValues, MethodDefinition, Preset, ReadyLab } from "./types";

/** The example: −x″ + x = 2e⁻ᵗcos t + e⁻ᵗsin t, x(0) = x(π) = 0, n = 10, with x = e⁻ᵗsin t. */
const exampleValues: FieldValues = {
  a: "0",
  b: "pi",
  n: "10",
  r: "1",
  f: "2 e^(-t) cos(t) + e^(-t) sin(t)",
  exact: "e^(-t) sin(t)",
};

const text = (
  part: "idea" | "elimination" | "substitution" | "failure" | "chart",
): ExplanationBlock => ({
  kind: "text",
  key: `lab13.method.differences.${part}`,
});

const gathered = (...lines: string[]) =>
  `\\begin{gathered} ${lines.join(" \\\\[8pt] ")} \\end{gathered}`;

/** The lab's two-letter names rrᵢ and ffᵢ, set as one symbol each. */
const RR = "\\mathit{rr}";
const FF = "\\mathit{ff}";

const SYSTEM_TEX = gathered(
  "h = \\frac{b - a}{n}, \\quad z = -1, \\quad t_i = a + i\\,h",
  `${RR}_i = r(t_i)\\,h^2, \\quad ${FF}_i = f(t_i)\\,h^2, \\quad y_i = 2 + ${RR}_i`,
  `z\\,v_{i-1} + y_i\\,v_i + z\\,v_{i+1} = ${FF}_i, \\quad i = 1, \\dots, n - 1`,
);

const ELIMINATION_TEX = gathered(
  `w_1 = y_1, \\quad u_1 = \\frac{z}{y_1}, \\quad p_1 = \\frac{${FF}_1}{y_1}`,
  "w_i = y_i - u_{i-1}\\,z, \\quad i = 2, \\dots, n - 1",
  "u_i = \\frac{z}{w_i}, \\quad i = 2, \\dots, n - 2",
  `p_i = \\frac{${FF}_i - z\\,p_{i-1}}{w_i}, \\quad i = 2, \\dots, n - 1`,
);

const SUBSTITUTION_TEX = gathered(
  "v_0 = v_n = 0, \\quad v_{n-1} = p_{n-1}",
  "v_i = p_i - u_i\\,v_{i+1}, \\quad i = n - 2, \\dots, 1",
);

const differencesMethod: MethodDefinition = {
  id: "13",
  tabKey: "lab13.method.differences.tab",
  titleKey: "lab13.method.differences.title",
  nameKey: "lab13.method.differences.name",
  explanation: [
    text("idea"),
    { kind: "formula", tex: SYSTEM_TEX },
    text("elimination"),
    { kind: "formula", tex: ELIMINATION_TEX },
    text("substitution"),
    { kind: "formula", tex: SUBSTITUTION_TEX },
    text("failure"),
    text("chart"),
  ],
  fields: finiteDifferenceFields,
  defaults: exampleValues,
  prepare: (values) => {
    const parsed = parseFields(finiteDifferenceFields, values);
    checkInterval(parsed);
    const { numbers, functions, errors } = parsed;
    if (Object.keys(errors).length > 0) return { ok: false, errors };
    const { r, f, exact } = functions;
    const { a, b, n } = numbers;
    return {
      ok: true,
      prepared: {
        kind: "cauchy",
        run: () => finiteDifferences({ r, f, a, b, n }),
        exact: exact ? (t: number) => exact(t) : undefined,
        boundaryValue: true,
      },
    };
  },
};

const presets: readonly Preset[] = [
  {
    id: "example",
    methodId: "13",
    labelKey: "lab13.preset.example",
    tex: "h = \\frac{\\pi}{10},\\ n = 10",
    values: exampleValues,
  },
];

export const lab13: ReadyLab = {
  number: 13,
  slug: "finite-differences",
  status: "ready",
  titleKey: "lab13.title",
  topicKey: "lab13.topic",
  introKey: "lab13.intro",
  methods: [differencesMethod],
  presets,
  comparisons: [
    {
      kind: "nodes",
      id: "example",
      titleKey: "lab13.compare.example",
      taskKey: "lab13.compare.example.task",
      noteKey: "lab13.compare.example.note",
      rows: [{ methodId: "13", presetId: "example" }],
    },
  ],
};
