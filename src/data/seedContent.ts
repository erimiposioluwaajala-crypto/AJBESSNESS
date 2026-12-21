import type { FinancialServiceItem, ReviewRecord, SiteContent } from '../types';

export const DEFAULT_SITE_CONTENT: SiteContent = {
  heroHeadline: 'BUILD YOUR FUTURE. GROW YOUR WEALTH.',
  heroSubheadline:
    'Structured financial planning, disciplined capital strategies, business financing enquiries, and executive advisory for individuals, entrepreneurs, and growing enterprises.',
  introHeading: 'Disciplined guidance built for lasting financial progress',
  introBody:
    'AJALA FINANCIAL GROUP partners with ambitious families, founders, and institutions to turn income into resilient capital. Through transparent advisory frameworks, goal-aligned savings planning, and business financing readiness, we bring institutional clarity to every financial milestone.',
  contactEmail: 'advisory@ajalafinancialgroup.com',
  contactPhone: '+234 (0) 800 252 5247',
  whatsappNumber: '2348002525247',
  officeAddress: '14 Victoria Island Financial Crescent, Lagos, Nigeria · London Representative Desk',
  regulatoryNotice:
    'Important Disclosure: AJALA FINANCIAL GROUP provides financial planning, educational resources, advisory coordination, and financing enquiry services. Regulated deposit-taking, investment management, or lending products are delivered strictly through appropriately licensed and authorised partner institutions in applicable jurisdictions.',
  exchangeRateNgnPerUsd: 1580,
};

