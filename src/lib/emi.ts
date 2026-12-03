export const EMI_MIN_ELIGIBLE_PRICE = 1500;

export interface EmiPlan {
  months: number;
  annualRate: number;
  monthlyEmi: number;
  totalInterest: number;
  totalPayable: number;
  isNoCost: boolean;
  label: string;
}

export function isProductEmiEligible(
  price: number,
  emiEnabled?: boolean | null,
  noCostEmi?: boolean | null
): boolean {
  if (emiEnabled === false) return false;
  if (noCostEmi === true && price > 0) return true;
  return Number(price) >= EMI_MIN_ELIGIBLE_PRICE;
}

export function getAvailableTenures(principal: number): number[] {
  if (principal >= 15000) {
    return [3, 6, 9, 12, 18, 24];
  }
  return [3, 6, 9, 12];
}

export function calculateEmiPlan(
  principal: number,
  months: number,
  annualRate = 15,
  noCost = false
): EmiPlan {
  const cleanPrincipal = Math.max(0, Number(principal) || 0);
  const cleanMonths = Math.max(1, Math.round(months));
  const effectiveRate = noCost ? 0 : Math.max(0, Number(annualRate) || 0);

  if (cleanPrincipal <= 0) {
    return {
      months: cleanMonths,
      annualRate: effectiveRate,
      monthlyEmi: 0,
      totalInterest: 0,
      totalPayable: 0,
      isNoCost: effectiveRate === 0,
      label: `${cleanMonths} Months EMI`,
    };
  }

  let monthlyEmi = 0;
  let totalPayable = cleanPrincipal;
  let totalInterest = 0;

  if (effectiveRate === 0) {
    monthlyEmi = Math.round(cleanPrincipal / cleanMonths);
    totalPayable = cleanPrincipal;
    totalInterest = 0;
  } else {
    const monthlyRate = effectiveRate / 12 / 100;
    const factor = Math.pow(1 + monthlyRate, cleanMonths);
    const rawEmi = (cleanPrincipal * monthlyRate * factor) / (factor - 1);
    monthlyEmi = Math.round(rawEmi);
    totalPayable = monthlyEmi * cleanMonths;
    totalInterest = Math.max(0, totalPayable - cleanPrincipal);
  }

  const label =
    effectiveRate === 0
      ? `${cleanMonths} Months No Cost EMI (0% p.a.)`
      : `${cleanMonths} Months EMI @ ${effectiveRate}% p.a.`;

  return {
    months: cleanMonths,
    annualRate: effectiveRate,
    monthlyEmi,
    totalInterest,
    totalPayable,
    isNoCost: effectiveRate === 0,
    label,
  };
}

export function getEmiPlansForAmount(
  principal: number,
  annualRate = 15,
  noCost = false
): EmiPlan[] {
  const tenures = getAvailableTenures(principal);
  return tenures.map((m) => calculateEmiPlan(principal, m, annualRate, noCost));
}

export function getLowestMonthlyEmi(
  principal: number,
  annualRate = 15,
  noCost = false
): EmiPlan {
  const plans = getEmiPlansForAmount(principal, annualRate, noCost);
  return plans[plans.length - 1];
}
