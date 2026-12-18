export interface EmiBreakdown {
  monthlyEmi: number;
  loanAmountLakhs: number;
  totalInterestLakhs: number;
  totalPayableLakhs: number;
}

export function calculateIndianHomeLoanEmi(
  totalPriceLakhs: number,
  downPaymentPercent: number,
  annualInterestRate: number,
  tenureYears: number
): EmiBreakdown {
  const principal = Math.max(0, totalPriceLakhs * 100000 * (1 - downPaymentPercent / 100));
  const monthlyRate = annualInterestRate / 12 / 100;
  const n = Math.max(1, tenureYears * 12);

  if (principal === 0 || monthlyRate === 0) {
    return {
      monthlyEmi: Math.round(principal / n),
      loanAmountLakhs: Number((principal / 100000).toFixed(2)),
      totalInterestLakhs: 0,
      totalPayableLakhs: Number((principal / 100000).toFixed(2))
    };
  }

  const factor = Math.pow(1 + monthlyRate, n);
  const emi = (principal * monthlyRate * factor) / (factor - 1);
  const totalPayable = emi * n;
  const totalInterest = totalPayable - principal;

  return {
    monthlyEmi: Math.round(emi),
    loanAmountLakhs: Number((principal / 100000).toFixed(2)),
    totalInterestLakhs: Number((totalInterest / 100000).toFixed(2)),
    totalPayableLakhs: Number((totalPayable / 100000).toFixed(2))
  };
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(amount);
}