export const DEFAULT_SERVICES: FinancialServiceItem[] = [
  {
    id: 'personal-financial-planning',
    numberLabel: '01',
    title: 'Personal Financial Planning',
    category: 'Personal',
    summary: 'Cash-flow blueprints, household budgeting, emergency reserves, and milestone planning.',
    description:
      'Build a structured financial roadmap around your income, obligations, family milestones, and long-term independence goals. Advisors help establish realistic savings ratios, debt payoff schedules, and multi-year liquidity targets.',
    benefits: [
      'Comprehensive cash-flow and net-worth assessment',
      'Six-to-twelve month emergency liquidity strategy',
      'Quarterly milestone check-ins and plan adjustments',
      'Dual-currency household planning (NGN & USD)',
    ],
    eligibility: [
      'Individuals, professionals, and households aged 18+',
      'Verifiable primary income stream or asset statement',
      'Completion of introductory discovery questionnaire',
    ],
    minAmountUsd: 500,
    featured: true,
    active: true,
  },
  {
    id: 'business-financing',
    numberLabel: '02',
    title: 'Business Financing',
    category: 'Business',
    summary: 'Working-capital readiness, equipment finance structuring, and lender introduction enquiries.',
    description:
      'Prepare your enterprise for growth capital. We structure financial documentation, evaluate repayment capacity, and coordinate business financing enquiries for expansion, inventory cycles, or capital equipment through authorised lending partners.',
    benefits: [
      'Structured financing memorandum preparation',
      'Cash-flow stress testing and tenure modeling',
      'Access to vetted institutional partner enquiry channels',
      'Transparent fee and term-sheet review support',
    ],
    eligibility: [
      'Registered SME or corporate entity operating 12+ months',
      'Six months of recent business bank statements',
      'Clear deployment purpose and repayment source',
    ],
    minAmountUsd: 5000,
    featured: true,
    active: true,
  },
  {
    id: 'investment-education',
    numberLabel: '03',
    title: 'Investment Education',
    category: 'Wealth',
    summary: 'Practical briefings on diversification, compounding, fixed income, and risk discipline.',
    description:
      'Make informed financial decisions without guesswork. Our structured learning tracks cover asset-class fundamentals, inflation protection, currency exposure, and behavioral discipline for first-time savers and seasoned professionals alike.',
    benefits: [
      'Interactive risk-profile and compounding workshops',
      'Plain-language asset allocation frameworks',
      'Quarterly macroeconomic and FX briefings',
      'Dedicated session materials and reference checklists',
    ],
    eligibility: [
      'Open to individuals, student cohorts, and corporate teams',
      'No minimum portfolio balance required',
      'Educational scope only — non-discretionary guidance',
    ],
    minAmountUsd: 0,
    featured: false,
    active: true,
  },
  {
    id: 'wealth-management',
    numberLabel: '04',
    title: 'Wealth Management',
    category: 'Wealth',
    summary: 'Multi-generational capital coordination, asset allocation reviews, and legacy planning.',
    description:
      'Safeguard and steward accumulated wealth across market cycles. We coordinate holistic portfolio reviews, liquidity buckets, estate documentation readiness, and authorised asset-manager introductions tailored to your long-term objectives.',
    benefits: [
      'Consolidated balance-sheet tracking across asset types',
      'Risk-adjusted diversification and rebalancing guidance',
      'Succession and education trust readiness planning',
      'Dedicated senior advisor relationship coordination',
    ],
    eligibility: [
      'Established professionals, founders, and family offices',
      'Completed suitability and jurisdiction verification',
      'Regulated custody handled via authorised partner firms',
    ],
    minAmountUsd: 25000,
    featured: true,
    active: true,
  },
  {
    id: 'savings-plans',
    numberLabel: '05',
    title: 'Savings Plans',
    category: 'Personal',
    summary: 'Goal-based target tracking for education, housing, emergencies, and retirement reserves.',
    description:
      'Turn broad aspirations into scheduled monthly targets. Track dedicated savings goals inside your secure dashboard across currencies, set completion dates, and model expected compounding horizons before committing capital.',
    benefits: [
      'Personal goal dashboard with real-time progress tracking',
      'Separate buckets for education, property, and reserves',
      'Compound projection estimator built for NGN and USD',
      'Automated reminder schedules for contribution discipline',
    ],
    eligibility: [
      'Registered AJALA portal members',
      'Flexible target sizes from entry reserve to enterprise fund',
      'Self-tracked planning tools; deposits held with licensed banks',
    ],
    minAmountUsd: 100,
    featured: false,
    active: true,
  },
  {
    id: 'financial-consulting',
    numberLabel: '06',
    title: 'Financial Consulting',
    category: 'Advisory',
    summary: 'Cost optimization, treasury reviews, debt restructuring analysis, and reporting clarity.',
    description:
      'Independent financial diagnostics for individuals and mid-market firms seeking stronger margins, cleaner reporting, and healthier balance sheets. Every engagement concludes with a prioritized 90-day implementation roadmap.',
    benefits: [
      'Margin and operating-expense diagnostic review',
      'Debt consolidation and refinancing scenario analysis',
      'Board-ready financial KPI templates and forecasts',
      'Direct one-on-one implementation checkpoints',
    ],
    eligibility: [
      'Individuals with complex cash flows or registered businesses',
      'Availability of basic historical expense summaries',
      'Signed engagement letter and confidentiality scope',
    ],
    minAmountUsd: 1000,
    featured: false,
    active: true,
  },
  {
    id: 'business-advisory',
    numberLabel: '07',
    title: 'Business Advisory',
    category: 'Business',
    summary: 'Governance structure, financial controls, expansion modeling, and investor readiness.',
    description:
      'Partner with experienced financial strategists as you scale into new markets, launch product lines, or prepare for institutional diligence. We sharpen unit economics, internal controls, and three-year financial projections.',
    benefits: [
      'Three-year scenario financial modeling (base, upside, stress)',
      'Pricing strategy and unit-economics benchmarking',
      'Investor data-room and governance readiness checklists',
      'Ongoing executive advisory retainer options',
    ],
    eligibility: [
      'Startups post-revenue, SMEs, and multi-branch enterprises',
      'Leadership commitment to quarterly governance reviews',
    ],
    minAmountUsd: 2500,
    featured: true,
    active: true,
  },
  {
    id: 'loan-enquiries',
    numberLabel: '08',
    title: 'Loan Enquiries',
    category: 'Personal',
    summary: 'Pre-qualification guidance for personal, education, mortgage, and bridge enquiries.',
    description:
      'Understand your borrowing capacity before you submit formal paperwork. Estimate monthly repayments interactively, organize supporting documentation, and route loan enquiries through authorised lending partner channels.',
    benefits: [
      'Instant interactive monthly repayment estimator',
      'Clear affordability and debt-to-income guidance',
      'Streamlined online enquiry submission with reference tracking',
      'Status updates directly in your customer dashboard',
    ],
    eligibility: [
      'Adults aged 21–65 with verifiable income',
      'Valid government-issued identification',
      'Credit approval subject to licensed lender underwriting',
    ],
    minAmountUsd: 500,
    featured: false,
    active: true,
  },
];

