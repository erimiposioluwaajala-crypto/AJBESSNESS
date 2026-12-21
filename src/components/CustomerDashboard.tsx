import { useEffect, useState } from 'react';
import {
  Bell,
  Check,
  FileText,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Plus,
  ShieldCheck,
  Target,
  Trash2,
  User as UserIcon,
  Wallet,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, generateDocumentId, handleFirestoreError, OperationType } from '../firebase';
import type {
  ActivityCategory,
  ActivityRecord,
  ApplicationRecord,
  AppView,
  CurrencyCode,
  NotificationRecord,
  SavingsCategory,
  SavingsGoalRecord,
  UserProfile,
} from '../types';
import { calculateGoalProgressPercent, formatMoney } from '../utils/finance';
import { AuthGateCard } from './AuthGateCard';

interface CustomerDashboardProps {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  profile: UserProfile | null;
  onProfileUpdated: (profile: UserProfile) => void;
  onSignIn: () => void;
  onSignOut: () => void;
  signingIn: boolean;
  authError: string | null;
  onNavigate: (view: AppView) => void;
  onOpenChat: () => void;
  currency: CurrencyCode;
  ngnPerUsd: number;
}

type DashTab = 'overview' | 'goals' | 'activity' | 'enquiries' | 'notifications' | 'profile';

