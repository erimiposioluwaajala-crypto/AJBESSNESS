import { useCallback, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  auth,
  db,
  generateDocumentId,
  googleProvider,
  testFirestoreConnection,
} from './firebase';
import {
  DEFAULT_SERVICES,
  DEFAULT_SITE_CONTENT,
  DEFAULT_TESTIMONIALS,
} from './data/seedContent';
import type {
  ApplicationRecord,
  ApplicationType,
  AppView,
  CurrencyCode,
  FinancialServiceItem,
  ReviewRecord,
  SiteContent,
  UserProfile,
} from './types';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { ServicesPage } from './components/ServicesPage';
import { ApplicationCenter } from './components/ApplicationCenter';
import { CustomerDashboard } from './components/CustomerDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { ServiceDetailModal } from './components/ServiceDetailModal';
import { SupportWidget } from './components/SupportWidget';
import { LegalPages } from './components/LegalPages';

function MainApp() {
  const [view, setView] = useState<AppView>('home');
  const [currency, setCurrency] = useState<CurrencyCode>('NGN');
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  const [siteContent, setSiteContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [services, setServices] = useState<FinancialServiceItem[]>(DEFAULT_SERVICES);
  const [reviews, setReviews] = useState<ReviewRecord[]>(DEFAULT_TESTIMONIALS);
  const [selectedService, setSelectedService] = useState<FinancialServiceItem | null>(null);

  const [applyDefaultType, setApplyDefaultType] = useState<ApplicationType>('Loan Application');
  const [applyDefaultAmount, setApplyDefaultAmount] = useState<number | undefined>(undefined);
  const [chatOpen, setChatOpen] = useState(false);

  const isAdmin = Boolean(user?.emailVerified && user.email === ADMIN_EMAIL);

  // Startup connection check & public catalog load
  useEffect(() => {
    void testFirestoreConnection();
    const loadPublicCatalog = async () => {
      try {
        const [contentSnap, servicesSnap, reviewsSnap] = await Promise.all([
          getDoc(doc(db, 'siteContent', 'main')),
          getDocs(query(collection(db, 'services'), limit(30))),
          getDocs(query(collection(db, 'reviews'), where('approved', '==', true), limit(12))),
        ]);
        if (contentSnap.exists()) {
          setSiteContent({ ...DEFAULT_SITE_CONTENT, ...(contentSnap.data() as Partial<SiteContent>) });
        }
        if (!servicesSnap.empty) {
          const rows = servicesSnap.docs.map((d) => ({ ...(d.data() as FinancialServiceItem), id: d.id }));
          rows.sort((a, b) => a.numberLabel.localeCompare(b.numberLabel));
          setServices(rows);
        }
        if (!reviewsSnap.empty) {
          const liveReviews = reviewsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as ReviewRecord) }));
          setReviews([...liveReviews, ...DEFAULT_TESTIMONIALS]);
        }
      } catch {
        // Fallback to institutional defaults if Firestore is empty or offline
      }
    };
    void loadPublicCatalog();
  }, []);

  // Auth listener & profile hydration
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setProfile(null);
        return;
      }
      try {
        const snap = await getDoc(doc(db, 'users', nextUser.uid));
        if (snap.exists()) {
          const data = snap.data() as UserProfile;
          setProfile(data);
          setCurrency(data.preferredCurrency || 'NGN');
        } else if (nextUser.emailVerified) {
          const initial: UserProfile = {
            uid: nextUser.uid,
            fullName: (nextUser.displayName || 'AJALA Client').slice(0, 120),
            email: (nextUser.email || '').slice(0, 160),
            phone: '',
            country: '',
            companyName: '',
            preferredCurrency: 'NGN',
            accountStatus: 'Active',
          };
          await setDoc(doc(db, 'users', nextUser.uid), {
            ...initial,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setProfile(initial);
        }
      } catch {
        // Non-blocking profile sync fallback
      }
    });
    return unsub;
  }, []);

  const handleSignIn = useCallback(async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error && err.message.includes('popup-closed')
          ? 'Sign-in window was closed before completion.'
          : 'Unable to complete sign-in. Please allow popups and try again.',
      );
    } finally {
      setSigningIn(false);
    }
  }, []);

  const handleSignOut = useCallback(async () => {
    await signOut(auth);
    setProfile(null);
    if (view === 'admin' || view === 'dashboard') {
      setView('home');
    }
  }, [view]);

  const handleNavigate = useCallback((nextView: AppView, anchorId?: string) => {
    setView(nextView);
    if (anchorId) {
      setTimeout(() => {
        const target = document.getElementById(anchorId);
        target?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleApply = useCallback((type: ApplicationType, suggestedAmount?: number) => {
    setApplyDefaultType(type);
    setApplyDefaultAmount(suggestedAmount);
    setView('apply');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSubmittedLocal = useCallback((record: ApplicationRecord) => {
    // Store latest submission references safely for receipt continuity only
    try {
      const existing = JSON.parse(localStorage.getItem('afg_last_refs') || '[]') as string[];
      localStorage.setItem('afg_last_refs', JSON.stringify([record.referenceCode, ...existing].slice(0, 10)));
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const handleSubmitReview = useCallback(
    async (data: { authorName: string; roleTitle: string; rating: number; comment: string }) => {
      if (!user) return;
      const id = generateDocumentId('rev');
      await setDoc(doc(db, 'reviews', id), {
        ownerId: user.uid,
        authorName: data.authorName.slice(0, 80),
        roleTitle: data.roleTitle.slice(0, 100),
        rating: Math.max(1, Math.min(5, data.rating)),
        comment: data.comment.slice(0, 600),
        approved: false,
        createdAt: serverTimestamp(),
      });
    },
    [user],
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-[#0B1628]">
      <Header
        currentView={view}
        onNavigate={handleNavigate}
        user={user}
        isAdmin={isAdmin}
      />

      <main className="flex-1">
        {view === 'home' && (
          <HomePage
            content={siteContent}
            services={services}
            reviews={reviews}
            currency={currency}
            onCurrencyChange={setCurrency}
            onNavigate={handleNavigate}
            onSelectService={setSelectedService}
            onApply={handleApply}
            onOpenChat={() => setChatOpen(true)}
            user={user}
            onSubmitReview={handleSubmitReview}
            onRequireSignIn={() => void handleSignIn()}
          />
        )}

        {view === 'services' && (
          <ServicesPage
            services={services}
            content={siteContent}
            currency={currency}
            onCurrencyChange={setCurrency}
            onApply={handleApply}
          />
        )}

        {view === 'apply' && (
          <ApplicationCenter
            user={user}
            defaultType={applyDefaultType}
            defaultAmount={applyDefaultAmount}
            currency={currency}
            content={siteContent}
            onCurrencyChange={setCurrency}
            onNavigate={handleNavigate}
            onSubmittedLocal={handleSubmittedLocal}
            onRequireSignIn={() => void handleSignIn()}
          />
        )}

        {view === 'dashboard' && (
          <CustomerDashboard
            user={user}
            authReady={authReady}
            isAdmin={isAdmin}
            profile={profile}
            onProfileUpdated={setProfile}
            onSignIn={() => void handleSignIn()}
            onSignOut={() => void handleSignOut()}
            signingIn={signingIn}
            authError={authError}
            onNavigate={handleNavigate}
            onOpenChat={() => setChatOpen(true)}
            currency={currency}
            ngnPerUsd={siteContent.exchangeRateNgnPerUsd}
          />
        )}

        {view === 'admin' && (
          <AdminDashboard
            user={user}
            authReady={authReady}
            isAdmin={isAdmin}
            onSignIn={() => void handleSignIn()}
            onSignOut={() => void handleSignOut()}
            signingIn={signingIn}
            authError={authError}
            siteContent={siteContent}
            onSiteContentUpdated={setSiteContent}
            services={services}
            onServicesUpdated={setServices}
            currency={currency}
          />
        )}

        {(view === 'privacy' || view === 'terms') && (
          <LegalPages
            mode={view}
            content={siteContent}
            onBack={() => handleNavigate('home')}
          />
        )}
      </main>

      <Footer
        content={siteContent}
        onNavigate={handleNavigate}
        onOpenChat={() => setChatOpen(true)}
        isAdmin={isAdmin}
      />

      <ServiceDetailModal
        service={selectedService}
        currency={currency}
        ngnPerUsd={siteContent.exchangeRateNgnPerUsd}
        onClose={() => setSelectedService(null)}
        onApply={handleApply}
      />

      <SupportWidget
        open={chatOpen}
        onToggle={setChatOpen}
        user={user}
        authReady={authReady}
        content={siteContent}
        onRequireSignIn={() => void handleSignIn()}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MainApp />
    </ErrorBoundary>
  );
}
