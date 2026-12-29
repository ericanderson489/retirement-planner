export interface YearlyProjection {
  year: number;
  balance: number;
}

/**
 * Simple end-of-year projection model.
 * Grows balance by annual return, then subtracts inflation-adjusted annual withdrawal.
 * Educational only — does not model taxes, RMDs, or sequence risk.
 */
export function projectPortfolio(
  initialBalance: number,
  annualReturn: number,
  inflation: number,
  monthlyWithdrawal: number,
  years: number
): YearlyProjection[] {
  if (initialBalance <= 0 || years < 1) {
    return [{ year: 0, balance: Math.max(0, initialBalance) }];
  }

  const clampedYears = Math.min(Math.max(years, 1), 50);
  const clampedWD = Math.max(0, monthlyWithdrawal);
  const safeReturn = Math.max(-0.5, Math.min(0.3, annualReturn));
  const safeInflation = Math.max(0, Math.min(0.1, inflation));

  const results: YearlyProjection[] = [{ year: 0, balance: initialBalance }];
  let current = initialBalance;
  const annualBase = clampedWD * 12;

  for (let year = 1; year <= clampedYears; year++) {
    current *= 1 + safeReturn;
    const adjustedWD = annualBase * Math.pow(1 + safeInflation, year - 1);
    current = Math.max(0, current - adjustedWD);
    results.push({ year, balance: Math.round(current * 100) / 100 });
    if (current <= 0) break;
  }

  return results;
}

export function fourPercentMonthly(balance: number): number {
  return (Math.max(0, balance) * 0.04) / 12;
}
