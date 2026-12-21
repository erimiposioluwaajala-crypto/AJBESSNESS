import { ArrowLeft } from 'lucide-react';
import type { SiteContent } from '../types';

interface LegalPageProps {
  mode: 'privacy' | 'terms';
  content: SiteContent;
  onBack: () => void;
}

export function LegalPages({ mode, content, onBack }: LegalPageProps) {
  const isPrivacy = mode === 'privacy';
  return (
    <section className="max-w-4xl mx-auto px-5 sm:px-8 py-14 animate-soft-in">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#0B1628] mb-8 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to homepage
      </button>

      <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-12">
        <p className="text-xs font-medium text-[#8F6A1D] tracking-wide mb-2">
          Legal & Governance · Updated December 2026
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B1628] mb-6">
          {isPrivacy ? 'Privacy Policy' : 'Terms & Conditions'}
        </h1>

        <div className="space-y-6 text-sm text-slate-700 leading-relaxed">
          {isPrivacy ? (
            <>
              <div>
                <h2 className="font-sans text-base font-semibold text-[#0B1628] mb-2">
                  1. Information We Collect
                </h2>
                <p>
                  When you sign in, submit an enquiry, track a savings plan, or engage our advisory desk, we collect only the information you explicitly provide: full name, email address, phone number, company name, currency preferences, application descriptions, and savings goal targets.
                </p>
              </div>
              <div>
                <h2 className="font-sans text-base font-semibold text-[#0B1628] mb-2">
                  2. Isolation & Security of Client Records
                </h2>
                <p>
                  Customer profiles, application records, savings targets, financial activity entries, notifications, and live support conversations are strictly isolated per authenticated account. No sensitive personal or financial information is displayed publicly. Administrative review is restricted exclusively to authorised AJALA FINANCIAL GROUP personnel.
                </p>
              </div>
              <div>
                <h2 className="font-sans text-base font-semibold text-[#0B1628] mb-2">
                  3. How We Use Your Information
                </h2>
                <p>
                  We use submitted details solely to acknowledge and process enquiries, maintain your personal planning dashboard, deliver account notifications, improve service clarity, and coordinate introductions to licensed financial partners where requested.
                </p>
              </div>
              <div>
                <h2 className="font-sans text-base font-semibold text-[#0B1628] mb-2">
                  4. Data Retention & Contact
                </h2>
                <p>
                  You may update your profile details directly inside your Customer Dashboard or request removal of your records by writing to{' '}
                  <a href={`mailto:${content.contactEmail}`} className="text-[#0E7458] underline">
                    {content.contactEmail}
                  </a>
                  .
                </p>
              </div>
            </>
          ) : (
            <>
              <div>
                <h2 className="font-sans text-base font-semibold text-[#0B1628] mb-2">
                  1. Scope of Services & Regulatory Notice
                </h2>
                <p>{content.regulatoryNotice}</p>
              </div>
              <div>
                <h2 className="font-sans text-base font-semibold text-[#0B1628] mb-2">
                  2. Estimates & Calculators
                </h2>
                <p>
                  Savings projection estimators, compound interest illustrations, loan repayment schedules, and dual-currency conversions on this platform are strictly illustrative planning tools. Actual interest rates, exchange rates, taxes, and lending terms are determined exclusively by binding contracts issued by licensed counterparties.
                </p>
              </div>
              <div>
                <h2 className="font-sans text-base font-semibold text-[#0B1628] mb-2">
                  3. Account Responsibilities
                </h2>
                <p>
                  Users agree to provide accurate enquiry details, maintain the security of their authentication credentials, and refrain from submitting misleading documentation or unauthorised third-party information.
                </p>
              </div>
              <div>
                <h2 className="font-sans text-base font-semibold text-[#0B1628] mb-2">
                  4. Revisions & Enquiries
                </h2>
                <p>
                  AJALA FINANCIAL GROUP may update service descriptions, policies, and terms periodically. Questions regarding these terms should be addressed to{' '}
                  <a href={`mailto:${content.contactEmail}`} className="text-[#0E7458] underline">
                    {content.contactEmail}
                  </a>
                  .
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
