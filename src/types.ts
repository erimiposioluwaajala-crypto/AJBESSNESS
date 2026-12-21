export type CurrencyCode = 'NGN' | 'USD';

export type ServiceCategory = 'Personal' | 'Business' | 'Wealth' | 'Advisory';

export type ApplicationType =
  | 'Customer Registration'
  | 'Loan Application'
  | 'Business Financing'
  | 'Investment Consultation'
  | 'Financial Advisory'
  | 'General Enquiry'
  | 'Service Request';

export type ApplicationStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Approved'
  | 'Declined'
  | 'Resolved';

export type SavingsCategory =
  | 'Emergency Reserve'
  | 'Education'
  | 'Real Estate'
  | 'Business Expansion'
  | 'Retirement'
  | 'Wealth Growth';

export type ActivityCategory =
  | 'Deposit'
  | 'Savings Transfer'
  | 'Advisory Fee'
  | 'Financing Disbursement'
  | 'Dividend'
  | 'Withdrawal';

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  country: string;
  companyName: string;
  preferredCurrency: CurrencyCode;
  accountStatus: 'Active' | 'Pending Verification' | 'Suspended';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FinancialServiceItem {
  id: string;
  numberLabel: string;
  title: string;
  category: ServiceCategory;
  summary: string;
  description: string;
  benefits: string[];
  eligibility: string[];
  minAmountUsd: number;
  featured: boolean;
  active: boolean;
  updatedAt?: unknown;
}

export interface SiteContent {
  heroHeadline: string;
  heroSubheadline: string;
  introHeading: string;
  introBody: string;
  contactEmail: string;
  contactPhone: string;
  whatsappNumber: string;
  officeAddress: string;
  regulatoryNotice: string;
  exchangeRateNgnPerUsd: number;
  updatedAt?: unknown;
}

export interface ApplicationRecord {
  id?: string;
  referenceCode: string;
  ownerId: string;
  type: ApplicationType;
  fullName: string;
  email: string;
  phone: string;
  companyName: string;
  currency: CurrencyCode;
  requestedAmount: number;
  purpose: string;
  preferredDate: string;
  status: ApplicationStatus;
  adminNotes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SavingsGoalRecord {
  id?: string;
  ownerId: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  currency: CurrencyCode;
  targetDate: string;
  category: SavingsCategory;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ActivityRecord {
  id?: string;
  ownerId: string;
  label: string;
  category: ActivityCategory;
  amount: number;
  currency: CurrencyCode;
  direction: 'credit' | 'debit';
  dateLabel: string;
  status: 'Completed' | 'Pending';
  createdAt?: unknown;
}

export interface NotificationRecord {
  id?: string;
  ownerId: string;
  title: string;
  message: string;
  category: 'Application' | 'Account' | 'Advisory' | 'Support';
  read: boolean;
  createdAt?: unknown;
}

export interface ReviewRecord {
  id?: string;
  ownerId: string;
  authorName: string;
  roleTitle: string;
  rating: number;
  comment: string;
  approved: boolean;
  createdAt?: unknown;
}

export interface SupportThreadRecord {
  id?: string;
  ownerId: string;
  customerName: string;
  customerEmail: string;
  lastMessage: string;
  status: 'Open' | 'Resolved';
  unreadForAdmin: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SupportMessageRecord {
  id?: string;
  senderId: string;
  senderName: string;
  senderRole: 'customer' | 'admin';
  text: string;
  createdAt?: unknown;
}

export type AppView =
  | 'home'
  | 'services'
  | 'apply'
  | 'dashboard'
  | 'admin'
  | 'privacy'
  | 'terms';
