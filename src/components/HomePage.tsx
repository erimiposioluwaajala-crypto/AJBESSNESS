import { useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Search,
  Star,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  DEFAULT_FAQS,
  DEFAULT_STATS,
  DEFAULT_TRUST_PILLARS,
  MEDIA_ASSETS,
} from '../data/seedContent';
import type {
  ApplicationType,
  AppView,
  CurrencyCode,
  FinancialServiceItem,
  ReviewRecord,
  ServiceCategory,
  SiteContent,
} from '../types';
import {
  convertCurrency,
  formatMoney,
  matchesSearchQuery,
  sanitizeWhatsappHref,
} from '../utils/finance';
import { AjalaLogo } from './AjalaLogo';
import { CalculatorsSection } from './CalculatorsSection';

interface HomePageProps {
  content: SiteContent;
  services: FinancialServiceItem[];
  reviews: ReviewRecord[];
  currency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
  onNavigate: (view: AppView, anchorId?: string) => void;
  onSelectService: (service: FinancialServiceItem) => void;
  onApply: (type: ApplicationType, suggestedAmount?: number) => void;
  onOpenChat: () => void;
  user: User | null;
  onSubmitReview: (data: {
    authorName: string;
    roleTitle: string;
    rating: number;
    comment: string;
  }) => Promise<void>;
  onRequireSignIn: () => void;
}