export const DEFAULT_STATS = [
  { label: 'Advisory Frameworks Delivered', value: '1,400+', detail: 'Individuals & SMEs since 2019' },
  { label: 'Client Retention Rate', value: '94.6%', detail: 'Annual advisory renewals (2025)' },
  { label: 'Currencies Supported', value: 'NGN · USD', detail: 'Unified dual-currency planning' },
  { label: 'Response Standard', value: '< 24 hrs', detail: 'Dedicated enquiry acknowledgement' },
];

export const DEFAULT_TRUST_PILLARS = [
  {
    number: '01',
    title: 'Transparent Disclosures',
    body: 'Clear distinction between educational planning, advisory consulting, and regulated third-party products delivered exclusively by licensed partners.',
  },
  {
    number: '02',
    title: 'Protected Client Records',
    body: 'Role-isolated authentication, encrypted transit, and strict access controls ensure personal applications and savings plans remain strictly private.',
  },
  {
    number: '03',
    title: 'Dual-Currency Fluency',
    body: 'Model household budgets, capital reserves, and business expansion plans simultaneously across Nigerian Naira (₦) and US Dollars ($).',
  },
  {
    number: '04',
    title: 'Human Advisory Accountability',
    body: 'Every submitted application receives a tracked reference ID, structured review notes, and direct access to WhatsApp and live desk support.',
  },
];

export const DEFAULT_TESTIMONIALS: ReviewRecord[] = [
  {
    id: 'seed-rev-1',
    ownerId: 'institutional',
    authorName: 'Adebayo Ogunleye',
    roleTitle: 'Managing Director, Crestline Logistics Ltd',
    rating: 5,
    comment:
      'AJALA FINANCIAL GROUP rebuilt our cash-flow forecast and structured our expansion financing enquiry in three weeks. Our working capital cycle improved markedly within the first quarter.',
    approved: true,
  },
  {
    id: 'seed-rev-2',
    ownerId: 'institutional',
    authorName: 'Chidinma Okafor',
    roleTitle: 'Consultant Paediatrician & Private Client',
    rating: 5,
    comment:
      'The dual-currency savings tracker and quarterly personal planning reviews gave my family clarity on education funding and emergency reserves without confusing jargon.',
    approved: true,
  },
  {
    id: 'seed-rev-3',
    ownerId: 'institutional',
    authorName: 'Ibrahim Danjuma',
    roleTitle: 'Co-Founder, Northbridge Agro Processing',
    rating: 5,
    comment:
      'Their business advisory desk helped tighten our supplier margins and prepare investor-ready statements. Having direct WhatsApp and portal tracking made collaboration effortless.',
    approved: true,
  },
];

export const DEFAULT_FAQS = [
  {
    q: 'Are deposits or investments held directly by AJALA FINANCIAL GROUP?',
    a: 'AJALA FINANCIAL GROUP focuses on financial planning, investment education, advisory consulting, savings goal tracking, and financing enquiry coordination. Any regulated deposit-taking, custody, investment management, or credit underwriting is executed strictly through appropriately licensed and authorised partner institutions.',
  },
  {
    q: 'Can I plan in both Nigerian Naira (₦) and US Dollars ($)?',
    a: 'Yes. Use the currency switcher across the site, service estimates, savings projection calculator, and loan estimator to model plans in NGN (₦), USD ($), or review dual-currency figures using the reference exchange rate maintained in the platform.',
  },
  {
    q: 'How do I track a loan application or financing enquiry after submitting?',
    a: 'Sign in with Google to access your secure Customer Dashboard. Every submitted application receives a unique reference code (for example, AFG-LON-48219) and shows live review status updates and advisor notes.',
  },
  {
    q: 'How is my personal financial information protected?',
    a: 'Customer profiles, applications, savings goals, financial activity entries, and support messages are secured behind authenticated, owner-isolated access rules. Sensitive personal information is never displayed on public pages.',
  },
  {
    q: 'How quickly does an advisor respond to enquiries or live chat messages?',
    a: 'Standard online enquiries and bookings receive acknowledgement within one business day. For urgent assistance, you can reach the advisory desk directly via our WhatsApp link or the in-app live support drawer.',
  },
];

export const MEDIA_ASSETS = {
  heroSkyline: '/src/assets/images/hero_ajala_skyline_1797882084200.jpg',
  advisoryBoardroom: '/src/assets/images/advisory_boardroom_1797882084699.jpg',
  businessFinancing: '/src/assets/images/business_financing_1797882085214.jpg',
  wealthArchitecture: '/src/assets/images/wealth_architecture_1797882085839.jpg',
};
