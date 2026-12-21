import { useMemo, useState } from 'react';
import { ArrowRight, Check, Search } from 'lucide-react';
import type {
  ApplicationType,
  CurrencyCode,
  FinancialServiceItem,
  ServiceCategory,
  SiteContent,
} from '../types';
import { convertCurrency, formatMoney, matchesSearchQuery } from '../utils/finance';

interface ServicesPageProps {
  services: FinancialServiceItem[];
  content: SiteContent;
  currency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
  onApply: (type: ApplicationType, amount?: number) => void;
}

function getApplyType(title: string): ApplicationType {
  const lower = title.toLowerCase();
  if (lower.includes('business financing')) return 'Business Financing';
  if (lower.includes('loan')) return 'Loan Application';
  if (lower.includes('investment') || lower.includes('wealth')) return 'Investment Consultation';
  if (lower.includes('advisory') || lower.includes('consulting') || lower.includes('planning')) {
    return 'Financial Advisory';
  }
  return 'Service Request';
}

export function ServicesPage({
  services,
  content,
  currency,
  onCurrencyChange,
  onApply,
}: ServicesPageProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | ServiceCategory>('All');

  const visibleServices = useMemo(
    () =>
      services
        .filter((s) => s.active)
        .filter((s) => category === 'All' || s.category === category)
        .filter((s) =>
          matchesSearchQuery(query, [
            s.title,
            s.summary,
            s.description,
            s.category,
            ...s.benefits,
            ...s.eligibility,
          ]),
        ),
    [services, category, query],
  );

  return (
    <div className="animate-soft-in">
      <section className="bg-[#0B1628] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16">
          <p className="text-xs font-medium text-[#DFBC6E] tracking-wide mb-2">
            Service Directory
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-white text-balance mb-4">
            Comprehensive Financial Services
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
            Explore benefits, eligibility standards, and starting thresholds for each advisory, planning, and financing enquiry desk.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10 pb-6 border-b border-slate-200">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {(['All', 'Personal', 'Business', 'Wealth', 'Advisory'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-4 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  category === cat
                    ? 'bg-[#0B1628] text-white border-[#0B1628]'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-[#C9A24B]'
                }`}
              >
                {cat === 'All' ? 'All Services' : cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <div className="relative flex-1 sm:flex-none">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search services..."
                aria-label="Search services"
                className="w-full sm:w-56 pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C9A24B]"
              />
            </div>

            <div className="inline-flex items-center p-1 bg-slate-200/70 rounded-lg">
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
                  {code}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-8">
          {visibleServices.map((service) => {
            const convertedMin = convertCurrency(
              service.minAmountUsd,
              currency,
              content.exchangeRateNgnPerUsd,
            );
            return (
              <article
                key={service.id}
                className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  <div className="lg:col-span-5">
                    <p className="text-xs font-medium text-[#8F6A1D] tracking-wide mb-2">
                      {service.numberLabel} · {service.category}
                    </p>
                    <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B1628] mb-3">
                      {service.title}
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed mb-5">
                      {service.description}
                    </p>
                    <p className="text-xs text-slate-500 mb-5">
                      Typical starting threshold:{' '}
                      <span className="font-mono font-semibold text-[#0B1628] tabular-nums">
                        {service.minAmountUsd > 0 ? formatMoney(convertedMin, currency) : 'Open access'}
                      </span>
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        onApply(
                          getApplyType(service.title),
                          service.minAmountUsd > 0 ? convertedMin : undefined,
                        )
                      }
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#0B1628] text-white rounded-lg hover:bg-[#12233E] transition-colors cursor-pointer"
                    >
                      Apply / Enquire
                      <ArrowRight className="w-4 h-4 text-[#DFBC6E]" />
                    </button>
                  </div>

                  <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6 lg:border-l lg:border-slate-200 lg:pl-8">
                    <div>
                      <h3 className="text-sm font-semibold text-[#0B1628] mb-3">Key Benefits</h3>
                      <ul className="space-y-2.5">
                        {service.benefits.map((benefit) => (
                          <li key={benefit} className="flex items-start gap-2.5 text-sm text-slate-600">
                            <Check className="w-4 h-4 text-[#0E7458] mt-0.5 shrink-0" />
                            <span>{benefit}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-[#0B1628] mb-3">Eligibility</h3>
                      <ul className="space-y-2.5">
                        {service.eligibility.map((item) => (
                          <li key={item} className="flex items-start gap-2.5 text-sm text-slate-600">
                            <span
                              aria-hidden="true"
                              className="w-1.5 h-1.5 rounded-full bg-[#C9A24B] mt-2 shrink-0"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
