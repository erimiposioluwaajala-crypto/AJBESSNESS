import { ArrowRight, Check, X } from 'lucide-react';
import type { ApplicationType, CurrencyCode, FinancialServiceItem } from '../types';
import { convertCurrency, formatMoney } from '../utils/finance';

interface ServiceDetailModalProps {
  service: FinancialServiceItem | null;
  currency: CurrencyCode;
  ngnPerUsd: number;
  onClose: () => void;
  onApply: (type: ApplicationType, suggestedAmount?: number) => void;
}

function mapServiceToApplicationType(title: string): ApplicationType {
  const lower = title.toLowerCase();
  if (lower.includes('business financing')) return 'Business Financing';
  if (lower.includes('loan')) return 'Loan Application';
  if (lower.includes('investment') || lower.includes('wealth')) return 'Investment Consultation';
  if (lower.includes('advisory') || lower.includes('consulting') || lower.includes('planning')) {
    return 'Financial Advisory';
  }
  return 'Service Request';
}

export function ServiceDetailModal({
  service,
  currency,
  ngnPerUsd,
  onClose,
  onApply,
}: ServiceDetailModalProps) {
  if (!service) return null;

  const threshold =
    service.minAmountUsd > 0
      ? formatMoney(convertCurrency(service.minAmountUsd, currency, ngnPerUsd), currency)
      : 'No minimum required';

  return (
    <div
      className="fixed inset-0 z-50 bg-[#060E1A]/70 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-detail-title"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-200 p-6 sm:p-8 animate-soft-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <p className="text-xs font-medium text-[#8F6A1D] tracking-wide mb-1">
              {service.numberLabel}. {service.category}
            </p>
            <h2
              id="service-detail-title"
              className="font-display text-2xl sm:text-3xl font-semibold text-[#0B1628]"
            >
              {service.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close service details"
            className="p-2 rounded-lg text-slate-500 hover:text-[#0B1628] hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="py-6 space-y-6">
          <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
            {service.description}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-semibold text-[#0B1628] mb-3">Key Benefits</h3>
              <ul className="space-y-2.5">
                {service.benefits.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-slate-600">
                    <Check className="w-4 h-4 text-[#0E7458] mt-0.5 shrink-0" />
                    <span>{item}</span>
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

          <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs text-slate-500">Typical starting threshold</p>
              <p className="font-mono text-base font-semibold text-[#0B1628] tabular-nums">
                {threshold}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onApply(
                  mapServiceToApplicationType(service.title),
                  service.minAmountUsd > 0
                    ? convertCurrency(service.minAmountUsd, currency, ngnPerUsd)
                    : undefined,
                );
              }}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold bg-[#0B1628] text-white rounded-lg hover:bg-[#12233E] transition-colors cursor-pointer"
            >
              Enquire about {service.title}
              <ArrowRight className="w-4 h-4 text-[#DFBC6E]" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
