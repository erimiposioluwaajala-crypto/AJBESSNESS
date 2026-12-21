import { useEffect, useState } from 'react';
import { CheckCircle2, Mail, MessageSquare } from 'lucide-react';
import type { User } from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, generateDocumentId, handleFirestoreError, OperationType } from '../firebase';
import type {
  ApplicationRecord,
  ApplicationType,
  AppView,
  CurrencyCode,
  SiteContent,
} from '../types';
import {
  formatMoney,
  generateReferenceCode,
  sanitizeWhatsappHref,
  validateApplicationInput,
} from '../utils/finance';

interface ApplicationCenterProps {
  user: User | null;
  defaultType: ApplicationType;
  defaultAmount?: number;
  currency: CurrencyCode;
  content: SiteContent;
  onCurrencyChange: (currency: CurrencyCode) => void;
  onNavigate: (view: AppView) => void;
  onSubmittedLocal: (record: ApplicationRecord) => void;
  onRequireSignIn: () => void;
}

const APPLICATION_TABS: { type: ApplicationType; label: string; desc: string; needsAmount: boolean; needsDate: boolean }[] = [
  {
    type: 'Customer Registration',
    label: 'Customer Registration',
    desc: 'Request onboarding for a personal or business advisory profile.',
    needsAmount: false,
    needsDate: false,
  },
  {
    type: 'Loan Application',
    label: 'Loan Application',
    desc: 'Submit a personal, education, or asset-backed loan enquiry.',
    needsAmount: true,
    needsDate: false,
  },
  {
    type: 'Business Financing',
    label: 'Business Financing',
    desc: 'Request working capital, equipment, or expansion financing review.',
    needsAmount: true,
    needsDate: false,
  },
  {
    type: 'Investment Consultation',
    label: 'Investment Consultation',
    desc: 'Schedule an educational session on asset allocation and growth strategy.',
    needsAmount: true,
    needsDate: true,
  },
  {
    type: 'Financial Advisory',
    label: 'Advisory Booking',
    desc: 'Book a one-on-one session covering budgeting, treasury, or scaling.',
    needsAmount: false,
    needsDate: true,
  },
  {
    type: 'General Enquiry',
    label: 'General Enquiry',
    desc: 'Send a direct message to our client services and advisory desk.',
    needsAmount: false,
    needsDate: false,
  },
];

