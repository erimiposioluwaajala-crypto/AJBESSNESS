import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { ApplicationType, CurrencyCode } from '../types';
import {
  calculateLoanEstimate,
  calculateSavingsProjection,
  formatMoney,
} from '../utils/finance';

interface CalculatorsSectionProps {
  currency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
  ngnPerUsd: number;
  onApply: (type: ApplicationType, amount?: number) => void;
}

export function CalculatorsSection({
  currency,
  onCurrencyChange,
  ngnPerUsd,
  onApply,
}: CalculatorsSectionProps) {
  const [mode, setMode] = useState<'savings' | 'loan'>('savings');

  // Savings inputs stored in USD baseline so toggling NGN/USD rescales seamlessly
  const [initialUsd, setInitialUsd] = useState(5000);
  const [monthlyUsd, setMonthlyUsd] = useState(400);
  const [savingsRate, setSavingsRate] = useState(11);
  const [years, setYears] = useState(10);

  // Loan inputs stored in USD baseline
  const [loanUsd, setLoanUsd] = useState(15000);
  const [loanRate, setLoanRate] = useState(14);
  const [loanMonths, setLoanMonths] = useState(36);

  const scale = currency === 'NGN' ? ngnPerUsd : 1;

  const savings = useMemo(
    () =>
      calculateSavingsProjection(
        initialUsd * scale,
        monthlyUsd * scale,
        savingsRate,
        years,
      ),
    [initialUsd, monthlyUsd, savingsRate, years, scale],
  );

  const loan = useMemo(
    () => calculateLoanEstimate(loanUsd * scale, loanRate, loanMonths),
    [loanUsd, loanRate, loanMonths, scale],
  );

  const maxBalance = Math.max(
    1,
    ...savings.yearlyBreakdown.map((b) => b.balance),
  );

  return (
    <section className="max-w-7xl mx-auto px-5 sm:px-8 py-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <p className="text-xs font-medium text-[#8F6A1D] tracking-wide mb-2">
            Interactive Planning Tools
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B1628] text-balance">
            Model your growth before you commit
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="tablist"
            aria-label="Calculator mode"
            className="inline-flex items-center p-1 bg-slate-200/70 rounded-lg"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'savings'}
              onClick={() => setMode('savings')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'savings'
                  ? 'bg-[#0B1628] text-white'
                  : 'text-slate-700 hover:text-[#0B1628]'
              }`}
            >
              Wealth Growth
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'loan'}
              onClick={() => setMode('loan')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'loan'
                  ? 'bg-[#0B1628] text-white'
                  : 'text-slate-700 hover:text-[#0B1628]'
              }`}
            >
              Loan Estimator
            </button>
          </div>

          <div
            className="inline-flex items-center p-1 bg-slate-200/70 rounded-lg"
            aria-label="Display currency"
          >
            {(['NGN', 'USD'] as CurrencyCode[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => onCurrencyChange(code)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  currency === code
                    ? 'bg-white text-[#0B1628] shadow-sm'
                    : 'text-slate-600 hover:text-[#0B1628]'
                }`}
              >
                {code === 'NGN' ? 'NGN (₦)' : 'USD ($)'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Controls */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
          {mode === 'savings' ? (
            <>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="calc-initial" className="text-sm font-medium text-[#0B1628]">
                    Starting capital
                  </label>
                  <span className="font-mono text-sm font-semibold text-[#0B1628] tabular-nums">
                    {formatMoney(initialUsd * scale, currency)}
                  </span>
                </div>
                <input
                  id="calc-initial"
                  type="range"
                  min={500}
                  max={100000}
                  step={500}
                  value={initialUsd}
                  onChange={(e) => setInitialUsd(Number(e.target.value))}
                  className="w-full accent-[#0E7458] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="calc-monthly" className="text-sm font-medium text-[#0B1628]">
                    Monthly contribution
                  </label>
                  <span className="font-mono text-sm font-semibold text-[#0B1628] tabular-nums">
                    {formatMoney(monthlyUsd * scale, currency)}
                  </span>
                </div>
                <input
                  id="calc-monthly"
                  type="range"
                  min={50}
                  max={5000}
                  step={50}
                  value={monthlyUsd}
                  onChange={(e) => setMonthlyUsd(Number(e.target.value))}
                  className="w-full accent-[#0E7458] cursor-pointer"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="calc-rate" className="block text-sm font-medium text-[#0B1628] mb-2">
                    Illustrative return (%)
                  </label>
                  <input
                    id="calc-rate"
                    type="number"
                    min={1}
                    max={30}
                    step={0.5}
                    value={savingsRate}
                    onChange={(e) => setSavingsRate(Math.max(1, Math.min(30, Number(e.target.value) || 1)))}
                    className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C9A24B]"
                  />
                </div>
                <div>
                  <label htmlFor="calc-years" className="block text-sm font-medium text-[#0B1628] mb-2">
                    Time horizon (years)
                  </label>
                  <input
                    id="calc-years"
                    type="number"
                    min={1}
                    max={35}
                    value={years}
                    onChange={(e) => setYears(Math.max(1, Math.min(35, Number(e.target.value) || 1)))}
                    className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C9A24B]"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => onApply('Investment Consultation', Math.round(initialUsd * scale))}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold bg-[#0B1628] text-white rounded-lg hover:bg-[#12233E] transition-colors cursor-pointer"
              >
                Book Investment Consultation
                <ArrowRight className="w-4 h-4 text-[#DFBC6E]" />
              </button>
            </>
          ) : (
            <>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="loan-amount" className="text-sm font-medium text-[#0B1628]">
                    Financing amount
                  </label>
                  <span className="font-mono text-sm font-semibold text-[#0B1628] tabular-nums">
                    {formatMoney(loanUsd * scale, currency)}
                  </span>
                </div>
                <input
                  id="loan-amount"
                  type="range"
                  min={1000}
                  max={250000}
                  step={1000}
                  value={loanUsd}
                  onChange={(e) => setLoanUsd(Number(e.target.value))}
                  className="w-full accent-[#C9A24B] cursor-pointer"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="loan-rate" className="block text-sm font-medium text-[#0B1628] mb-2">
                    Annual rate (%)
                  </label>
                  <input
                    id="loan-rate"
                    type="number"
                    min={0}
                    max={40}
                    step={0.5}
                    value={loanRate}
                    onChange={(e) => setLoanRate(Math.max(0, Math.min(40, Number(e.target.value) || 0)))}
                    className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C9A24B]"
                  />
                </div>
                <div>
                  <label htmlFor="loan-tenure" className="block text-sm font-medium text-[#0B1628] mb-2">
                    Tenure (months)
                  </label>
                  <input
                    id="loan-tenure"
                    type="number"
                    min={3}
                    max={240}
                    value={loanMonths}
                    onChange={(e) => setLoanMonths(Math.max(3, Math.min(240, Number(e.target.value) || 12)))}
                    className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C9A24B]"
                  />
                </div>
              </div>

              <p className="text-xs text-slate-500 leading-relaxed">
                Illustrative repayment estimate only. Actual interest rates, fees, and underwriting decisions are issued solely by authorised lending partners.
              </p>

              <button
                type="button"
                onClick={() => onApply('Loan Application', Math.round(loanUsd * scale))}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold bg-[#0B1628] text-white rounded-lg hover:bg-[#12233E] transition-colors cursor-pointer"
              >
                Start Loan Enquiry
                <ArrowRight className="w-4 h-4 text-[#DFBC6E]" />
              </button>
            </>
          )}
        </div>

        {/* Visual Projection Surface */}
        <div className="lg:col-span-7 bg-[#0B1628] text-white rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
          {mode === 'savings' ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pb-6 border-b border-white/10">
                <div>
                  <p className="text-xs text-slate-400 mb-1">Projected balance</p>
                  <p className="font-mono text-2xl font-semibold text-[#DFBC6E] tabular-nums">
                    {formatMoney(savings.futureValue, currency, true)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 mb-1">Total contributed</p>
                  <p className="font-mono text-xl font-medium text-white tabular-nums">
                    {formatMoney(savings.totalContributed, currency, true)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 mb-1">Estimated growth</p>
                  <p className="font-mono text-xl font-medium text-[#34D399] tabular-nums">
                    +{formatMoney(savings.estimatedGrowth, currency, true)}
                  </p>
                </div>
              </div>

              <div className="pt-8">
                <div className="flex items-end gap-2 sm:gap-3 h-48" aria-label="Yearly projected growth chart">
                  {savings.yearlyBreakdown.map((item) => {
                    const chartPx = 168;
                    const growthAmount = Math.max(0, item.balance - item.contributed);
                    const totalPx = Math.max(10, (item.balance / maxBalance) * chartPx);
                    const contribPx = Math.max(4, (item.contributed / maxBalance) * chartPx);
                    const growthPx = Math.max(0, (growthAmount / maxBalance) * chartPx);
                    return (
                      <div
                        key={item.year}
                        className="flex-1 flex flex-col items-center justify-end h-full group"
                        title={`Year ${item.year}: ${formatMoney(item.balance, currency)}`}
                      >
                        <div
                          className="w-full max-w-[38px] flex flex-col justify-end rounded-t-sm overflow-hidden transition-opacity group-hover:opacity-100 opacity-92"
                          style={{ height: `${Math.round(totalPx)}px` }}
                        >
                          {growthPx > 0 && (
                            <div
                              className="w-full bg-[#149672]"
                              style={{ height: `${Math.max(2, Math.round(growthPx))}px` }}
                            />
                          )}
                          <div
                            className="w-full bg-[#C9A24B]"
                            style={{ height: `${Math.round(contribPx)}px` }}
                          />
                        </div>
                        <span className="mt-2 text-[10px] font-mono text-slate-400 tabular-nums">
                          Y{item.year}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div className="flex items-center justify-between gap-4 mt-6 pt-4 border-t border-white/10 text-xs text-slate-400">
                  <div className="flex items-center gap-4">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-xs bg-[#C9A24B]" aria-hidden="true" />
                      Contributions
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-xs bg-[#149672]" aria-hidden="true" />
                      Compounded Growth
                    </span>
                  </div>
                  <span className="tabular-nums">FX ref: ₦{ngnPerUsd.toLocaleString()} / $1</span>
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-col justify-between h-full">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pb-6 border-b border-white/10">
                <div>
                  <p className="text-xs text-slate-400 mb-1">Estimated monthly payment</p>
                  <p className="font-mono text-2xl font-semibold text-[#DFBC6E] tabular-nums">
                    {formatMoney(loan.monthlyPayment, currency)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 mb-1">Total repayment</p>
                  <p className="font-mono text-xl font-medium text-white tabular-nums">
                    {formatMoney(loan.totalRepayment, currency, true)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 mb-1">Total interest</p>
                  <p className="font-mono text-xl font-medium text-[#34D399] tabular-nums">
                    {formatMoney(loan.totalInterest, currency, true)}
                  </p>
                </div>
              </div>

              <div className="py-8 space-y-5">
                <p className="text-sm text-slate-300 leading-relaxed">
                  Principal vs. estimated interest composition across{' '}
                  <span className="text-white font-semibold tabular-nums">{loanMonths} monthly</span>{' '}
                  repayments at <span className="text-white font-semibold tabular-nums">{loanRate}%</span> p.a.
                </p>

                <div className="w-full h-5 bg-white/10 rounded-md overflow-hidden flex">
                  {(() => {
                    const pPct = loan.totalRepayment > 0 ? Math.round(((loanUsd * scale) / loan.totalRepayment) * 100) : 100;
                    const iPct = Math.max(0, 100 - pPct);
                    return (
                      <>
                        <div
                          className="h-full bg-[#C9A24B]"
                          style={{ width: `${pPct}%` }}
                          aria-label={`Principal ${pPct}%`}
                        />
                        <div
                          className="h-full bg-[#149672]"
                          style={{ width: `${iPct}%` }}
                          aria-label={`Interest ${iPct}%`}
                        />
                      </>
                    );
                  })()}
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs text-slate-300 pt-2">
                  <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                    <p className="text-slate-400 mb-1">Principal Amount</p>
                    <p className="font-mono text-base font-semibold text-white tabular-nums">
                      {formatMoney(loanUsd * scale, currency)}
                    </p>
                  </div>
                  <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                    <p className="text-slate-400 mb-1">Interest Share</p>
                    <p className="font-mono text-base font-semibold text-[#34D399] tabular-nums">
                      {loan.totalRepayment > 0
                        ? `${Math.round((loan.totalInterest / loan.totalRepayment) * 100)}% of total`
                        : '0% of total'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-white/10 text-xs text-slate-400 flex items-center justify-between">
                <span>Indicative schedule · Subject to credit review</span>
                <span className="tabular-nums">FX ref: ₦{ngnPerUsd.toLocaleString()} / $1</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
