import { useEffect, useState } from 'react';
import {
  BarChart3,
  Briefcase,
  Check,
  FileText,
  Globe,
  LogOut,
  MessageSquare,
  Send,
  Star,
  Trash2,
  Users,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db, generateDocumentId, handleFirestoreError, OperationType } from '../firebase';
import { DEFAULT_SERVICES } from '../data/seedContent';
import type {
  ApplicationRecord,
  ApplicationStatus,
  CurrencyCode,
  FinancialServiceItem,
  ReviewRecord,
  ServiceCategory,
  SiteContent,
  SupportMessageRecord,
  SupportThreadRecord,
  UserProfile,
} from '../types';
import { formatMoney } from '../utils/finance';
import { AuthGateCard } from './AuthGateCard';

interface AdminDashboardProps {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  signingIn: boolean;
  authError: string | null;
  siteContent: SiteContent;
  onSiteContentUpdated: (next: SiteContent) => void;
  services: FinancialServiceItem[];
  onServicesUpdated: (next: FinancialServiceItem[]) => void;
  currency: CurrencyCode;
}

type AdminTab = 'reports' | 'applications' | 'customers' | 'services' | 'content' | 'reviews' | 'support';

export function AdminDashboard({
  user,
  authReady,
  isAdmin,
  onSignIn,
  onSignOut,
  signingIn,
  authError,
  siteContent,
  onSiteContentUpdated,
  services,
  onServicesUpdated,
  currency,
}: AdminDashboardProps) {
  const [tab, setTab] = useState<AdminTab>('reports');
  const [applications, setApplications] = useState<ApplicationRecord[]>([]);
  const [customers, setCustomers] = useState<UserProfile[]>([]);
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [threads, setThreads] = useState<SupportThreadRecord[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [threadMessages, setThreadMessages] = useState<SupportMessageRecord[]>([]);
  const [replyDraft, setReplyDraft] = useState('');
  const [loading, setLoading] = useState(false);

  // Filters & notes
  const [statusFilter, setStatusFilter] = useState<'All' | ApplicationStatus>('All');
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});

  // Content CMS state
  const [contentForm, setContentForm] = useState<SiteContent>(siteContent);
  const [contentSaved, setContentSaved] = useState(false);

  // Service CMS form
  const [srvTitle, setSrvTitle] = useState('');
  const [srvCategory, setSrvCategory] = useState<ServiceCategory>('Advisory');
  const [srvSummary, setSrvSummary] = useState('');
  const [srvDescription, setSrvDescription] = useState('');
  const [srvMinUsd, setSrvMinUsd] = useState('0');
  const [srvMessage, setSrvMessage] = useState('');

  useEffect(() => {
    setContentForm(siteContent);
  }, [siteContent]);

  useEffect(() => {
    if (!authReady || !user || !isAdmin) return;
    let active = true;
    const loadAdminData = async () => {
      setLoading(true);
      try {
        const [appsSnap, usersSnap, revsSnap, threadsSnap] = await Promise.all([
          getDocs(query(collection(db, 'applications'), limit(100))),
          getDocs(query(collection(db, 'users'), limit(100))),
          getDocs(query(collection(db, 'reviews'), limit(100))),
          getDocs(query(collection(db, 'supportThreads'), limit(50))),
        ]);
        if (!active) return;
        const appRows = appsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as ApplicationRecord) }));
        setApplications(appRows);
        const notesMap: Record<string, string> = {};
        appRows.forEach((a) => {
          if (a.id) notesMap[a.id] = a.adminNotes || '';
        });
        setNotesDraft(notesMap);
        setCustomers(usersSnap.docs.map((d) => ({ ...(d.data() as UserProfile) })));
        setReviews(revsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as ReviewRecord) })));
        const threadRows = threadsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as SupportThreadRecord) }));
        setThreads(threadRows);
        if (threadRows.length > 0 && !activeThreadId) {
          setActiveThreadId(threadRows[0].id || null);
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'admin-dashboard');
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadAdminData();
    return () => {
      active = false;
    };
  }, [authReady, user, isAdmin, activeThreadId]);

  useEffect(() => {
    if (!authReady || !user || !isAdmin || !activeThreadId) return;
    let active = true;
    const loadMessages = async () => {
      try {
        const snap = await getDocs(
          query(
            collection(db, `supportThreads/${activeThreadId}/messages`),
            orderBy('createdAt', 'asc'),
            limit(60),
          ),
        );
        if (!active) return;
        setThreadMessages(snap.docs.map((d) => ({ id: d.id, ...(d.data() as SupportMessageRecord) })));
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, `supportThreads/${activeThreadId}/messages`);
      }
    };
    void loadMessages();
    return () => {
      active = false;
    };
  }, [authReady, user, isAdmin, activeThreadId]);

  if (!user) {
    return (
      <AuthGateCard
        title="Administrator Console"
        description="Sign in with your authorised administrator Google account to manage customer records, financing applications, services, website content, and live support threads."
        onSignIn={onSignIn}
        signingIn={signingIn}
        error={authError}
      />
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-lg mx-auto py-16 px-5 text-center">
        <div className="bg-white border border-slate-200 rounded-2xl p-8">
          <h1 className="font-display text-2xl font-semibold text-[#0B1628] mb-2">
            Administrator access required
          </h1>
          <p className="text-sm text-slate-600 mb-6">
            The account <strong>{user.email}</strong> does not have administrator permissions for this workspace.
          </p>
          <button
            type="button"
            onClick={onSignOut}
            className="px-5 py-2.5 text-sm font-semibold bg-[#0B1628] text-white rounded-lg hover:bg-[#12233E] cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  const handleUpdateApplication = async (app: ApplicationRecord, status: ApplicationStatus) => {
    if (!app.id) return;
    const notes = (notesDraft[app.id] || '').slice(0, 600);
    try {
      await updateDoc(doc(db, 'applications', app.id), {
        status,
        adminNotes: notes,
        updatedAt: serverTimestamp(),
      });
      await setDoc(doc(db, 'notifications', generateDocumentId('ntf')), {
        ownerId: app.ownerId,
        title: `Application ${status}`,
        message: `Your ${app.type} (${app.referenceCode}) status is now ${status}.${notes ? ` Advisor note: ${notes}` : ''}`.slice(0, 500),
        category: 'Application',
        read: false,
        createdAt: serverTimestamp(),
      });
      setApplications((prev) =>
        prev.map((a) => (a.id === app.id ? { ...a, status, adminNotes: notes } : a)),
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `applications/${app.id}`);
    }
  };

  const handleUpdateCustomerStatus = async (
    customer: UserProfile,
    nextStatus: UserProfile['accountStatus'],
  ) => {
    try {
      await updateDoc(doc(db, 'users', customer.uid), {
        accountStatus: nextStatus,
        updatedAt: serverTimestamp(),
      });
      setCustomers((prev) =>
        prev.map((c) => (c.uid === customer.uid ? { ...c, accountStatus: nextStatus } : c)),
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${customer.uid}`);
    }
  };

  const handleSaveContent = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: SiteContent = {
      ...contentForm,
      exchangeRateNgnPerUsd: Math.max(100, Math.min(10000, Number(contentForm.exchangeRateNgnPerUsd) || 1580)),
    };
    try {
      await setDoc(doc(db, 'siteContent', 'main'), {
        heroHeadline: payload.heroHeadline.trim().slice(0, 140),
        heroSubheadline: payload.heroSubheadline.trim().slice(0, 360),
        introHeading: payload.introHeading.trim().slice(0, 140),
        introBody: payload.introBody.trim().slice(0, 1000),
        contactEmail: payload.contactEmail.trim().slice(0, 160),
        contactPhone: payload.contactPhone.trim().slice(0, 40),
        whatsappNumber: payload.whatsappNumber.trim().slice(0, 25),
        officeAddress: payload.officeAddress.trim().slice(0, 240),
        regulatoryNotice: payload.regulatoryNotice.trim().slice(0, 500),
        exchangeRateNgnPerUsd: payload.exchangeRateNgnPerUsd,
        updatedAt: serverTimestamp(),
      });
      onSiteContentUpdated(payload);
      setContentSaved(true);
      setTimeout(() => setContentSaved(false), 3000);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'siteContent/main');
    }
  };

  const handleSeedDefaultServices = async () => {
    try {
      for (const s of DEFAULT_SERVICES) {
        await setDoc(doc(db, 'services', s.id), {
          ...s,
          updatedAt: serverTimestamp(),
        });
      }
      onServicesUpdated(DEFAULT_SERVICES);
      setSrvMessage('Default 8 services synced to database.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'services');
    }
  };

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (srvTitle.trim().length < 2 || srvSummary.trim().length < 5 || srvDescription.trim().length < 10) return;
    const id = generateDocumentId('srv');
    const nextNum = String(services.length + 1).padStart(2, '0');
    const item: FinancialServiceItem = {
      id,
      numberLabel: nextNum,
      title: srvTitle.trim().slice(0, 100),
      category: srvCategory,
      summary: srvSummary.trim().slice(0, 300),
      description: srvDescription.trim().slice(0, 1500),
      benefits: ['Tailored advisory scope', 'Dedicated desk support'],
      eligibility: ['Open to registered AJALA clients'],
      minAmountUsd: Math.max(0, Number(srvMinUsd) || 0),
      featured: false,
      active: true,
    };
    try {
      await setDoc(doc(db, 'services', id), {
        ...item,
        updatedAt: serverTimestamp(),
      });
      onServicesUpdated([...services, item]);
      setSrvTitle('');
      setSrvSummary('');
      setSrvDescription('');
      setSrvMinUsd('0');
      setSrvMessage(`Service "${item.title}" published.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'services');
    }
  };

  const handleToggleService = async (srv: FinancialServiceItem) => {
    try {
      await updateDoc(doc(db, 'services', srv.id), {
        active: !srv.active,
        updatedAt: serverTimestamp(),
      });
      onServicesUpdated(services.map((s) => (s.id === srv.id ? { ...s, active: !s.active } : s)));
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `services/${srv.id}`);
    }
  };

  const handleDeleteService = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'services', id));
      onServicesUpdated(services.filter((s) => s.id !== id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `services/${id}`);
    }
  };

  const handleModerateReview = async (review: ReviewRecord, approved: boolean) => {
    if (!review.id) return;
    try {
      await updateDoc(doc(db, 'reviews', review.id), { approved });
      setReviews((prev) => prev.map((r) => (r.id === review.id ? { ...r, approved } : r)));
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `reviews/${review.id}`);
    }
  };

  const handleDeleteReview = async (reviewId?: string) => {
    if (!reviewId) return;
    try {
      await deleteDoc(doc(db, 'reviews', reviewId));
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `reviews/${reviewId}`);
    }
  };

  const handleAdminReply = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = replyDraft.trim().slice(0, 800);
    if (!activeThreadId || !text) return;
    try {
      const msgId = generateDocumentId('msg');
      await setDoc(doc(db, `supportThreads/${activeThreadId}/messages`, msgId), {
        senderId: user.uid,
        senderName: 'AJALA Advisor',
        senderRole: 'admin',
        text,
        createdAt: serverTimestamp(),
      });
      await updateDoc(doc(db, 'supportThreads', activeThreadId), {
        lastMessage: text.slice(0, 500),
        unreadForAdmin: false,
        updatedAt: serverTimestamp(),
      });
      setThreadMessages((prev) => [
        ...prev,
        { id: msgId, senderId: user.uid, senderName: 'AJALA Advisor', senderRole: 'admin', text },
      ]);
      setReplyDraft('');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `supportThreads/${activeThreadId}/messages`);
    }
  };

  const filteredApps = applications.filter(
    (a) => statusFilter === 'All' || a.status === statusFilter,
  );

  // Aggregate activity report by application type
  const typeCounts = applications.reduce<Record<string, number>>((acc, app) => {
    acc[app.type] = (acc[app.type] || 0) + 1;
    return acc;
  }, {});
  const maxTypeCount = Math.max(1, ...Object.values(typeCounts));

  const tabs: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'reports', label: 'Activity Reports', icon: BarChart3 },
    { id: 'applications', label: 'Applications', icon: FileText },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'services', label: 'Services CMS', icon: Briefcase },
    { id: 'content', label: 'Site Content', icon: Globe },
    { id: 'reviews', label: 'Reviews', icon: Star },
    { id: 'support', label: 'Live Support', icon: MessageSquare },
  ];

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 animate-soft-in">
      <div className="flex flex-col lg:flex-row gap-8">
        <aside className="lg:w-64 shrink-0">
          <div className="bg-[#0B1628] text-white rounded-2xl p-5 sticky top-24">
            <div className="pb-4 mb-4 border-b border-white/10">
              <p className="text-xs text-[#DFBC6E] font-medium">Administrator Console</p>
              <p className="text-sm font-semibold truncate mt-0.5">{user.email}</p>
            </div>
            <nav aria-label="Admin navigation" className="space-y-1">
              {tabs.map((t) => {
                const Icon = t.icon;
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                      active ? 'bg-[#C9A24B] text-[#060E1A]' : 'text-slate-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{t.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="mt-5 pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={onSignOut}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 rounded-lg cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </div>
        </aside>

        <div className="flex-1 min-w-0 space-y-6">
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B1628]">
            {tabs.find((t) => t.id === tab)?.label}
          </h1>

          {loading ? (
            <div className="h-40 rounded-2xl bg-slate-200/70 animate-pulse" />
          ) : (
            <>
              {tab === 'reports' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white border border-slate-200 rounded-xl p-5">
                      <p className="text-xs text-slate-500 mb-1">Registered Customers</p>
                      <p className="font-mono text-2xl font-semibold text-[#0B1628] tabular-nums">{customers.length}</p>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-xl p-5">
                      <p className="text-xs text-slate-500 mb-1">Total Applications</p>
                      <p className="font-mono text-2xl font-semibold text-[#0B1628] tabular-nums">{applications.length}</p>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-xl p-5">
                      <p className="text-xs text-slate-500 mb-1">Pending Review</p>
                      <p className="font-mono text-2xl font-semibold text-[#8F6A1D] tabular-nums">
                        {applications.filter((a) => a.status === 'Submitted' || a.status === 'Under Review').length}
                      </p>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-xl p-5">
                      <p className="text-xs text-slate-500 mb-1">Active Services</p>
                      <p className="font-mono text-2xl font-semibold text-[#0E7458] tabular-nums">
                        {services.filter((s) => s.active).length}
                      </p>
                    </div>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-2xl p-6">
                    <h2 className="text-base font-semibold text-[#0B1628] mb-5">
                      Applications by Category
                    </h2>
                    {Object.keys(typeCounts).length === 0 ? (
                      <p className="text-sm text-slate-500">
                        Application distribution will appear here once customers submit online forms.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {Object.entries(typeCounts).map(([label, count]) => (
                          <div key={label} className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-medium text-slate-700">{label}</span>
                              <span className="font-mono text-[#0B1628] tabular-nums">{count}</span>
                            </div>
                            <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-[#0E7458]"
                                style={{ width: `${Math.round((count / maxTypeCount) * 100)}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {tab === 'applications' && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                    {(['All', 'Submitted', 'Under Review', 'Approved', 'Declined', 'Resolved'] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setStatusFilter(s)}
                        className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border whitespace-nowrap shrink-0 cursor-pointer ${
                          statusFilter === s
                            ? 'bg-[#0B1628] text-white border-[#0B1628]'
                            : 'bg-white text-slate-700 border-slate-200'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>

                  {filteredApps.length === 0 ? (
                    <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-10 text-center text-sm text-slate-500">
                      No applications match the selected status filter.
                    </div>
                  ) : (
                    filteredApps.map((app) => (
                      <div key={app.id} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                          <div>
                            <p className="font-mono text-xs text-[#8F6A1D]">
                              {app.referenceCode} · {app.status}
                            </p>
                            <h3 className="text-base font-semibold text-[#0B1628]">
                              {app.type} — {app.fullName}
                            </h3>
                            <p className="text-xs text-slate-500">
                              {app.email} · {app.phone} {app.companyName ? `· ${app.companyName}` : ''}
                            </p>
                          </div>
                          {app.requestedAmount > 0 && (
                            <p className="font-mono text-sm font-semibold text-[#0B1628] tabular-nums">
                              {formatMoney(app.requestedAmount, app.currency || currency)}
                            </p>
                          )}
                        </div>
                        <p className="text-sm text-slate-700 leading-relaxed">{app.purpose}</p>
                        <textarea
                          rows={2}
                          value={app.id ? notesDraft[app.id] ?? '' : ''}
                          onChange={(e) => app.id && setNotesDraft((prev) => ({ ...prev, [app.id!]: e.target.value }))}
                          placeholder="Internal / customer-facing advisor review note..."
                          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                        />
                        <div className="flex flex-wrap items-center gap-2">
                          {(['Under Review', 'Approved', 'Declined', 'Resolved'] as ApplicationStatus[]).map((st) => (
                            <button
                              key={st}
                              type="button"
                              onClick={() => handleUpdateApplication(app, st)}
                              className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 hover:bg-[#0B1628] hover:text-white hover:border-[#0B1628] transition-colors cursor-pointer"
                            >
                              Mark {st}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {tab === 'customers' && (
                <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                  {customers.length === 0 ? (
                    <p className="p-10 text-center text-sm text-slate-500">No registered customer profiles yet.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                          <tr>
                            <th className="text-left px-5 py-3 font-medium">Customer</th>
                            <th className="text-left px-5 py-3 font-medium">Phone / Country</th>
                            <th className="text-left px-5 py-3 font-medium">Currency</th>
                            <th className="text-left px-5 py-3 font-medium">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {customers.map((c) => (
                            <tr key={c.uid}>
                              <td className="px-5 py-3">
                                <p className="font-medium text-[#0B1628]">{c.fullName}</p>
                                <p className="text-xs text-slate-500">{c.email}</p>
                              </td>
                              <td className="px-5 py-3 text-xs text-slate-600">
                                {c.phone || '—'} · {c.country || '—'}
                              </td>
                              <td className="px-5 py-3 font-mono text-xs">{c.preferredCurrency}</td>
                              <td className="px-5 py-3">
                                <select
                                  aria-label={`Status for ${c.fullName}`}
                                  value={c.accountStatus}
                                  onChange={(e) =>
                                    handleUpdateCustomerStatus(c, e.target.value as UserProfile['accountStatus'])
                                  }
                                  className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                                >
                                  <option value="Active">Active</option>
                                  <option value="Pending Verification">Pending Verification</option>
                                  <option value="Suspended">Suspended</option>
                                </select>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {tab === 'services' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-slate-600">
                      Publish, pause, or remove financial services displayed across the website.
                    </p>
                    <button
                      type="button"
                      onClick={handleSeedDefaultServices}
                      className="px-3.5 py-2 text-xs font-semibold border border-[#C9A24B] text-[#0B1628] rounded-lg hover:bg-[#C9A24B]/10 cursor-pointer"
                    >
                      Sync Default 8 Services to Database
                    </button>
                  </div>
                  {srvMessage && <p className="text-xs text-[#0E7458] font-medium">{srvMessage}</p>}

                  <form onSubmit={handleAddService} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                    <h2 className="text-base font-semibold text-[#0B1628]">Add New Service</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <input
                        required
                        value={srvTitle}
                        onChange={(e) => setSrvTitle(e.target.value)}
                        placeholder="Service title"
                        className="px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                      />
                      <select
                        value={srvCategory}
                        onChange={(e) => setSrvCategory(e.target.value as ServiceCategory)}
                        className="px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
                      >
                        {['Personal', 'Business', 'Wealth', 'Advisory'].map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min={0}
                        value={srvMinUsd}
                        onChange={(e) => setSrvMinUsd(e.target.value)}
                        placeholder="Min threshold (USD)"
                        className="px-3.5 py-2.5 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
                      />
                    </div>
                    <input
                      required
                      value={srvSummary}
                      onChange={(e) => setSrvSummary(e.target.value)}
                      placeholder="Short one-line summary"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                    />
                    <textarea
                      required
                      rows={3}
                      value={srvDescription}
                      onChange={(e) => setSrvDescription(e.target.value)}
                      placeholder="Full description..."
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                    />
                    <button
                      type="submit"
                      className="px-5 py-2.5 text-sm font-semibold bg-[#0B1628] text-white rounded-lg hover:bg-[#12233E] cursor-pointer"
                    >
                      Publish Service
                    </button>
                  </form>

                  <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-200">
                    {services.map((s) => (
                      <div key={s.id} className="p-4 flex items-center justify-between gap-4">
                        <div>
                          <p className="text-sm font-semibold text-[#0B1628]">
                            {s.numberLabel}. {s.title}
                          </p>
                          <p className="text-xs text-slate-500">
                            {s.category} · {s.active ? 'Published' : 'Hidden'}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleToggleService(s)}
                            className="px-3 py-1.5 text-xs font-medium border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                          >
                            {s.active ? 'Hide' : 'Publish'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteService(s.id)}
                            aria-label={`Delete ${s.title}`}
                            className="p-1.5 text-slate-400 hover:text-red-700 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {tab === 'content' && (
                <form onSubmit={handleSaveContent} className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-slate-700 mb-1">Hero Headline</label>
                      <input
                        value={contentForm.heroHeadline}
                        onChange={(e) => setContentForm((p) => ({ ...p, heroHeadline: e.target.value }))}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-slate-700 mb-1">Hero Subheadline</label>
                      <textarea
                        rows={2}
                        value={contentForm.heroSubheadline}
                        onChange={(e) => setContentForm((p) => ({ ...p, heroSubheadline: e.target.value }))}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Contact Email</label>
                      <input
                        value={contentForm.contactEmail}
                        onChange={(e) => setContentForm((p) => ({ ...p, contactEmail: e.target.value }))}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Contact Phone</label>
                      <input
                        value={contentForm.contactPhone}
                        onChange={(e) => setContentForm((p) => ({ ...p, contactPhone: e.target.value }))}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">WhatsApp Number (digits)</label>
                      <input
                        value={contentForm.whatsappNumber}
                        onChange={(e) => setContentForm((p) => ({ ...p, whatsappNumber: e.target.value }))}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Reference FX Rate (NGN per $1)</label>
                      <input
                        type="number"
                        value={contentForm.exchangeRateNgnPerUsd}
                        onChange={(e) => setContentForm((p) => ({ ...p, exchangeRateNgnPerUsd: Number(e.target.value) }))}
                        className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-slate-700 mb-1">Office Address</label>
                      <input
                        value={contentForm.officeAddress}
                        onChange={(e) => setContentForm((p) => ({ ...p, officeAddress: e.target.value }))}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-slate-700 mb-1">Regulatory Disclosure Notice</label>
                      <textarea
                        rows={3}
                        value={contentForm.regulatoryNotice}
                        onChange={(e) => setContentForm((p) => ({ ...p, regulatoryNotice: e.target.value }))}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <button
                      type="submit"
                      className="px-5 py-2.5 text-sm font-semibold bg-[#0B1628] text-white rounded-lg hover:bg-[#12233E] cursor-pointer"
                    >
                      Save Website Content
                    </button>
                    {contentSaved && <span className="text-xs font-medium text-[#0E7458]">Content published live.</span>}
                  </div>
                </form>
              )}

              {tab === 'reviews' && (
                <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-200">
                  {reviews.length === 0 ? (
                    <p className="p-10 text-center text-sm text-slate-500">No submitted customer reviews awaiting moderation.</p>
                  ) : (
                    reviews.map((r) => (
                      <div key={r.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <p className="text-xs font-medium text-[#8F6A1D]">
                            {r.rating}/5 · {r.approved ? 'Published' : 'Pending Approval'}
                          </p>
                          <p className="text-sm font-semibold text-[#0B1628]">{r.authorName} — {r.roleTitle}</p>
                          <p className="text-sm text-slate-600 mt-1">{r.comment}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleModerateReview(r, !r.approved)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg hover:bg-[#0E7458] hover:text-white hover:border-[#0E7458] cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            {r.approved ? 'Hide' : 'Approve'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteReview(r.id)}
                            aria-label={`Delete review by ${r.authorName}`}
                            className="p-1.5 text-slate-400 hover:text-red-700 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {tab === 'support' && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 bg-white border border-slate-200 rounded-2xl overflow-hidden min-h-[420px]">
                  <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-slate-200 divide-y divide-slate-200">
                    {threads.length === 0 ? (
                      <p className="p-6 text-xs text-slate-500">No live support conversations yet.</p>
                    ) : (
                      threads.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setActiveThreadId(t.id || null)}
                          className={`w-full text-left p-4 hover:bg-slate-50 cursor-pointer ${
                            activeThreadId === t.id ? 'bg-slate-100' : ''
                          }`}
                        >
                          <p className="text-sm font-semibold text-[#0B1628] truncate">{t.customerName}</p>
                          <p className="text-xs text-slate-500 truncate">{t.lastMessage}</p>
                        </button>
                      ))
                    )}
                  </div>
                  <div className="md:col-span-8 flex flex-col">
                    <div className="flex-1 p-5 space-y-3 overflow-y-auto bg-[#F7F8FA]">
                      {threadMessages.length === 0 ? (
                        <p className="text-xs text-slate-500">Select a conversation to view and reply to messages.</p>
                      ) : (
                        threadMessages.map((m) => (
                          <div
                            key={m.id}
                            className={`flex flex-col ${m.senderRole === 'admin' ? 'items-end' : 'items-start'}`}
                          >
                            <span className="text-[10px] text-slate-500 mb-0.5">
                              {m.senderRole === 'admin' ? 'Advisor' : m.senderName}
                            </span>
                            <div
                              className={`max-w-[80%] px-3.5 py-2 rounded-xl text-xs leading-relaxed ${
                                m.senderRole === 'admin'
                                  ? 'bg-[#0B1628] text-white'
                                  : 'bg-white border border-slate-200 text-slate-800'
                              }`}
                            >
                              {m.text}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                    <form onSubmit={handleAdminReply} className="p-3 border-t border-slate-200 flex items-center gap-2">
                      <input
                        value={replyDraft}
                        onChange={(e) => setReplyDraft(e.target.value)}
                        placeholder="Reply to customer..."
                        disabled={!activeThreadId}
                        className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg"
                      />
                      <button
                        type="submit"
                        disabled={!activeThreadId || !replyDraft.trim()}
                        aria-label="Send reply"
                        className="p-2 rounded-lg bg-[#0B1628] text-white disabled:opacity-40 cursor-pointer"
                      >
                        <Send className="w-4 h-4 text-[#DFBC6E]" />
                      </button>
                    </form>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
