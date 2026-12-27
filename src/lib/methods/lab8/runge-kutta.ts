import type { CauchyStep } from "../cauchy";

/**
 * Lab 8a. Heun's method (1900): K₁ = f(xᵢ₋₁, yᵢ₋₁), K₂ = f(xᵢ₋₁ + 2h/3, yᵢ₋₁ + (2h/3)K₁),
 * yᵢ = yᵢ₋₁ + (h/4)(K₁ + 3K₂).
 */
export const heun: CauchyStep = (f, x, y, h) => {
  const K1 = f(x, y);
  const K2 = f(x + (2 * h) / 3, y + ((2 * h) / 3) * K1);
  return y + (h / 4) * (K1 + 3 * K2);
};

/**
 * Lab 8b. Runge–Kutta method of order 2: K₁ = f(xᵢ₋₁, yᵢ₋₁),
 * K₂ = f(xᵢ₋₁ + 3h/4, yᵢ₋₁ + (3h/4)K₁), yᵢ = yᵢ₋₁ + (h/3)(K₁ + 2K₂).
 */
export const rungeKutta2: CauchyStep = (f, x, y, h) => {
  const K1 = f(x, y);
  const K2 = f(x + (3 * h) / 4, y + ((3 * h) / 4) * K1);
  return y + (h / 3) * (K1 + 2 * K2);
};

/**
 * Lab 8c. Runge–Simpson method: K₁ = f(xᵢ₋₁, yᵢ₋₁), K₂ = f(xᵢ₋₁ + h/2, yᵢ₋₁ + hK₁/2),
 * K₃ = f(xᵢ₋₁ + h, yᵢ₋₁ + h(2K₂ − K₁)), yᵢ = yᵢ₋₁ + (h/6)(K₁ + 4K₂ + K₃).
 */
export const rungeSimpson: CauchyStep = (f, x, y, h) => {
  const K1 = f(x, y);
  const K2 = f(x + h / 2, y + (h * K1) / 2);
  const K3 = f(x + h, y + h * (2 * K2 - K1));
  return y + (h / 6) * (K1 + 4 * K2 + K3);
};

/**
 * Lab 8d. Runge's method (1895): K₁ and K₂ as in 8c, K₃ = f(xᵢ₋₁ + h, yᵢ₋₁ + hK₁),
 * K₄ = f(xᵢ₋₁ + h, yᵢ₋₁ + hK₃), yᵢ = yᵢ₋₁ + (h/6)(K₁ + 4K₂ + K₄).
 */
export const runge: CauchyStep = (f, x, y, h) => {
  const K1 = f(x, y);
  const K2 = f(x + h / 2, y + (h * K1) / 2);
  const K3 = f(x + h, y + h * K1);
  const K4 = f(x + h, y + h * K3);
  return y + (h / 6) * (K1 + 4 * K2 + K4);
};
