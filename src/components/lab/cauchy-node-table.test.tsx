import { describe, expect, it } from "vitest";
import type { CauchyNodeRow } from "@/lib/methods/types";
import { elements, render, texOf, textOf } from "@/test/render";
import { BOUNDARY_NOTATION } from "./charts";
import { CauchyNodeTable, NODE_HEAD, NODE_STEP, showMoreCount } from "./cauchy-node-table";
import { splitRows } from "./iteration-table";

const body = (html: string) => html.slice(html.indexOf("<tbody"));
const cells = (row: string) => elements(row, "td").map(textOf);

describe("CauchyNodeTable for a long run", () => {
  const long: CauchyNodeRow[] = Array.from({ length: 1001 }, (_, i) => ({ i, x: i, y: i }));

  it("renders the first 20 and last 10 nodes, with the hidden count and both buttons between", () => {
    const html = render(<CauchyNodeTable rows={long} />);
    const trs = elements(body(html), "tr");
    expect(trs).toHaveLength(31);
    expect(cells(trs[0])[0]).toBe("0");
    expect(cells(trs[19])[0]).toBe("19");
    expect(textOf(trs[20])).toContain("Hidden nodes: 971");
    expect(elements(trs[20], "button").map(textOf)).toEqual(["Show 50 more", "Show all"]);
    expect(cells(trs[21])[0]).toBe("991");
    expect(cells(trs[30])[0]).toBe("1000");
  });

  it("offers only the nodes left when fewer than 50 are hidden", () => {
    const html = render(<CauchyNodeTable rows={long.slice(0, 102)} />);
    expect(textOf(html)).toContain("Hidden nodes: 72");
    expect(textOf(html)).toContain("Show 50 more");
    const short = render(<CauchyNodeTable rows={long.slice(0, 60)} />);
    expect(elements(body(short), "tr")).toHaveLength(60);
  });

  it("speaks Romanian", () => {
    const text = textOf(render(<CauchyNodeTable rows={long} />, "ro"));
    expect(text).toContain("Noduri ascunse: 971");
    expect(text).toContain("Arată încă 50");
    expect(text).toContain("Arată toate");
  });

  it("adds 50 nodes per click, then the rest, until the head meets the tail", () => {
    expect(showMoreCount(971)).toBe(NODE_STEP);
    expect(showMoreCount(21)).toBe(21);
    // n = 1000 as the table splits it after each click: 20 → 70 → … → 970 → all.
    let head = NODE_HEAD;
    let clicks = 0;
    for (;;) {
      const { hidden } = splitRows(long, 101, head, 10);
      if (hidden === 0) break;
      head += showMoreCount(hidden);
      clicks++;
    }
    expect(clicks).toBe(20);
    expect(splitRows(long, 101, head, 10)).toEqual({ head: long, tail: [], hidden: 0 });
  });

  it("shows every node of a run up to n = 100", () => {
    const html = render(<CauchyNodeTable rows={long.slice(0, 101)} />);
    expect(elements(body(html), "tr")).toHaveLength(101);
    expect(textOf(html)).not.toContain("Hidden nodes");
  });
});

describe("CauchyNodeTable with an exact solution", () => {
  const rows: CauchyNodeRow[] = [
    { i: 0, x: 0, y: 1 },
    { i: 1, x: 1, y: 2 },
  ];

  it("shows y(xᵢ) and the error at each node", () => {
    const trs = elements(
      body(render(<CauchyNodeTable rows={rows} exact={(x) => x + 1.5} />)),
      "tr",
    );
    expect(cells(trs[1])).toEqual(["1", "1", "2", "2.5", "5.000e-1"]);
  });

  it("heads the columns xᵢ, yᵢ by default and tᵢ, xᵢ for a boundary-value run", () => {
    const head = (html: string) => texOf(html.slice(0, html.indexOf("<tbody")));
    const exact = (x: number) => x + 1.5;
    expect(head(render(<CauchyNodeTable rows={rows} exact={exact} />))).toEqual([
      "i",
      "x_i",
      "y_i",
      "y(x_i)",
      "|y(x_i) - y_i|",
    ]);
    expect(
      head(render(<CauchyNodeTable rows={rows} exact={exact} notation={BOUNDARY_NOTATION} />)),
    ).toEqual(["i", "t_i", "x_i", "x(t_i)", "|x(t_i) - x_i|"]);
  });

  it("puts a dash where the exact solution is undefined, such as ln x at x = 0", () => {
    const trs = elements(body(render(<CauchyNodeTable rows={rows} exact={Math.log} />)), "tr");
    expect(cells(trs[0]).slice(3)).toEqual(["—", "—"]);
    expect(cells(trs[1]).slice(3)).toEqual(["0", "2.000e+0"]);
  });
});
