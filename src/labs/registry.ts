import { lab1 } from "./lab-1";
import { lab10 } from "./lab-10";
import { lab11 } from "./lab-11";
import { lab12 } from "./lab-12";
import { lab2 } from "./lab-2";
import { lab3 } from "./lab-3";
import { lab4 } from "./lab-4";
import { lab5 } from "./lab-5";
import { lab6 } from "./lab-6";
import { lab7 } from "./lab-7";
import { lab8 } from "./lab-8";
import { lab9 } from "./lab-9";
import type { LabDefinition, ReadyLab } from "./types";

type PlannedNumber = 13;

const planned = <N extends PlannedNumber>(number: N, slug: string): LabDefinition => ({
  number,
  slug,
  status: "coming-soon",
  titleKey: `lab${number}.title`,
  topicKey: `lab${number}.topic`,
});

/** All 13 labs in course order. Labs that are not built yet are listed as "coming soon". */
export const labs: readonly LabDefinition[] = [
  lab1,
  lab2,
  lab3,
  lab4,
  lab5,
  lab6,
  lab7,
  lab8,
  lab9,
  lab10,
  lab11,
  lab12,
  planned(13, "finite-differences"),
];

export function findReadyLab(slug: string): ReadyLab | undefined {
  const lab = labs.find((l) => l.slug === slug);
  return lab?.status === "ready" ? lab : undefined;
}
