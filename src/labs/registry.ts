import { lab1 } from "./lab-1";
import { lab10 } from "./lab-10";
import { lab11 } from "./lab-11";
import { lab12 } from "./lab-12";
import { lab13 } from "./lab-13";
import { lab2 } from "./lab-2";
import { lab3 } from "./lab-3";
import { lab4 } from "./lab-4";
import { lab5 } from "./lab-5";
import { lab6 } from "./lab-6";
import { lab7 } from "./lab-7";
import { lab8 } from "./lab-8";
import { lab9 } from "./lab-9";
import type { ReadyLab } from "./types";

/** All 13 labs in course order. */
export const labs: readonly ReadyLab[] = [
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
  lab13,
];

export function findReadyLab(slug: string): ReadyLab | undefined {
  return labs.find((lab) => lab.slug === slug);
}
