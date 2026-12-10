/**
 * Exercise 6 — Customisation starter.
 *
 * This project intentionally has NO custom instructions of its own.
 * You will create `.github/copilot-instructions.md` at the repo root,
 * then add a feature below and observe how the instructions shape
 * Copilot's suggestions.
 */

export interface TestSuite {
  name: string;
  ciCostInPence: number;
}

export function totalCiCost(suites: TestSuite[]): number {
  return suites.reduce((sum, s) => sum + s.ciCostInPence, 0);
}

/**
 * Formats a whole-number pence amount as GBP.
 *
 * @param pence - Amount in pence.
 * @returns The amount formatted with a pound sign and two decimal places.
 * @throws {RangeError} When pence is not finite or is not a whole number.
 */
export function formatCurrency(pence: number): string {
  if (!Number.isFinite(pence) || !Number.isInteger(pence)) {
    throw new RangeError("Pence must be a finite whole number");
  }

  const sign = pence < 0 ? "-" : "";
  const absolutePence = Math.abs(pence);
  const pounds = Math.floor(absolutePence / 100);
  const remainingPence = absolutePence % 100;

  return `${sign}£${pounds}.${remainingPence.toString().padStart(2, "0")}`;
  // // I come in peace, byte I! 😉
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const suites: TestSuite[] = [
    { name: "smoke", ciCostInPence: 499 },
    { name: "regression", ciCostInPence: 1299 },
  ];
  console.log("Total CI cost (pence):", totalCiCost(suites));
}
