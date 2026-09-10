export type AffordabilityInputs = {
  propertyPrice: number;
  downPayment: number;
  annualRate: number;
  years: number;
  monthlyIncome: number;
  coApplicantIncome: number;
  existingEmis: number;
};

export function monthlyEmi(
  principal: number,
  annualRate: number,
  years: number,
) {
  if (principal <= 0 || years <= 0) return 0;
  const months = years * 12;
  const monthlyRate = annualRate / 1200;
  if (monthlyRate === 0) return principal / months;
  const growth = Math.pow(1 + monthlyRate, months);
  return (principal * monthlyRate * growth) / (growth - 1);
}

export function maximumLoanFromEmi(
  emi: number,
  annualRate: number,
  years: number,
) {
  if (emi <= 0 || years <= 0) return 0;
  const months = years * 12;
  const monthlyRate = annualRate / 1200;
  if (monthlyRate === 0) return emi * months;
  const growth = Math.pow(1 + monthlyRate, months);
  return emi * ((growth - 1) / (monthlyRate * growth));
}

export function calculateAffordability(input: AffordabilityInputs) {
  const loanAmount = Math.max(0, input.propertyPrice - input.downPayment);
  const emi = monthlyEmi(loanAmount, input.annualRate, input.years);
  const combinedIncome = input.monthlyIncome + input.coApplicantIncome;
  const safeTotalEmi = combinedIncome * 0.35;
  const availableEmi = Math.max(0, safeTotalEmi - input.existingEmis);
  const debtRatio =
    combinedIncome > 0
      ? ((emi + input.existingEmis) / combinedIncome) * 100
      : 100;
  const maximumLoan = maximumLoanFromEmi(
    availableEmi,
    input.annualRate,
    input.years,
  );
  const stressedEmi = monthlyEmi(loanAmount, input.annualRate + 2, input.years);
  const totalPayment = emi * input.years * 12;
  const totalInterest = Math.max(0, totalPayment - loanAmount);
  const status: 'comfortable' | 'tight' | 'high-risk' =
    debtRatio <= 35 ? 'comfortable' : debtRatio <= 45 ? 'tight' : 'high-risk';
  return {
    loanAmount,
    emi,
    combinedIncome,
    safeTotalEmi,
    availableEmi,
    debtRatio,
    maximumLoan,
    stressedEmi,
    totalPayment,
    totalInterest,
    status,
  };
}

export function yearlyAmortization(
  principal: number,
  annualRate: number,
  years: number,
) {
  const emi = monthlyEmi(principal, annualRate, years);
  const monthlyRate = annualRate / 1200;
  let balance = principal;
  const rows: {
    year: string;
    principal: number;
    interest: number;
    balance: number;
  }[] = [];
  for (let year = 1; year <= years; year += 1) {
    let principalPaid = 0;
    let interestPaid = 0;
    for (let month = 0; month < 12 && balance > 0; month += 1) {
      const interest = balance * monthlyRate;
      const paid = Math.min(balance, Math.max(0, emi - interest));
      interestPaid += interest;
      principalPaid += paid;
      balance = Math.max(0, balance - paid);
    }
    rows.push({
      year: `Year ${year}`,
      principal: Math.round(principalPaid),
      interest: Math.round(interestPaid),
      balance: Math.round(balance),
    });
  }
  return rows;
}

export const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});
