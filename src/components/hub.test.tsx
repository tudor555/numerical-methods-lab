import { describe, expect, it } from "vitest";
import { count, elements, render, textOf } from "@/test/render";
import { Hub } from "./hub";

describe("Hub", () => {
  const cards = (lang: "en" | "ro") => elements(render(<Hub />, lang), "li");

  it("shows one card per lab, 13 in all", () => {
    expect(cards("en")).toHaveLength(13);
  });

  it("links Lab 1 to /labs/newton", () => {
    const [first] = cards("en");
    expect(first).toContain('href="/labs/newton"');
    expect(first).toContain('aria-label="Lab 1: Newton&#x27;s method and k-th roots. Open lab"');
    expect(first).not.toContain("Coming soon");
  });

  it("links Lab 2 to /labs/secant-steffensen", () => {
    const second = cards("en")[1];
    expect(second).toContain('href="/labs/secant-steffensen"');
    expect(second).toContain('aria-label="Lab 2: Secant and Steffensen methods. Open lab"');
    expect(second).not.toContain("Coming soon");
  });

  it("links Lab 3 to /labs/halley-chebyshev", () => {
    const third = cards("en")[2];
    expect(third).toContain('href="/labs/halley-chebyshev"');
    expect(third).toContain(
      'aria-label="Lab 3: Halley&#x27;s method and Chebyshev-type methods. Open lab"',
    );
    expect(textOf(third)).toContain("Generalizations of the tangent method");
    expect(third).not.toContain("Coming soon");
  });

  it("links Lab 4 to /labs/third-order", () => {
    const fourth = cards("en")[3];
    expect(fourth).toContain('href="/labs/third-order"');
    expect(fourth).toContain('aria-label="Lab 4: Third-order iterative methods. Open lab"');
    expect(textOf(fourth)).toContain("Combined tangent method and third-order square roots");
    expect(fourth).not.toContain("Coming soon");
  });

  it("links Lab 5 to /labs/newton-systems", () => {
    const fifth = cards("en")[4];
    expect(fifth).toContain('href="/labs/newton-systems"');
    expect(fifth).toContain('aria-label="Lab 5: Newton&#x27;s method for 2×2 systems. Open lab"');
    expect(textOf(fifth)).toContain("Newton and modified Newton for nonlinear systems");
    expect(fifth).not.toContain("Coming soon");
  });

  it("links Lab 6 to /labs/nonlinear-systems", () => {
    const sixth = cards("en")[5];
    expect(sixth).toContain('href="/labs/nonlinear-systems"');
    expect(sixth).toContain(
      'aria-label="Lab 6: Successive approximations and Gauss–Seidel. Open lab"',
    );
    expect(textOf(sixth)).toContain("Fixed-point iteration for 2-D and 3-D nonlinear systems");
    expect(sixth).not.toContain("Coming soon");
  });

  it("links Lab 7 to /labs/euler", () => {
    const seventh = cards("en")[6];
    expect(seventh).toContain('href="/labs/euler"');
    expect(seventh).toContain('aria-label="Lab 7: Euler-type methods. Open lab"');
    expect(textOf(seventh)).toContain("Euler, modified Euler and Euler–Heun for y′ = f(x, y)");
    expect(seventh).not.toContain("Coming soon");
  });

  it("links Lab 8 to /labs/runge-kutta-2-3", () => {
    const eighth = cards("en")[7];
    expect(eighth).toContain('href="/labs/runge-kutta-2-3"');
    expect(eighth).toContain('aria-label="Lab 8: Runge–Kutta methods of order 2 and 3. Open lab"');
    expect(textOf(eighth)).toContain("Heun, RK2, Runge–Simpson and Runge (1895)");
    expect(eighth).not.toContain("Coming soon");
  });

  it("links Lab 9 to /labs/runge-kutta-4", () => {
    const ninth = cards("en")[8];
    expect(ninth).toContain('href="/labs/runge-kutta-4"');
    expect(ninth).toContain('aria-label="Lab 9: Runge–Kutta methods of order 4. Open lab"');
    expect(textOf(ninth)).toContain("Classic RK4 and the 3/8 rule");
    expect(ninth).not.toContain("Coming soon");
  });

  it("links Lab 10 to /labs/picard", () => {
    const tenth = cards("en")[9];
    expect(tenth).toContain('href="/labs/picard"');
    expect(tenth).toContain(
      'aria-label="Lab 10: Successive approximations for the first-order Cauchy problem. Open lab"',
    );
    expect(textOf(tenth)).toContain("Picard iteration with the trapezoidal rule");
    expect(tenth).not.toContain("Coming soon");
  });

  it("links Lab 11 to /labs/boundary-value", () => {
    const eleventh = cards("en")[10];
    expect(eleventh).toContain('href="/labs/boundary-value"');
    expect(eleventh).toContain(
      'aria-label="Lab 11: Successive approximations for the second-order boundary-value problem. Open lab"',
    );
    expect(textOf(eleventh)).toContain("The trapezoidal rule between x(a) = α and x(b) = β");
    expect(eleventh).not.toContain("Coming soon");
  });

  it("links Lab 12 to /labs/green-function", () => {
    const twelfth = cards("en")[11];
    expect(twelfth).toContain('href="/labs/green-function"');
    expect(twelfth).toContain('aria-label="Lab 12: Green&#x27;s function method. Open lab"');
    expect(textOf(twelfth)).toContain(
      "Second-order Cauchy and fourth-order boundary-value problems",
    );
    expect(twelfth).not.toContain("Coming soon");
  });

  it("shows Lab 13 as coming soon, without a link", () => {
    const rest = cards("en").slice(12);
    expect(rest).toHaveLength(1);
    rest.forEach((card) => {
      expect(textOf(card)).toContain("Lab 13");
      expect(card).toContain("Coming soon");
      expect(card).toContain('aria-disabled="true"');
      expect(card).not.toContain("<a ");
    });
    expect(count(render(<Hub />), "href=")).toBe(12);
  });

  it("renders in Romanian", () => {
    const html = render(<Hub />, "ro");
    expect(html).toContain("Laborator de metode numerice");
    expect(textOf(html)).toContain("Laboratorul 1");
    expect(textOf(html)).toContain("Metoda tangentei și rădăcinile de ordinul k");
    expect(textOf(html)).toContain("Metoda secantei și metoda lui Steffensen");
    expect(textOf(html)).toContain("Metoda lui Halley și metode de tip Cebîșev");
    expect(textOf(html)).toContain("Generalizări ale metodei tangentei");
    expect(textOf(html)).toContain("Metode iterative de ordinul trei");
    expect(textOf(html)).toContain(
      "Metoda combinată a tangentei și calculul radicalilor cu metoda de ordinul 3",
    );
    expect(textOf(html)).toContain("Aproximații succesive și metoda Gauss–Seidel");
    expect(textOf(html)).toContain("Metode de tip Euler");
    expect(textOf(html)).toContain("Metode Runge–Kutta de ordinul 2 și 3");
    expect(textOf(html)).toContain("Metode Runge–Kutta de ordinul 4");
    expect(textOf(html)).toContain(
      "Metoda aproximațiilor succesive pentru problema Cauchy de ordinul întâi",
    );
    expect(textOf(html)).toContain(
      "Metoda aproximațiilor succesive pentru problema bilocală de ordinul doi",
    );
    expect(textOf(html)).toContain("Metoda funcției Green");
    expect(count(html, "În curând")).toBe(1);
    expect(html).not.toContain("Coming soon");
  });
});
