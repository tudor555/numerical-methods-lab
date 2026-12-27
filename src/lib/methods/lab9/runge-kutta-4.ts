import type { CauchyStep } from "../cauchy";

/**
 * Lab 9a. Classic Runge–Kutta method of order 4 (Kutta). The K's include h, as the lab writes them:
 * K₁ = h f(xᵢ₋₁, yᵢ₋₁), K₂ = h f(xᵢ₋₁ + h/2, yᵢ₋₁ + K₁/2), K₃ = h f(xᵢ₋₁ + h/2, yᵢ₋₁ + K₂/2),
 * K₄ = h f(xᵢ₋₁ + h, yᵢ₋₁ + K₃), yᵢ = yᵢ₋₁ + (K₁ + 2K₂ + 2K₃ + K₄)/6.
 */
export const rungeKutta4: CauchyStep = (f, x, y, h) => {
  const K1 = h * f(x, y);
  const K2 = h * f(x + h / 2, y + K1 / 2);
  const K3 = h * f(x + h / 2, y + K2 / 2);
  const K4 = h * f(x + h, y + K3);
  return y + (K1 + 2 * K2 + 2 * K3 + K4) / 6;
};

/**
 * Lab 9b. Runge–Kutta method of order 4, 3/8 type: K₁ = f(xᵢ₋₁, yᵢ₋₁),
 * K₂ = f(xᵢ₋₁ + h/3, yᵢ₋₁ + (h/3)K₁), K₃ = f(xᵢ₋₁ + 2h/3, yᵢ₋₁ + h(−K₁/3 + K₂)),
 * K₄ = f(xᵢ₋₁ + h, yᵢ₋₁ + h(K₁ − K₂ + K₃)), yᵢ = yᵢ₋₁ + (h/8)(K₁ + 3K₂ + 3K₃ + K₄).
 */
export const threeEighths: CauchyStep = (f, x, y, h) => {
  const K1 = f(x, y);
  const K2 = f(x + h / 3, y + (h / 3) * K1);
  const K3 = f(x + (2 * h) / 3, y + h * (-K1 / 3 + K2));
  const K4 = f(x + h, y + h * (K1 - K2 + K3));
  return y + (h / 8) * (K1 + 3 * K2 + 3 * K3 + K4);
};
