import { beforeEach, describe, expect, it, vi } from "vitest";
import { LANG_COOKIE } from "@/i18n/config";
import { render, textOf } from "@/test/render";
import LabRoute, { generateMetadata } from "./page";

const cookieJar = vi.hoisted(() => new Map<string, string>());

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => {
      const value = cookieJar.get(name);
      return value === undefined ? undefined : { name, value };
    },
  }),
}));

vi.mock("next/navigation", () => ({
  notFound: vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
}));

vi.mock("@/components/lab/plotly-chart", () => ({
  PlotlyChart: ({ title }: { title: string }) => <figure>{title}</figure>,
}));

const props = (slug: string) => ({ params: Promise.resolve({ slug }) });

beforeEach(() => {
  cookieJar.clear();
});

describe("/labs/[slug]", () => {
  it.each([
    ["newton", "Newton's method and k-th roots"],
    ["secant-steffensen", "Secant and Steffensen methods"],
    ["halley-chebyshev", "Halley's method and Chebyshev-type methods"],
    ["third-order", "Third-order iterative methods"],
  ])("renders the lab page for the ready lab /labs/%s", async (slug, title) => {
    const element = await LabRoute(props(slug));
    const html = render(element);
    expect(textOf(html)).toContain(title);
    expect(html).toContain('id="field-f"');
  });

  it("renders the lab page for the ready 2×2 systems lab /labs/newton-systems", async () => {
    const html = render(await LabRoute(props("newton-systems")));
    expect(textOf(html)).toContain("Newton's method for 2×2 systems");
    expect(html).toContain('id="field-F"');
    expect(html).toContain('id="field-y0"');
  });

  it("renders the lab page for the ready fixed-point systems lab /labs/nonlinear-systems", async () => {
    const html = render(await LabRoute(props("nonlinear-systems")));
    expect(textOf(html)).toContain("Successive approximations and Gauss–Seidel");
    expect(html).toContain('id="field-F"');
    expect(html).toContain('id="field-y0"');
  });

  it("renders the lab page for the ready Cauchy-problem lab /labs/euler", async () => {
    const html = render(await LabRoute(props("euler")));
    expect(textOf(html)).toContain("Euler-type methods");
    expect(html).toContain('id="field-f"');
    expect(html).toContain('id="field-exact"');
  });

  it("renders the lab page for the ready Runge–Kutta lab /labs/runge-kutta-2-3", async () => {
    const html = render(await LabRoute(props("runge-kutta-2-3")));
    expect(textOf(html)).toContain("Runge–Kutta methods of order 2 and 3");
    expect(html).toContain('id="field-f"');
    expect(html).toContain('id="field-exact"');
  });

  it("renders the lab page for the ready order-4 Runge–Kutta lab /labs/runge-kutta-4", async () => {
    const html = render(await LabRoute(props("runge-kutta-4")));
    expect(textOf(html)).toContain("Runge–Kutta methods of order 4");
    expect(html).toContain('id="field-f"');
    expect(html).toContain('id="field-exact"');
  });

  it("renders the lab page for the ready successive-approximations lab /labs/picard", async () => {
    const html = render(await LabRoute(props("picard")));
    expect(textOf(html)).toContain("Successive approximations for the first-order Cauchy problem");
    expect(html).toContain('id="field-eps"');
    expect(html).toContain('id="field-maxIter"');
    expect(html).toContain('id="field-exact"');
  });

  it("renders the lab page for the ready boundary-value lab /labs/boundary-value", async () => {
    const html = render(await LabRoute(props("boundary-value")));
    expect(textOf(html)).toContain(
      "Successive approximations for the second-order boundary-value problem",
    );
    expect(html).toContain('id="field-alpha"');
    expect(html).toContain('id="field-beta"');
    expect(html).toContain('id="field-maxIter"');
    expect(html).toContain('id="field-exact"');
  });

  it("renders the lab page for the ready Green's function lab /labs/green-function", async () => {
    const html = render(await LabRoute(props("green-function")));
    expect(textOf(html)).toContain("Successive approximations for the second-order Cauchy problem");
    expect(textOf(html)).toContain("12b · Green's function");
    expect(html).toContain('id="field-dy0"');
    expect(html).toContain('id="field-maxIter"');
    expect(html).toContain('id="field-exact"');
  });

  it("renders the lab page for the ready finite-differences lab /labs/finite-differences", async () => {
    const html = render(await LabRoute(props("finite-differences")));
    expect(textOf(html)).toContain(
      "Finite differences for the linear second-order boundary-value problem",
    );
    expect(html).toContain('id="field-r"');
    expect(html).toContain('id="field-exact"');
    expect(html).not.toContain('id="field-eps"');
  });

  it("calls notFound() for an unknown slug", async () => {
    const { notFound } = await import("next/navigation");
    vi.mocked(notFound).mockClear();
    await expect(LabRoute(props("nope"))).rejects.toThrow("NEXT_NOT_FOUND");
    expect(notFound).toHaveBeenCalledTimes(1);
  });
});