export function HomePage({
  content,
  services,
  reviews,
  currency,
  onCurrencyChange,
  onNavigate,
  onSelectService,
  onApply,
  onOpenChat,
  user,
  onSubmitReview,
  onRequireSignIn,
}: HomePageProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | ServiceCategory>('All');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  // Feedback / review form state
  const [revName, setRevName] = useState('');
  const [revRole, setRevRole] = useState('');
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');
  const [revStatus, setRevStatus] = useState<'idle' | 'submitting' | 'done' | 'error'>('idle');
  const [revError, setRevError] = useState('');

  const filteredServices = useMemo(() => {
    return services
      .filter((s) => s.active)
      .filter((s) => categoryFilter === 'All' || s.category === categoryFilter)
      .filter((s) =>
        matchesSearchQuery(searchTerm, [s.title, s.summary, s.category, s.description]),
      );
  }, [services, categoryFilter, searchTerm]);

  const filteredFaqs = useMemo(() => {
    if (!searchTerm.trim()) return DEFAULT_FAQS;
    const hit = DEFAULT_FAQS.filter((item) => matchesSearchQuery(searchTerm, [item.q, item.a]));
    return hit.length > 0 ? hit : DEFAULT_FAQS;
  }, [searchTerm]);

  const waHref = sanitizeWhatsappHref(
    content.whatsappNumber,
    'Hello AJALA FINANCIAL GROUP, I would like to discuss your financial services.',
  );

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onRequireSignIn();
      return;
    }
    if (revName.trim().length < 2 || revRole.trim().length < 2 || revComment.trim().length < 10) {
      setRevStatus('error');
      setRevError('Please complete your name, role, and a review of at least 10 characters.');
      return;
    }
    setRevStatus('submitting');
    setRevError('');
    try {
      await onSubmitReview({
        authorName: revName.trim(),
        roleTitle: revRole.trim(),
        rating: revRating,
        comment: revComment.trim(),
      });
      setRevStatus('done');
      setRevName('');
      setRevRole('');
      setRevRating(5);
      setRevComment('');
    } catch {
      setRevStatus('error');
      setRevError('Unable to submit your review right now. Please try again.');
    }
  };

  return (
    <div className="animate-soft-in">
      {/* HERO BANNER */}
      <section className="relative bg-[#060E1A] text-white overflow-hidden">
        <img
          src={MEDIA_ASSETS.heroSkyline}
          alt="Modern financial district skyline illuminated at twilight"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-50"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#060E1A]/95 via-[#0B1628]/82 to-[#060E1A]/60"
        />

        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 py-16 sm:py-28 lg:py-32">
          <div className="max-w-3xl">
            <div className="flex items-center gap-3 mb-6 sm:mb-7">
              <span className="hidden sm:inline-flex">
                <AjalaLogo size={48} variant="light" />
              </span>
              <span className="text-xs font-medium text-[#DFBC6E] tracking-[0.14em]">
                AJALA FINANCIAL GROUP · ADVISORY & WEALTH
              </span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[58px] font-semibold leading-[1.08] tracking-tight text-white text-balance mb-6">
              {content.heroHeadline}
            </h1>

            <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl mb-8 sm:mb-9">
              {content.heroSubheadline}
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('apply')}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-semibold bg-[#C9A24B] text-[#060E1A] rounded-lg hover:bg-[#DFBC6E] transition-colors cursor-pointer"
              >
                Start an Application
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('services')}
                className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-medium text-white border border-white/25 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
              >
                Explore Services
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FULL-WIDTH 4-COLUMN INSTITUTIONAL KPI STRIP */}
      <section className="bg-[#0B1628] border-y border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-2 lg:grid-cols-4 divide-x-0 lg:divide-x divide-white/10">
          {DEFAULT_STATS.map((stat, idx) => (
            <div
              key={stat.label}
              className={`py-6 sm:py-8 px-3 sm:px-6 ${
                idx >= 2 ? 'border-t border-white/10 lg:border-t-0' : ''
              } ${idx % 2 === 1 ? 'border-l border-white/10 lg:border-l-0' : 'pl-0 lg:pl-6'} ${
                idx === 0 ? 'lg:pl-0' : ''
              } ${idx === DEFAULT_STATS.length - 1 ? 'lg:pr-0' : ''}`}
            >
              <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#DFBC6E] tabular-nums mb-1">
                {stat.value}
              </p>
              <p className="text-sm font-medium text-white">{stat.label}</p>
              <p className="text-xs text-slate-400 mt-0.5">{stat.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* COMPANY INTRODUCTION */}
      <section id="about-section" className="max-w-7xl mx-auto px-5 sm:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-medium text-[#8F6A1D] tracking-wide mb-2">
              About AJALA FINANCIAL GROUP
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B1628] text-balance mb-5">
              {content.introHeading}
            </h2>
            <p className="text-[15px] text-slate-600 leading-relaxed mb-6">
              {content.introBody}
            </p>
            <div className="grid grid-cols-2 gap-6 pt-6 border-t border-slate-200">
              <div>
                <p className="text-sm font-semibold text-[#0B1628]">Private & Family Clients</p>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Personal financial planning, savings targets, and wealth coordination across NGN & USD.
                </p>
              </div>
              <div>
                <p className="text-sm font-semibold text-[#0B1628]">Founders & SMEs</p>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Business financing readiness, expansion modeling, and executive advisory reviews.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden border border-slate-200 bg-[#0B1628] h-full min-h-[300px]">
              <img
                src={MEDIA_ASSETS.advisoryBoardroom}
                alt="AJALA FINANCIAL GROUP private advisory consultation suite"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover lg:h-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* FINANCIAL SERVICES CATALOG */}
      <section className="bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-medium text-[#8F6A1D] tracking-wide mb-2">
                Our Financial Services
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B1628] text-balance">
                Structured capabilities for every stage
              </h2>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search services or FAQs..."
                  aria-label="Search financial services and FAQs"
                  className="w-full sm:w-64 pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C9A24B]"
                />
              </div>

              <div
                className="inline-flex items-center p-1 bg-slate-100 rounded-lg"
                aria-label="Currency selector"
              >
                {(['NGN', 'USD'] as CurrencyCode[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onCurrencyChange(code)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      currency === code
                        ? 'bg-[#0B1628] text-white'
                        : 'text-slate-600 hover:text-[#0B1628]'
                    }`}
                  >
                    {code === 'NGN' ? 'NGN ₦' : 'USD $'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Interactive category filter tabs */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-8">
            {(['All', 'Personal', 'Business', 'Wealth', 'Advisory'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-4 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-[#0B1628] text-white border-[#0B1628]'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-[#C9A24B]'
                }`}
              >
                {cat === 'All' ? 'All Services' : cat}
              </button>
            ))}
          </div>

          {filteredServices.length === 0 ? (
            <div className="py-12 text-center border border-dashed border-slate-300 rounded-xl">
              <p className="text-sm text-slate-600 mb-3">
                No financial services matched “{searchTerm}”.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  setCategoryFilter('All');
                }}
                className="text-sm font-semibold text-[#0E7458] hover:underline cursor-pointer"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {filteredServices.map((service) => (
                <article
                  key={service.id}
                  className="bg-[#F7F8FA] border border-slate-200 rounded-xl p-6 flex flex-col justify-between hover:border-[#C9A24B] transition-colors"
                >
                  <div>
                    <p className="text-xs font-medium text-[#8F6A1D] mb-2">
                      {service.numberLabel} · {service.category}
                    </p>
                    <h3 className="text-base font-semibold text-[#0B1628] mb-2">
                      {service.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed mb-5">
                      {service.summary}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-slate-500 tabular-nums">
                      {service.minAmountUsd > 0
                        ? `From ${formatMoney(convertCurrency(service.minAmountUsd, currency, content.exchangeRateNgnPerUsd), currency, true)}`
                        : 'Open access'}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectService(service)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E7458] hover:text-[#095C46] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Details
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* INTERACTIVE CALCULATORS */}
      <CalculatorsSection
        currency={currency}
        onCurrencyChange={onCurrencyChange}
        ngnPerUsd={content.exchangeRateNgnPerUsd}
        onApply={onApply}
      />

      {/* WHY TRUST US */}
      <section className="bg-[#0B1628] text-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-5">
            <div className="rounded-2xl overflow-hidden border border-white/10 h-full min-h-[300px]">
              <img
                src={MEDIA_ASSETS.wealthArchitecture}
                alt="Ascending navy marble, gold brass, and emerald stone blocks representing structured wealth growth"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover lg:h-full"
              />
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-xs font-medium text-[#DFBC6E] tracking-wide mb-2">
              Institutional Standards
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white text-balance mb-8">
              Why clients trust AJALA FINANCIAL GROUP
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-7">
              {DEFAULT_TRUST_PILLARS.map((pillar) => (
                <div key={pillar.number} className="pt-4 border-t border-white/15">
                  <p className="font-mono text-xs text-[#DFBC6E] mb-1.5">{pillar.number}</p>
                  <h3 className="text-base font-semibold text-white mb-1.5">{pillar.title}</h3>
                  <p className="text-sm text-slate-300 leading-relaxed">{pillar.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* BUSINESS FINANCING SPOTLIGHT */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-medium text-[#0E7458] tracking-wide mb-2">
              Enterprise & SME Desk
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B1628] text-balance mb-4">
              Prepare your business for strategic capital
            </h2>
            <p className="text-[15px] text-slate-600 leading-relaxed mb-7">
              Whether scaling production capacity, stabilizing seasonal working capital, or modeling a multi-branch expansion, our corporate advisors prepare clean documentation and guide financing enquiries with discipline.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onApply('Business Financing')}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold bg-[#0E7458] text-white rounded-lg hover:bg-[#095C46] transition-colors cursor-pointer"
              >
                Submit Financing Enquiry
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onApply('Financial Advisory')}
                className="text-sm font-semibold text-[#0B1628] hover:text-[#8F6A1D] transition-colors cursor-pointer"
              >
                Book Advisory Review
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden border border-slate-200 h-full min-h-[300px]">
              <img
                src={MEDIA_ASSETS.businessFinancing}
                alt="Business executives reviewing expansion plans inside a modern office"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover lg:h-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS & FEEDBACK SUBMISSION */}
      <section className="bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20">
          <div className="mb-10">
            <p className="text-xs font-medium text-[#8F6A1D] tracking-wide mb-2">
              Client Perspectives
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B1628]">
              Outcomes grounded in clarity
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-14">
            {reviews.slice(0, 6).map((review, idx) => (
              <figure
                key={review.id || `${review.authorName}-${idx}`}
                className="bg-[#F7F8FA] border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1 text-[#C9A24B] mb-4" aria-label={`Rated ${review.rating} out of 5`}>
                    {Array.from({ length: Math.min(5, Math.max(1, Math.round(review.rating))) }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <blockquote className="text-sm text-slate-700 leading-relaxed mb-5">
                    “{review.comment}”
                  </blockquote>
                </div>
                <figcaption className="pt-4 border-t border-slate-200">
                  <p className="text-sm font-semibold text-[#0B1628]">{review.authorName}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{review.roleTitle}</p>
                </figcaption>
              </figure>
            ))}
          </div>

          {/* Customer Feedback Form */}
          <div className="bg-[#F7F8FA] border border-slate-200 rounded-2xl p-6 sm:p-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-4">
                <h3 className="font-display text-2xl font-semibold text-[#0B1628] mb-2">
                  Share your feedback
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Verified client reviews are reviewed by our team before publishing to ensure authenticity and confidentiality.
                </p>
              </div>
              <form onSubmit={handleReviewSubmit} className="lg:col-span-8 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="rev-name" className="block text-xs font-medium text-slate-700 mb-1.5">
                      Full name
                    </label>
                    <input
                      id="rev-name"
                      type="text"
                      value={revName}
                      onChange={(e) => setRevName(e.target.value)}
                      placeholder="Your name"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C9A24B]"
                    />
                  </div>
                  <div>
                    <label htmlFor="rev-role" className="block text-xs font-medium text-slate-700 mb-1.5">
                      Role or company
                    </label>
                    <input
                      id="rev-role"
                      type="text"
                      value={revRole}
                      onChange={(e) => setRevRole(e.target.value)}
                      placeholder="e.g. Founder, Apex Trade"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C9A24B]"
                    />
                  </div>
                  <div>
                    <label htmlFor="rev-rating" className="block text-xs font-medium text-slate-700 mb-1.5">
                      Rating
                    </label>
                    <select
                      id="rev-rating"
                      value={revRating}
                      onChange={(e) => setRevRating(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C9A24B]"
                    >
                      <option value={5}>5 — Excellent</option>
                      <option value={4}>4 — Very Good</option>
                      <option value={3}>3 — Good</option>
                      <option value={2}>2 — Fair</option>
                      <option value={1}>1 — Needs Improvement</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor="rev-comment" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Your experience
                  </label>
                  <textarea
                    id="rev-comment"
                    rows={3}
                    value={revComment}
                    onChange={(e) => setRevComment(e.target.value)}
                    placeholder="Share how our advisory or planning support helped you..."
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C9A24B]"
                  />
                </div>
                {revStatus === 'error' && (
                  <p role="alert" className="text-xs text-red-700">{revError}</p>
                )}
                {revStatus === 'done' && (
                  <p role="status" className="text-xs text-[#0E7458] font-medium">
                    Thank you. Your feedback has been submitted for administrator review.
                  </p>
                )}
                <button
                  type="submit"
                  disabled={revStatus === 'submitting'}
                  className="px-5 py-2.5 text-sm font-semibold bg-[#0B1628] text-white rounded-lg hover:bg-[#12233E] transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {user
                    ? revStatus === 'submitting'
                      ? 'Submitting...'
                      : 'Submit Feedback'
                    : 'Sign in to Submit Feedback'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section id="faq-section" className="max-w-4xl mx-auto px-5 sm:px-8 py-20">
        <div className="text-center mb-10">
          <p className="text-xs font-medium text-[#8F6A1D] tracking-wide mb-2">
            Frequently Asked Questions
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B1628]">
            Straightforward answers
          </h2>
        </div>

        <div className="divide-y divide-slate-200 border-y border-slate-200">
          {filteredFaqs.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="text-sm sm:text-base font-semibold text-[#0B1628]">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-500 shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="pb-5 text-sm text-slate-600 leading-relaxed pr-8">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* CONTACT & CALL TO ACTION */}
      <section id="contact-section" className="bg-[#0B1628] text-white border-t border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium text-[#DFBC6E] tracking-wide mb-2">
              Connect With Our Desk
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white text-balance mb-4">
              Ready to structure your next financial milestone?
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl mb-8">
              Submit an online application, reach an advisor on WhatsApp, or start a live support conversation from any page.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('apply')}
                className="px-6 py-3 text-sm font-semibold bg-[#C9A24B] text-[#060E1A] rounded-lg hover:bg-[#DFBC6E] transition-colors cursor-pointer"
              >
                Open Application Form
              </button>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3 text-sm font-medium text-white border border-white/25 rounded-lg hover:bg-white/10 transition-colors"
              >
                WhatsApp Support
              </a>
              <button
                type="button"
                onClick={onOpenChat}
                className="inline-flex items-center gap-2 text-sm font-medium text-[#DFBC6E] hover:text-white transition-colors cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                Live Chat
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white/5 border border-white/10 rounded-2xl p-6 sm:p-8 space-y-5">
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-[#DFBC6E] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-slate-400">Advisory Email</p>
                <a
                  href={`mailto:${content.contactEmail}`}
                  className="text-sm font-medium text-white hover:text-[#DFBC6E] break-all"
                >
                  {content.contactEmail}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-[#DFBC6E] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-slate-400">Direct Telephone</p>
                <p className="text-sm font-medium text-white tabular-nums">{content.contactPhone}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#DFBC6E] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-slate-400">Office Presence</p>
                <p className="text-sm text-slate-200 leading-relaxed">{content.officeAddress}</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
