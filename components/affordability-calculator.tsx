'use client';

import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  BadgeCheck,
  Gauge,
  Info,
  ShieldCheck,
  TrendingUp,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  calculateAffordability,
  inr,
  monthlyEmi,
  yearlyAmortization,
} from '@/lib/finance';

const statusCopy = {
  comfortable: {
    title: 'Comfortable fit',
    note: 'Your estimated total EMIs stay within 35% of household income.',
    icon: BadgeCheck,
  },
  tight: {
    title: 'Possible, but tight',
    note: 'This may leave less room for savings and unexpected costs.',
    icon: Gauge,
  },
  'high-risk': {
    title: 'Above your safe range',
    note: 'Consider a larger down payment, lower price or co-applicant.',
    icon: AlertTriangle,
  },
};

const compactCurrency = (value: number) =>
  value >= 10000000
    ? `₹${(value / 10000000).toFixed(1)}Cr`
    : value >= 100000
      ? `₹${(value / 100000).toFixed(1)}L`
      : `₹${Math.round(value / 1000)}K`;
const sliderNumber = (value: number | readonly number[], fallback: number) =>
  typeof value === 'number' ? value : (value[0] ?? fallback);

export function AffordabilityCalculator({
  initialPrice = 95,
}: {
  initialPrice?: number;
}) {
  const [priceLakh, setPriceLakh] = useState(initialPrice);
  const [downPercent, setDownPercent] = useState(20);
  const [rate, setRate] = useState(8.25);
  const [years, setYears] = useState(20);
  const [salary, setSalary] = useState(150000);
  const [existingEmis, setExistingEmis] = useState(12000);
  const [hasCoApplicant, setHasCoApplicant] = useState(false);
  const [coIncome, setCoIncome] = useState(60000);

  const price = priceLakh * 100000;
  const downPayment = (price * downPercent) / 100;
  const result = calculateAffordability({
    propertyPrice: price,
    downPayment,
    annualRate: rate,
    years,
    monthlyIncome: salary,
    coApplicantIncome: hasCoApplicant ? coIncome : 0,
    existingEmis,
  });
  const status = statusCopy[result.status];
  const StatusIcon = status.icon;
  const chartData = useMemo(
    () => yearlyAmortization(result.loanAmount, rate, years),
    [rate, result.loanAmount, years],
  );
  const leftover = Math.max(
    0,
    result.combinedIncome - existingEmis - result.emi,
  );
  const maximumBudget = result.maximumLoan + downPayment;

  return (
    <div className="calculator-layout">
      <section className="calculator-card">
        <div className="tool-title">
          <p className="eyebrow">
            <ShieldCheck /> Clear, explainable estimate
          </p>
          <h1>Can this home fit your salary?</h1>
          <p>
            Adjust the numbers and see the trade-offs instantly. This is a
            planning estimate, not a loan offer.
          </p>
        </div>
        <div className="input-section">
          <div className="input-heading">
            <label htmlFor="property-price">Property price</label>
            <div className="money-input">
              <span>₹</span>
              <Input
                id="property-price"
                type="number"
                min="10"
                max="1000"
                value={priceLakh}
                onChange={(event) =>
                  setPriceLakh(Math.max(10, Number(event.target.value) || 10))
                }
              />
              <b>lakh</b>
            </div>
          </div>
          <Slider
            aria-label="Property price in lakh"
            min={10}
            max={300}
            step={1}
            value={[Math.min(300, priceLakh)]}
            onValueChange={(value) => setPriceLakh(sliderNumber(value, 95))}
          />
          <div className="slider-labels">
            <span>₹10 L</span>
            <span>₹3 Cr</span>
          </div>
        </div>
        <div className="input-section split-input">
          <div>
            <div className="input-heading">
              <label>Down payment</label>
              <strong>
                {downPercent}% · {inr.format(downPayment)}
              </strong>
            </div>
            <Slider
              aria-label="Down payment percentage"
              min={10}
              max={50}
              step={1}
              value={[downPercent]}
              onValueChange={(value) => setDownPercent(sliderNumber(value, 20))}
            />
            <div className="slider-labels">
              <span>10%</span>
              <span>50%</span>
            </div>
          </div>
          <div>
            <div className="input-heading">
              <label>Interest rate</label>
              <strong>{rate.toFixed(2)}%</strong>
            </div>
            <Slider
              aria-label="Annual interest rate"
              min={7}
              max={9}
              step={0.05}
              value={[rate]}
              onValueChange={(value) => setRate(sliderNumber(value, 8.25))}
            />
            <div className="slider-labels">
              <span>7%</span>
              <span>9%</span>
            </div>
          </div>
        </div>
        <div className="input-section">
          <div className="input-heading">
            <label>Loan term</label>
            <strong>{years} years</strong>
          </div>
          <Slider
            aria-label="Loan term in years"
            min={10}
            max={25}
            step={1}
            value={[years]}
            onValueChange={(value) => setYears(sliderNumber(value, 20))}
          />
          <div className="slider-labels">
            <span>10 years</span>
            <span>25 years</span>
          </div>
        </div>
        <div className="input-section income-grid">
          <label>
            Monthly take-home salary
            <div className="money-input">
              <span>₹</span>
              <Input
                type="number"
                min="10000"
                step="5000"
                value={salary}
                onChange={(event) =>
                  setSalary(Math.max(0, Number(event.target.value) || 0))
                }
              />
            </div>
          </label>
          <label>
            Existing monthly EMIs
            <div className="money-input">
              <span>₹</span>
              <Input
                type="number"
                min="0"
                step="1000"
                value={existingEmis}
                onChange={(event) =>
                  setExistingEmis(Math.max(0, Number(event.target.value) || 0))
                }
              />
            </div>
          </label>
        </div>
        <div className="co-applicant-row">
          <div>
            <Users />
            <span>
              <strong>Add a co-applicant</strong>
              <small>Include their take-home income.</small>
            </span>
          </div>
          <Switch
            checked={hasCoApplicant}
            onCheckedChange={setHasCoApplicant}
            aria-label="Add a co-applicant"
          />
        </div>
        {hasCoApplicant && (
          <label className="co-income">
            Co-applicant monthly income
            <div className="money-input">
              <span>₹</span>
              <Input
                type="number"
                min="0"
                step="5000"
                value={coIncome}
                onChange={(event) =>
                  setCoIncome(Math.max(0, Number(event.target.value) || 0))
                }
              />
            </div>
          </label>
        )}
      </section>

      <aside className="result-panel">
        <div className={`affordability-status ${result.status}`}>
          <span>
            <StatusIcon />
          </span>
          <div>
            <p>Your affordability</p>
            <h2>{status.title}</h2>
            <small>{status.note}</small>
          </div>
        </div>
        <div className="emi-result">
          <p>Estimated monthly EMI</p>
          <h2>{inr.format(result.emi)}</h2>
          <span>
            Loan of {compactCurrency(result.loanAmount)} at {rate.toFixed(2)}%
            for {years} years
          </span>
        </div>
        <div className="result-metrics">
          <div>
            <p>EMI-to-income</p>
            <strong>{result.debtRatio.toFixed(1)}%</strong>
            <span>35% comfortable target</span>
          </div>
          <div>
            <p>Money after EMIs</p>
            <strong>{inr.format(leftover)}</strong>
            <span>Estimated each month</span>
          </div>
          <div>
            <p>Total interest</p>
            <strong>{compactCurrency(result.totalInterest)}</strong>
            <span>Across {years} years</span>
          </div>
          <div>
            <p>Maximum budget</p>
            <strong>{compactCurrency(maximumBudget)}</strong>
            <span>At the 35% target</span>
          </div>
        </div>
        <div className="stress-card">
          <TrendingUp />
          <div>
            <strong>If rates rise to {(rate + 2).toFixed(2)}%</strong>
            <p>
              Your EMI becomes {inr.format(result.stressedEmi)}, an increase of{' '}
              {inr.format(result.stressedEmi - result.emi)} per month.
            </p>
          </div>
        </div>
        <Button className="primary-wide" onClick={() => window.print()}>
          Save this estimate
        </Button>
      </aside>

      <section className="analysis-card amortization-card">
        <div className="analysis-heading">
          <div>
            <p className="eyebrow compact">OVER THE FULL TERM</p>
            <h2>Principal and interest over time</h2>
          </div>
          <span className="info-chip">
            <Info /> Hover for yearly amounts
          </span>
        </div>
        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <AreaChart
              data={chartData}
              margin={{ top: 10, right: 5, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="principal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#167a6d" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#167a6d" stopOpacity={0.03} />
                </linearGradient>
                <linearGradient id="interest" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#eca545" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#eca545" stopOpacity={0.03} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e5ebe8"
              />
              <XAxis
                dataKey="year"
                tick={{ fontSize: 10, fill: '#71807b' }}
                interval={Math.max(0, Math.floor(years / 5) - 1)}
              />
              <YAxis
                tickFormatter={(value) => compactCurrency(Number(value))}
                tick={{ fontSize: 10, fill: '#71807b' }}
                width={56}
              />
              <Tooltip formatter={(value) => inr.format(Number(value))} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Area
                type="monotone"
                dataKey="principal"
                name="Principal paid"
                stroke="#167a6d"
                fill="url(#principal)"
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="interest"
                name="Interest paid"
                stroke="#eca545"
                fill="url(#interest)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="analysis-card matrix-card">
        <div className="analysis-heading">
          <div>
            <p className="eyebrow compact">COMPARE OPTIONS</p>
            <h2>EMI across rates and terms</h2>
          </div>
          <span className="info-chip">
            For your {compactCurrency(result.loanAmount)} loan
          </span>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Interest</TableHead>
              {[10, 15, 20, 25].map((term) => (
                <TableHead key={term}>{term} years</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {[7, 8, 9].map((matrixRate) => (
              <TableRow key={matrixRate}>
                <TableCell>
                  <strong>{matrixRate}%</strong>
                </TableCell>
                {[10, 15, 20, 25].map((term) => (
                  <TableCell key={term}>
                    {inr.format(
                      monthlyEmi(result.loanAmount, matrixRate, term),
                    )}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>
    </div>
  );
}