describe("/labs/[slug] metadata", () => {
  it("is in English by default", async () => {
    await expect(generateMetadata(props("newton"))).resolves.toEqual({
      title: "Lab 1: Newton's method and k-th roots",
      description: "Tangent method, k-th root of c, successive approximations",
    });
  });

  it("names Lab 2 in its metadata", async () => {
    await expect(generateMetadata(props("secant-steffensen"))).resolves.toEqual({
      title: "Lab 2: Secant and Steffensen methods",
      description: "Derivative-free methods for f(x) = 0",
    });
  });

  it("names Lab 3 in its metadata, in both languages", async () => {
    await expect(generateMetadata(props("halley-chebyshev"))).resolves.toEqual({
      title: "Lab 3: Halley's method and Chebyshev-type methods",
      description: "Generalizations of the tangent method",
    });
    cookieJar.set(LANG_COOKIE, "ro");
    await expect(generateMetadata(props("halley-chebyshev"))).resolves.toEqual({
      title: "Laboratorul 3: Metoda lui Halley și metode de tip Cebîșev",
      description: "Generalizări ale metodei tangentei",
    });
  });

  it("names Lab 4 in its metadata, in both languages", async () => {
    await expect(generateMetadata(props("third-order"))).resolves.toEqual({
      title: "Lab 4: Third-order iterative methods",
      description: "Combined tangent method and third-order square roots",
    });
    cookieJar.set(LANG_COOKIE, "ro");
    await expect(generateMetadata(props("third-order"))).resolves.toEqual({
      title: "Laboratorul 4: Metode iterative de ordinul trei",
      description: "Metoda combinată a tangentei și calculul radicalilor cu metoda de ordinul 3",
    });
  });

  it("names Lab 6 in its metadata, in both languages", async () => {
    await expect(generateMetadata(props("nonlinear-systems"))).resolves.toEqual({
      title: "Lab 6: Successive approximations and Gauss–Seidel",
      description: "Fixed-point iteration for 2-D and 3-D nonlinear systems",
    });
    cookieJar.set(LANG_COOKIE, "ro");
    await expect(generateMetadata(props("nonlinear-systems"))).resolves.toEqual({
      title: "Laboratorul 6: Aproximații succesive și metoda Gauss–Seidel",
      description: "Sisteme neliniare cu două și trei necunoscute",
    });
  });

  it("names Lab 7 in its metadata, in both languages", async () => {
    await expect(generateMetadata(props("euler"))).resolves.toEqual({
      title: "Lab 7: Euler-type methods",
      description: "Euler, modified Euler and Euler–Heun for y′ = f(x, y)",
    });
    cookieJar.set(LANG_COOKIE, "ro");
    await expect(generateMetadata(props("euler"))).resolves.toEqual({
      title: "Laboratorul 7: Metode de tip Euler",
      description: "Metoda lui Euler, Euler modificată și Euler–Heun pentru y′ = f(x, y)",
    });
  });

  it("names Lab 8 in its metadata, in both languages", async () => {
    await expect(generateMetadata(props("runge-kutta-2-3"))).resolves.toEqual({
      title: "Lab 8: Runge–Kutta methods of order 2 and 3",
      description: "Heun, RK2, Runge–Simpson and Runge (1895)",
    });
    cookieJar.set(LANG_COOKIE, "ro");
    await expect(generateMetadata(props("runge-kutta-2-3"))).resolves.toEqual({
      title: "Laboratorul 8: Metode Runge–Kutta de ordinul 2 și 3",
      description: "Metoda lui Heun, RK2, Runge–Simpson și Runge (1895)",
    });
  });

  it("names Lab 9 in its metadata, in both languages", async () => {
    await expect(generateMetadata(props("runge-kutta-4"))).resolves.toEqual({
      title: "Lab 9: Runge–Kutta methods of order 4",
      description: "Classic RK4 and the 3/8 rule",
    });
    cookieJar.set(LANG_COOKIE, "ro");
    await expect(generateMetadata(props("runge-kutta-4"))).resolves.toEqual({
      title: "Laboratorul 9: Metode Runge–Kutta de ordinul 4",
      description: "Metoda Runge–Kutta clasică și regula 3/8",
    });
  });

  it("names Lab 13 in its metadata, in both languages", async () => {
    await expect(generateMetadata(props("finite-differences"))).resolves.toEqual({
      title: "Lab 13: Finite differences",
      description: "Linear second-order boundary-value problems, Thomas algorithm",
    });
    cookieJar.set(LANG_COOKIE, "ro");
    await expect(generateMetadata(props("finite-differences"))).resolves.toEqual({
      title: "Laboratorul 13: Metoda diferențelor finite",
      description: "Probleme bilocale liniare de ordinul doi și algoritmul lui Thomas",
    });
  });

  it("is in Romanian when the language cookie is ro", async () => {
    cookieJar.set(LANG_COOKIE, "ro");
    await expect(generateMetadata(props("newton"))).resolves.toEqual({
      title: "Laboratorul 1: Metoda tangentei și rădăcinile de ordinul k",
      description: "Metoda lui Newton, rădăcini de ordinul k, aproximații succesive",
    });
  });

  it("is empty for a slug that is not a ready lab", async () => {
    await expect(generateMetadata(props("nope"))).resolves.toEqual({});
  });
});