export function ApplicationCenter({
  user,
  defaultType,
  defaultAmount,
  currency,
  content,
  onCurrencyChange,
  onNavigate,
  onSubmittedLocal,
  onRequireSignIn,
}: ApplicationCenterProps) {
  const initialTab = APPLICATION_TABS.find((t) => t.type === defaultType) ? defaultType : 'Loan Application';
  const [activeType, setActiveType] = useState<ApplicationType>(initialTab);
  const [fullName, setFullName] = useState(user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [amountInput, setAmountInput] = useState(defaultAmount ? String(defaultAmount) : '');
  const [preferredDate, setPreferredDate] = useState('');
  const [purpose, setPurpose] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<{
    referenceCode: string;
    type: ApplicationType;
    savedToCloud: boolean;
    amount: number;
    currency: CurrencyCode;
    email: string;
  } | null>(null);

  useEffect(() => {
    if (APPLICATION_TABS.some((t) => t.type === defaultType)) {
      setActiveType(defaultType);
    }
  }, [defaultType]);

  useEffect(() => {
    if (defaultAmount && defaultAmount > 0) {
      setAmountInput(String(defaultAmount));
    }
  }, [defaultAmount]);

  useEffect(() => {
    if (user?.displayName && !fullName) setFullName(user.displayName);
    if (user?.email && !email) setEmail(user.email);
  }, [user, fullName, email]);

  const tabMeta = APPLICATION_TABS.find((t) => t.type === activeType) || APPLICATION_TABS[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = amountInput.trim() ? Number(amountInput) : 0;
    const validation = validateApplicationInput({
      fullName,
      email,
      phone,
      purpose,
      requestedAmount: numericAmount,
      requiresAmount: tabMeta.needsAmount,
    });

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    const referenceCode = generateReferenceCode(activeType);
    const payload: ApplicationRecord = {
      referenceCode,
      ownerId: user?.uid || 'guest_session',
      type: activeType,
      fullName: fullName.trim().slice(0, 120),
      email: email.trim().slice(0, 160),
      phone: phone.trim().slice(0, 32),
      companyName: companyName.trim().slice(0, 120),
      currency,
      requestedAmount: Number.isFinite(numericAmount) && numericAmount > 0 ? numericAmount : 0,
      purpose: purpose.trim().slice(0, 1000),
      preferredDate: preferredDate.trim().slice(0, 40),
      status: 'Submitted',
      adminNotes: '',
    };

    try {
      let savedToCloud = false;
      if (user) {
        const docId = generateDocumentId('app');
        await setDoc(doc(db, 'applications', docId), {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        const notifId = generateDocumentId('ntf');
        await setDoc(doc(db, 'notifications', notifId), {
          ownerId: user.uid,
          title: `${activeType} received`,
          message: `Reference ${referenceCode} has been logged and is awaiting review by our advisory desk.`,
          category: 'Application',
          read: false,
          createdAt: serverTimestamp(),
        });
        savedToCloud = true;
        payload.id = docId;
      }

      onSubmittedLocal(payload);
      setConfirmation({
        referenceCode,
        type: activeType,
        savedToCloud,
        amount: payload.requestedAmount,
        currency: payload.currency,
        email: payload.email,
      });
      setPurpose('');
      setAmountInput('');
      setPreferredDate('');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'applications');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="animate-soft-in">
      <section className="bg-[#0B1628] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16">
          <p className="text-xs font-medium text-[#DFBC6E] tracking-wide mb-2">
            Online Application Center
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-white text-balance mb-4">
            Submit an Application or Enquiry
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
            Every submission generates a unique reference code. Sign in with Google before submitting to save records directly to your secure dashboard for live status tracking.
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-5 sm:px-8 py-12">
        {/* Form type selector tabs */}
        <div
          role="tablist"
          aria-label="Application form type"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-3 mb-8 border-b border-slate-200"
        >
          {APPLICATION_TABS.map((tab) => (
            <button
              key={tab.type}
              type="button"
              role="tab"
              aria-selected={activeType === tab.type}
              onClick={() => {
                setActiveType(tab.type);
                setConfirmation(null);
                setErrors({});
              }}
              className={`px-4 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeType === tab.type
                  ? 'bg-[#0B1628] text-white border-[#0B1628]'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-[#C9A24B]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {confirmation ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 text-center animate-soft-in">
            <div className="w-14 h-14 rounded-full bg-[#0E7458]/10 text-[#0E7458] flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B1628] mb-2">
              Submission Confirmed
            </h2>
            <p className="text-sm text-slate-600 mb-6 max-w-lg mx-auto leading-relaxed">
              Your <strong>{confirmation.type}</strong> request has been received. Keep your reference code below for advisor correspondence.
            </p>

            <div className="inline-block bg-[#F7F8FA] border border-slate-200 rounded-xl px-6 py-4 mb-6">
              <p className="text-xs text-slate-500 mb-1">Reference Number</p>
              <p className="font-mono text-xl font-semibold text-[#0B1628] tabular-nums">
                {confirmation.referenceCode}
              </p>
              {confirmation.amount > 0 && (
                <p className="text-xs text-slate-600 mt-1 tabular-nums">
                  Requested: {formatMoney(confirmation.amount, confirmation.currency)}
                </p>
              )}
            </div>

            {!confirmation.savedToCloud && (
              <div className="max-w-lg mx-auto mb-6 px-4 py-3 text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-lg text-left leading-relaxed">
                This confirmation is currently saved in this browser session only. To store records securely in your account and receive live advisor updates, please{' '}
                <button
                  type="button"
                  onClick={onRequireSignIn}
                  className="font-semibold underline cursor-pointer"
                >
                  sign in with Google
                </button>{' '}
                or email your reference below.
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-3">
              {confirmation.savedToCloud && (
                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="px-5 py-2.5 text-sm font-semibold bg-[#0B1628] text-white rounded-lg hover:bg-[#12233E] transition-colors cursor-pointer"
                >
                  Track in Dashboard
                </button>
              )}
              <a
                href={`mailto:${content.contactEmail}?subject=${encodeURIComponent(`Ref ${confirmation.referenceCode} — ${confirmation.type}`)}&body=${encodeURIComponent(`Hello AJALA FINANCIAL GROUP,\n\nI submitted a ${confirmation.type} request (${confirmation.referenceCode}).\nEmail: ${confirmation.email}`)}`}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#0B1628] border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
              >
                <Mail className="w-4 h-4" />
                Send Email Copy
              </a>
              <a
                href={sanitizeWhatsappHref(
                  content.whatsappNumber,
                  `Hello AJALA FINANCIAL GROUP, my reference is ${confirmation.referenceCode} (${confirmation.type}).`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#0E7458] border border-[#0E7458]/30 rounded-lg hover:bg-[#0E7458]/5 transition-colors"
              >
                <MessageSquare className="w-4 h-4" />
                Share on WhatsApp
              </a>
              <button
                type="button"
                onClick={() => setConfirmation(null)}
                className="px-5 py-2.5 text-sm font-medium text-slate-600 hover:text-[#0B1628] cursor-pointer"
              >
                Submit Another
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#0B1628]">
                  {tabMeta.label}
                </h2>
                <p className="text-sm text-slate-600 mt-1">{tabMeta.desc}</p>
              </div>
              {!user && (
                <button
                  type="button"
                  onClick={onRequireSignIn}
                  className="px-4 py-2 text-xs font-semibold text-[#0B1628] border border-[#C9A24B] rounded-lg hover:bg-[#C9A24B]/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Sign in to Sync
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="app-name" className="block text-sm font-medium text-[#0B1628] mb-1.5">
                  Full name *
                </label>
                <input
                  id="app-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className={`w-full px-3.5 py-2.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C9A24B] ${
                    errors.fullName ? 'border-red-400' : 'border-slate-300'
                  }`}
                />
                {errors.fullName && <p role="alert" className="text-xs text-red-700 mt-1">{errors.fullName}</p>}
              </div>

              <div>
                <label htmlFor="app-email" className="block text-sm font-medium text-[#0B1628] mb-1.5">
                  Email address *
                </label>
                <input
                  id="app-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className={`w-full px-3.5 py-2.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C9A24B] ${
                    errors.email ? 'border-red-400' : 'border-slate-300'
                  }`}
                />
                {errors.email && <p role="alert" className="text-xs text-red-700 mt-1">{errors.email}</p>}
              </div>

              <div>
                <label htmlFor="app-phone" className="block text-sm font-medium text-[#0B1628] mb-1.5">
                  Phone / WhatsApp number *
                </label>
                <input
                  id="app-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+234 800 000 0000"
                  className={`w-full px-3.5 py-2.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C9A24B] ${
                    errors.phone ? 'border-red-400' : 'border-slate-300'
                  }`}
                />
                {errors.phone && <p role="alert" className="text-xs text-red-700 mt-1">{errors.phone}</p>}
              </div>

              <div>
                <label htmlFor="app-company" className="block text-sm font-medium text-[#0B1628] mb-1.5">
                  Company / organisation (optional)
                </label>
                <input
                  id="app-company"
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Business name if applicable"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C9A24B]"
                />
              </div>

              {tabMeta.needsAmount && (
                <div>
                  <label htmlFor="app-amount" className="block text-sm font-medium text-[#0B1628] mb-1.5">
                    Estimated amount ({currency}) *
                  </label>
                  <div className="flex gap-2">
                    <select
                      aria-label="Currency"
                      value={currency}
                      onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
                      className="px-3 py-2.5 text-sm font-medium border border-slate-300 rounded-lg bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#C9A24B]"
                    >
                      <option value="NGN">NGN ₦</option>
                      <option value="USD">USD $</option>
                    </select>
                    <input
                      id="app-amount"
                      type="number"
                      min={1}
                      value={amountInput}
                      onChange={(e) => setAmountInput(e.target.value)}
                      placeholder="e.g. 500000"
                      className={`flex-1 px-3.5 py-2.5 text-sm font-mono tabular-nums border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C9A24B] ${
                        errors.requestedAmount ? 'border-red-400' : 'border-slate-300'
                      }`}
                    />
                  </div>
                  {errors.requestedAmount && (
                    <p role="alert" className="text-xs text-red-700 mt-1">{errors.requestedAmount}</p>
                  )}
                </div>
              )}

              {tabMeta.needsDate && (
                <div>
                  <label htmlFor="app-date" className="block text-sm font-medium text-[#0B1628] mb-1.5">
                    Preferred consultation date
                  </label>
                  <input
                    id="app-date"
                    type="date"
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C9A24B]"
                  />
                </div>
              )}
            </div>

            <div>
              <label htmlFor="app-purpose" className="block text-sm font-medium text-[#0B1628] mb-1.5">
                Details & objectives *
              </label>
              <textarea
                id="app-purpose"
                rows={4}
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                placeholder="Outline your goals, financing purpose, timeline, or questions..."
                className={`w-full px-3.5 py-2.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C9A24B] ${
                  errors.purpose ? 'border-red-400' : 'border-slate-300'
                }`}
              />
              {errors.purpose && <p role="alert" className="text-xs text-red-700 mt-1">{errors.purpose}</p>}
            </div>

            <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-xs text-slate-500 max-w-md leading-relaxed">
                Submitting an enquiry does not constitute binding credit approval or investment advice. Your information is handled strictly under our Privacy Policy.
              </p>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 text-sm font-semibold bg-[#0B1628] text-white rounded-lg hover:bg-[#12233E] transition-colors disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {submitting ? 'Submitting...' : 'Submit Application'}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
