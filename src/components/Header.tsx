import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { User } from 'firebase/auth';
import { AjalaLogo } from './AjalaLogo';
import type { AppView } from '../types';

interface HeaderProps {
  currentView: AppView;
  onNavigate: (view: AppView, anchorId?: string) => void;
  user: User | null;
  isAdmin: boolean;
}

export function Header({ currentView, onNavigate, user, isAdmin }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { label: string; view: AppView; anchor?: string }[] = [
    { label: 'Services', view: 'services' },
    { label: 'Apply', view: 'apply' },
    { label: 'Dashboard', view: 'dashboard' },
    { label: 'About', view: 'home', anchor: 'about-section' },
    { label: 'Contact', view: 'home', anchor: 'contact-section' },
  ];

  const handleLinkClick = (view: AppView, anchor?: string) => {
    setMobileOpen(false);
    onNavigate(view, anchor);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#0B1628]/95 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand mark & wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick('home')}
          className="inline-flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A24B] rounded"
          aria-label="AJALA FINANCIAL GROUP Home"
        >
          <AjalaLogo size={36} variant="light" showWordmark />
        </button>

        {/* Zone 2: 5 concise single-line links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-200"
        >
          {navItems.map((item) => {
            const isActive =
              item.anchor ? false : currentView === item.view;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleLinkClick(item.view, item.anchor)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A24B] ${
                  isActive
                    ? 'text-[#DFBC6E]'
                    : 'text-slate-200 hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-[2px] bg-[#C9A24B] rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLinkClick(user && isAdmin ? 'admin' : 'dashboard')}
            className="hidden md:inline-flex items-center px-4 py-2 text-xs font-semibold tracking-wide bg-[#C9A24B] text-[#060E1A] rounded-lg hover:bg-[#DFBC6E] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DFBC6E]"
          >
            {user ? (isAdmin ? 'Admin Console' : 'My Account') : 'Client Portal'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-lg text-slate-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer min-w-[44px] min-h-[44px] inline-flex items-center justify-center"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#0B1628] border-t border-white/10 px-5 py-4 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleLinkClick(item.view, item.anchor)}
              className="w-full text-left px-3 py-3 text-sm font-medium text-slate-100 hover:bg-white/5 rounded-lg transition-colors cursor-pointer"
            >
              {item.label}
            </button>
          ))}
          <div className="pt-2 border-t border-white/10 mt-2">
            <button
              type="button"
              onClick={() => handleLinkClick(user && isAdmin ? 'admin' : 'dashboard')}
              className="w-full px-4 py-3 text-sm font-semibold bg-[#C9A24B] text-[#060E1A] rounded-lg hover:bg-[#DFBC6E] transition-colors cursor-pointer"
            >
              {user ? (isAdmin ? 'Admin Console' : 'My Account') : 'Client Portal'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