export function CustomerDashboard({
  user,
  authReady,
  isAdmin,
  profile,
  onProfileUpdated,
  onSignIn,
  onSignOut,
  signingIn,
  authError,
  onNavigate,
  onOpenChat,
  currency,
  ngnPerUsd,
}: CustomerDashboardProps) {
  const [tab, setTab] = useState<DashTab>('overview');
  const [goals, setGoals] = useState<SavingsGoalRecord[]>([]);
  const [activities, setActivities] = useState<ActivityRecord[]>([]);
  const [applications, setApplications] = useState<ApplicationRecord[]>([]);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [loading, setLoading] = useState(false);

  // Add Savings Goal form
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalCurrent, setGoalCurrent] = useState('0');
  const [goalDate, setGoalDate] = useState('2027-12-31');
  const [goalCategory, setGoalCategory] = useState<SavingsCategory>('Wealth Growth');
  const [goalCurrency, setGoalCurrency] = useState<CurrencyCode>(currency);

  // Log Activity form
  const [actLabel, setActLabel] = useState('');
  const [actAmount, setActAmount] = useState('');
  const [actCategory, setActCategory] = useState<ActivityCategory>('Deposit');
  const [actDirection, setActDirection] = useState<'credit' | 'debit'>('credit');

  // Profile form
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [prefCurrency, setPrefCurrency] = useState<CurrencyCode>('NGN');
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.fullName);
      setPhone(profile.phone);
      setCountry(profile.country);
      setCompanyName(profile.companyName);
      setPrefCurrency(profile.preferredCurrency);
    } else if (user) {
      setFullName(user.displayName || '');
    }
  }, [profile, user]);

  useEffect(() => {
    if (!authReady || !user) return;
    let active = true;
    const loadCustomerData = async () => {
      setLoading(true);
      try {
        const [goalsSnap, actsSnap, appsSnap, notifSnap] = await Promise.all([
          getDocs(query(collection(db, 'savingsGoals'), where('ownerId', '==', user.uid), limit(50))),
          getDocs(query(collection(db, 'activities'), where('ownerId', '==', user.uid), limit(50))),
          getDocs(query(collection(db, 'applications'), where('ownerId', '==', user.uid), limit(50))),
          getDocs(query(collection(db, 'notifications'), where('ownerId', '==', user.uid), limit(50))),
        ]);
        if (!active) return;
        setGoals(goalsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as SavingsGoalRecord) })));
        setActivities(actsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as ActivityRecord) })));
        setApplications(appsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as ApplicationRecord) })));
        setNotifications(notifSnap.docs.map((d) => ({ id: d.id, ...(d.data() as NotificationRecord) })));
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'customer-dashboard');
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadCustomerData();
    return () => {
      active = false;
    };
  }, [authReady, user]);

  if (!user) {
    return (
      <AuthGateCard
        title="Customer Dashboard"
        description="Sign in securely with Google to view your private account profile, track savings goals, review financial activity, and monitor submitted applications."
        onSignIn={onSignIn}
        signingIn={signingIn}
        error={authError}
        secondaryNote="Your personal financial records are strictly isolated and never visible to other visitors."
      />
    );
  }

  const totalSavedDisplay = goals.reduce((acc, g) => {
    if (g.currency === currency) return acc + g.currentAmount;
    return acc + (currency === 'NGN' ? g.currentAmount * ngnPerUsd : g.currentAmount / ngnPerUsd);
  }, 0);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetNum = Number(goalTarget);
    const currentNum = Number(goalCurrent) || 0;
    if (goalTitle.trim().length < 2 || !Number.isFinite(targetNum) || targetNum <= 0) return;

    const id = generateDocumentId('goal');
    const record: SavingsGoalRecord = {
      id,
      ownerId: user.uid,
      title: goalTitle.trim().slice(0, 100),
      targetAmount: targetNum,
      currentAmount: Math.max(0, currentNum),
      currency: goalCurrency,
      targetDate: goalDate || '2027-12-31',
      category: goalCategory,
    };
    try {
      await setDoc(doc(db, 'savingsGoals', id), {
        ownerId: record.ownerId,
        title: record.title,
        targetAmount: record.targetAmount,
        currentAmount: record.currentAmount,
        currency: record.currency,
        targetDate: record.targetDate,
        category: record.category,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setGoals((prev) => [record, ...prev]);
      setGoalTitle('');
      setGoalTarget('');
      setGoalCurrent('0');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'savingsGoals');
    }
  };

  const handleTopUpGoal = async (goal: SavingsGoalRecord, addAmount: number) => {
    if (!goal.id || addAmount <= 0) return;
    const nextAmount = goal.currentAmount + addAmount;
    try {
      await updateDoc(doc(db, 'savingsGoals', goal.id), {
        currentAmount: nextAmount,
        updatedAt: serverTimestamp(),
      });
      const actId = generateDocumentId('act');
      const todayLabel = new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
      const actRecord: ActivityRecord = {
        id: actId,
        ownerId: user.uid,
        label: `Contribution to ${goal.title}`.slice(0, 120),
        category: 'Savings Transfer',
        amount: addAmount,
        currency: goal.currency,
        direction: 'credit',
        dateLabel: todayLabel,
        status: 'Completed',
      };
      await setDoc(doc(db, 'activities', actId), {
        ownerId: actRecord.ownerId,
        label: actRecord.label,
        category: actRecord.category,
        amount: actRecord.amount,
        currency: actRecord.currency,
        direction: actRecord.direction,
        dateLabel: actRecord.dateLabel,
        status: actRecord.status,
        createdAt: serverTimestamp(),
      });
      setGoals((prev) => prev.map((g) => (g.id === goal.id ? { ...g, currentAmount: nextAmount } : g)));
      setActivities((prev) => [actRecord, ...prev]);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'savingsGoals');
    }
  };

  const handleDeleteGoal = async (goalId?: string) => {
    if (!goalId) return;
    try {
      await deleteDoc(doc(db, 'savingsGoals', goalId));
      setGoals((prev) => prev.filter((g) => g.id !== goalId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'savingsGoals');
    }
  };

  const handleAddActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = Number(actAmount);
    if (actLabel.trim().length < 2 || !Number.isFinite(amountNum) || amountNum <= 0) return;
    const actId = generateDocumentId('act');
    const dateLabel = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    const record: ActivityRecord = {
      id: actId,
      ownerId: user.uid,
      label: actLabel.trim().slice(0, 120),
      category: actCategory,
      amount: amountNum,
      currency,
      direction: actDirection,
      dateLabel,
      status: 'Completed',
    };
    try {
      await setDoc(doc(db, 'activities', actId), {
        ownerId: record.ownerId,
        label: record.label,
        category: record.category,
        amount: record.amount,
        currency: record.currency,
        direction: record.direction,
        dateLabel: record.dateLabel,
        status: record.status,
        createdAt: serverTimestamp(),
      });
      setActivities((prev) => [record, ...prev]);
      setActLabel('');
      setActAmount('');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'activities');
    }
  };

  const handleMarkRead = async (item: NotificationRecord) => {
    if (!item.id || item.read) return;
    try {
      await updateDoc(doc(db, 'notifications', item.id), { read: true });
      setNotifications((prev) => prev.map((n) => (n.id === item.id ? { ...n, read: true } : n)));
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'notifications');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 1) return;
    const updated: UserProfile = {
      uid: user.uid,
      fullName: fullName.trim().slice(0, 120),
      email: user.email || profile?.email || '',
      phone: phone.trim().slice(0, 32),
      country: country.trim().slice(0, 80),
      companyName: companyName.trim().slice(0, 120),
      preferredCurrency: prefCurrency,
      accountStatus: profile?.accountStatus || 'Active',
    };
    try {
      if (profile) {
        await updateDoc(doc(db, 'users', user.uid), {
          fullName: updated.fullName,
          phone: updated.phone,
          country: updated.country,
          companyName: updated.companyName,
          preferredCurrency: updated.preferredCurrency,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(doc(db, 'users', user.uid), {
          ...updated,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      onProfileUpdated(updated);
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 3000);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'users');
    }
  };

  const sidebarItems: { id: DashTab; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'goals', label: 'Savings Goals', icon: Target },
    { id: 'activity', label: 'Financial Activity', icon: Wallet },
    { id: 'enquiries', label: 'Enquiries & Requests', icon: FileText },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
    { id: 'profile', label: 'Profile Settings', icon: UserIcon },
  ];

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 animate-soft-in">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <aside className="lg:w-64 shrink-0">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 sticky top-24">
            <div className="pb-4 mb-4 border-b border-slate-200">
              <p className="text-xs text-[#8F6A1D] font-medium">Customer Account</p>
              <p className="text-sm font-semibold text-[#0B1628] truncate mt-0.5">
                {profile?.fullName || user.displayName || user.email}
              </p>
              <p className="text-xs text-slate-500 truncate">{user.email}</p>
            </div>

            <nav aria-label="Dashboard navigation" className="space-y-1">
              {sidebarItems.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0B1628] text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5 truncate">
                      <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#DFBC6E]' : 'text-slate-500'}`} />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge && item.badge > 0 ? (
                      <span className={`font-mono text-[11px] tabular-nums ${active ? 'text-[#DFBC6E]' : 'text-[#0E7458]'}`}>
                        {item.badge}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </nav>

            <div className="mt-5 pt-4 border-t border-slate-200 space-y-2">
              <button
                type="button"
                onClick={onOpenChat}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-[#0E7458] hover:bg-[#0E7458]/5 rounded-lg transition-colors cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                Live Support Chat
              </button>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-[#8F6A1D] hover:bg-[#C9A24B]/10 rounded-lg transition-colors cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Switch to Admin Console
                </button>
              )}
              <button
                type="button"
                onClick={onSignOut}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 min-w-0 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B1628]">
                {sidebarItems.find((s) => s.id === tab)?.label}
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Account status: {profile?.accountStatus || 'Active'} · Preferred currency: {profile?.preferredCurrency || currency}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('apply')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#0B1628] text-white rounded-lg hover:bg-[#12233E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#DFBC6E]" />
              New Service Request
            </button>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-28 rounded-xl bg-slate-200/70 animate-pulse" />
              ))}
            </div>
          ) : (
            <>
              {tab === 'overview' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-white border border-slate-200 rounded-xl p-5">
                      <p className="text-xs text-slate-500 mb-1">Total Tracked Savings</p>
                      <p className="font-mono text-2xl font-semibold text-[#0B1628] tabular-nums">
                        {formatMoney(totalSavedDisplay, currency, true)}
                      </p>
                      <p className="text-xs text-[#0E7458] mt-1">{goals.length} active goals</p>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-xl p-5">
                      <p className="text-xs text-slate-500 mb-1">Submitted Enquiries</p>
                      <p className="font-mono text-2xl font-semibold text-[#0B1628] tabular-nums">
                        {applications.length}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        {applications.filter((a) => a.status === 'Submitted' || a.status === 'Under Review').length} open for review
                      </p>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-xl p-5">
                      <p className="text-xs text-slate-500 mb-1">Unread Notifications</p>
                      <p className="font-mono text-2xl font-semibold text-[#0B1628] tabular-nums">
                        {unreadCount}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">{activities.length} ledger entries</p>
                    </div>
                  </div>

                  {/* Quick snapshot of recent enquiries */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-base font-semibold text-[#0B1628]">Recent Enquiries</h2>
                      <button
                        type="button"
                        onClick={() => setTab('enquiries')}
                        className="text-xs font-semibold text-[#0E7458] hover:underline cursor-pointer"
                      >
                        View all
                      </button>
                    </div>
                    {applications.length === 0 ? (
                      <p className="text-sm text-slate-500 py-4">
                        No applications submitted yet. Use “New Service Request” to submit a loan, financing, or advisory enquiry.
                      </p>
                    ) : (
                      <div className="divide-y divide-slate-200">
                        {applications.slice(0, 4).map((app) => (
                          <div key={app.id || app.referenceCode} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
                            <div>
                              <p className="font-medium text-[#0B1628]">{app.type}</p>
                              <p className="text-xs text-slate-500 font-mono tabular-nums">
                                {app.referenceCode} · {app.requestedAmount > 0 ? formatMoney(app.requestedAmount, app.currency) : 'Consultation'}
                              </p>
                            </div>
                            <span className="text-xs font-medium text-[#0E7458]">{app.status}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {tab === 'goals' && (
                <div className="space-y-6">
                  <form
                    onSubmit={handleCreateGoal}
                    className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
                  >
                    <h2 className="text-base font-semibold text-[#0B1628]">Create Savings Goal</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      <input
                        type="text"
                        required
                        value={goalTitle}
                        onChange={(e) => setGoalTitle(e.target.value)}
                        placeholder="Goal title (e.g. Education Reserve)"
                        aria-label="Goal title"
                        className="px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C9A24B]"
                      />
                      <select
                        value={goalCategory}
                        onChange={(e) => setGoalCategory(e.target.value as SavingsCategory)}
                        aria-label="Goal category"
                        className="px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#C9A24B]"
                      >
                        {['Emergency Reserve', 'Education', 'Real Estate', 'Business Expansion', 'Retirement', 'Wealth Growth'].map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                      <select
                        value={goalCurrency}
                        onChange={(e) => setGoalCurrency(e.target.value as CurrencyCode)}
                        aria-label="Goal currency"
                        className="px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#C9A24B]"
                      >
                        <option value="NGN">NGN (₦)</option>
                        <option value="USD">USD ($)</option>
                      </select>
                      <input
                        type="number"
                        required
                        min={1}
                        value={goalTarget}
                        onChange={(e) => setGoalTarget(e.target.value)}
                        placeholder="Target amount"
                        aria-label="Target amount"
                        className="px-3.5 py-2.5 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C9A24B]"
                      />
                      <input
                        type="number"
                        min={0}
                        value={goalCurrent}
                        onChange={(e) => setGoalCurrent(e.target.value)}
                        placeholder="Starting amount"
                        aria-label="Starting amount"
                        className="px-3.5 py-2.5 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C9A24B]"
                      />
                      <input
                        type="date"
                        value={goalDate}
                        onChange={(e) => setGoalDate(e.target.value)}
                        aria-label="Target date"
                        className="px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C9A24B]"
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-5 py-2.5 text-sm font-semibold bg-[#0B1628] text-white rounded-lg hover:bg-[#12233E] transition-colors cursor-pointer"
                    >
                      Save Goal
                    </button>
                  </form>

                  {goals.length === 0 ? (
                    <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-10 text-center text-sm text-slate-500">
                      No savings goals created yet. Add your first target above to start tracking progress.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {goals.map((goal) => {
                        const pct = calculateGoalProgressPercent(goal.currentAmount, goal.targetAmount);
                        const step = goal.currency === 'NGN' ? 50000 : 100;
                        return (
                          <div key={goal.id} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <p className="text-xs text-[#8F6A1D] font-medium">
                                  {goal.category} · Due {goal.targetDate}
                                </p>
                                <h3 className="text-base font-semibold text-[#0B1628] mt-0.5">{goal.title}</h3>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleDeleteGoal(goal.id)}
                                aria-label={`Delete ${goal.title}`}
                                className="p-1.5 text-slate-400 hover:text-red-700 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                            <div>
                              <div className="flex items-center justify-between text-xs mb-1.5 tabular-nums">
                                <span className="font-mono font-semibold text-[#0B1628]">
                                  {formatMoney(goal.currentAmount, goal.currency)}
                                </span>
                                <span className="text-slate-500">
                                  of {formatMoney(goal.targetAmount, goal.currency)} ({pct}%)
                                </span>
                              </div>
                              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                                <div className="h-full bg-[#0E7458] transition-all" style={{ width: `${pct}%` }} />
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleTopUpGoal(goal, step)}
                              className="text-xs font-semibold text-[#0E7458] hover:underline cursor-pointer"
                            >
                              + Record {formatMoney(step, goal.currency)} contribution
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {tab === 'activity' && (
                <div className="space-y-6">
                  <form onSubmit={handleAddActivity} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                    <h2 className="text-base font-semibold text-[#0B1628]">Record Financial Activity</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                      <input
                        type="text"
                        required
                        value={actLabel}
                        onChange={(e) => setActLabel(e.target.value)}
                        placeholder="Description"
                        aria-label="Activity description"
                        className="sm:col-span-2 px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                      />
                      <input
                        type="number"
                        required
                        min={1}
                        value={actAmount}
                        onChange={(e) => setActAmount(e.target.value)}
                        placeholder={`Amount (${currency})`}
                        aria-label="Activity amount"
                        className="px-3.5 py-2.5 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
                      />
                      <select
                        value={actCategory}
                        onChange={(e) => {
                          const cat = e.target.value as ActivityCategory;
                          setActCategory(cat);
                          setActDirection(cat === 'Withdrawal' || cat === 'Advisory Fee' ? 'debit' : 'credit');
                        }}
                        aria-label="Activity category"
                        className="px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
                      >
                        {['Deposit', 'Savings Transfer', 'Dividend', 'Financing Disbursement', 'Advisory Fee', 'Withdrawal'].map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                    <button
                      type="submit"
                      className="px-5 py-2.5 text-sm font-semibold bg-[#0B1628] text-white rounded-lg hover:bg-[#12233E] cursor-pointer"
                    >
                      Add Entry
                    </button>
                  </form>

                  <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                    {activities.length === 0 ? (
                      <p className="p-8 text-center text-sm text-slate-500">
                        No financial activity logged yet.
                      </p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                            <tr>
                              <th className="text-left px-5 py-3 font-medium">Description</th>
                              <th className="text-left px-5 py-3 font-medium">Category</th>
                              <th className="text-left px-5 py-3 font-medium">Date</th>
                              <th className="text-right px-5 py-3 font-medium">Amount</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200">
                            {activities.map((a) => (
                              <tr key={a.id} className="hover:bg-slate-50">
                                <td className="px-5 py-3 font-medium text-[#0B1628]">{a.label}</td>
                                <td className="px-5 py-3 text-slate-600">{a.category}</td>
                                <td className="px-5 py-3 text-slate-500 tabular-nums">{a.dateLabel}</td>
                                <td
                                  className={`px-5 py-3 text-right font-mono font-semibold tabular-nums ${
                                    a.direction === 'credit' ? 'text-[#0E7458]' : 'text-slate-800'
                                  }`}
                                >
                                  {a.direction === 'credit' ? '+' : '-'}
                                  {formatMoney(a.amount, a.currency)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {tab === 'enquiries' && (
                <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                  {applications.length === 0 ? (
                    <div className="p-10 text-center text-sm text-slate-500">
                      No enquiry history found for this account yet.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-200">
                      {applications.map((app) => (
                        <div key={app.id || app.referenceCode} className="p-5 sm:p-6 space-y-2">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div>
                              <p className="font-mono text-xs text-[#8F6A1D]">{app.referenceCode}</p>
                              <h3 className="text-base font-semibold text-[#0B1628]">{app.type}</h3>
                            </div>
                            <span className="text-xs font-semibold text-[#0E7458]">{app.status}</span>
                          </div>
                          <p className="text-sm text-slate-600 leading-relaxed">{app.purpose}</p>
                          {app.requestedAmount > 0 && (
                            <p className="text-xs text-slate-500 font-mono tabular-nums">
                              Amount: {formatMoney(app.requestedAmount, app.currency)}
                            </p>
                          )}
                          {app.adminNotes && (
                            <div className="mt-2 pt-2 border-t border-slate-100 text-xs text-slate-700">
                              <span className="font-semibold text-[#0B1628]">Advisor Note:</span> {app.adminNotes}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {tab === 'notifications' && (
                <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-200">
                  {notifications.length === 0 ? (
                    <p className="p-10 text-center text-sm text-slate-500">
                      You have no notifications at the moment.
                    </p>
                  ) : (
                    notifications.map((n) => (
                      <div key={n.id} className={`p-5 flex items-start justify-between gap-4 ${n.read ? 'opacity-70' : ''}`}>
                        <div>
                          <p className="text-xs font-medium text-[#8F6A1D] mb-0.5">
                            {n.category} · {n.read ? 'Read' : 'Unread'}
                          </p>
                          <h3 className="text-sm font-semibold text-[#0B1628]">{n.title}</h3>
                          <p className="text-sm text-slate-600 mt-1">{n.message}</p>
                        </div>
                        {!n.read && (
                          <button
                            type="button"
                            onClick={() => handleMarkRead(n)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E7458] whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Mark read
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}

              {tab === 'profile' && (
                <form onSubmit={handleSaveProfile} className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="prof-name" className="block text-sm font-medium text-[#0B1628] mb-1.5">
                        Full name
                      </label>
                      <input
                        id="prof-name"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label htmlFor="prof-email" className="block text-sm font-medium text-[#0B1628] mb-1.5">
                        Email (managed by Google)
                      </label>
                      <input
                        id="prof-email"
                        type="email"
                        disabled
                        value={user.email || ''}
                        className="w-full px-3.5 py-2.5 text-sm bg-slate-50 text-slate-500 border border-slate-200 rounded-lg"
                      />
                    </div>
                    <div>
                      <label htmlFor="prof-phone" className="block text-sm font-medium text-[#0B1628] mb-1.5">
                        Phone number
                      </label>
                      <input
                        id="prof-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+234 800 000 0000"
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label htmlFor="prof-country" className="block text-sm font-medium text-[#0B1628] mb-1.5">
                        Country
                      </label>
                      <input
                        id="prof-country"
                        type="text"
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        placeholder="Nigeria"
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label htmlFor="prof-company" className="block text-sm font-medium text-[#0B1628] mb-1.5">
                        Company / business
                      </label>
                      <input
                        id="prof-company"
                        type="text"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label htmlFor="prof-currency" className="block text-sm font-medium text-[#0B1628] mb-1.5">
                        Preferred currency
                      </label>
                      <select
                        id="prof-currency"
                        value={prefCurrency}
                        onChange={(e) => setPrefCurrency(e.target.value as CurrencyCode)}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
                      >
                        <option value="NGN">Nigerian Naira (₦)</option>
                        <option value="USD">US Dollar ($)</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 pt-2">
                    <button
                      type="submit"
                      className="px-5 py-2.5 text-sm font-semibold bg-[#0B1628] text-white rounded-lg hover:bg-[#12233E] cursor-pointer"
                    >
                      Save Profile Changes
                    </button>
                    {profileSaved && (
                      <span role="status" className="text-xs font-medium text-[#0E7458]">
                        Profile updated securely.
                      </span>
                    )}
                  </div>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
