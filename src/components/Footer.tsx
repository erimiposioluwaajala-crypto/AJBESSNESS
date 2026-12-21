import { Mail, MapPin, Phone } from 'lucide-react';
import { AjalaLogo } from './AjalaLogo';
import type { AppView, SiteContent } from '../types';
import { sanitizeWhatsappHref } from '../utils/finance';

interface FooterProps {
  content: SiteContent;
  onNavigate: (view: AppView, anchorId?: string) => void;
  onOpenChat: () => void;
  isAdmin: boolean;
}

export function Footer({ content, onNavigate, onOpenChat, isAdmin }: FooterProps) {
  const waHref = sanitizeWhatsappHref(
    content.whatsappNumber,
    'Hello AJALA FINANCIAL GROUP, I would like to speak with an advisor.',
  );

  return (
    <footer className="bg-[#060E1A] text-slate-300 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand column */}
          <div className="space-y-4">
            <AjalaLogo size={42} variant="light" showWordmark />
            <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
              Build your future. Grow your wealth. Structured financial planning, business financing readiness, and advisory guidance for individuals and enterprises.
            </p>
            <p className="text-xs text-[#DFBC6E] font-medium tracking-wide">
              Nigeria · United Kingdom · Dual-Currency Advisory
            </p>
          </div>

          {/* Navigation column */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Navigation</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="text-slate-400 hover:text-[#DFBC6E] transition-colors cursor-pointer"
                >
                  Homepage
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('services')}
                  className="text-slate-400 hover:text-[#DFBC6E] transition-colors cursor-pointer"
                >
                  Financial Services
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('apply')}
                  className="text-slate-400 hover:text-[#DFBC6E] transition-colors cursor-pointer"
                >
                  Online Applications
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="text-slate-400 hover:text-[#DFBC6E] transition-colors cursor-pointer"
                >
                  Customer Dashboard
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="text-slate-400 hover:text-[#DFBC6E] transition-colors cursor-pointer"
                >
                  {isAdmin ? 'Admin Console' : 'Administrator Access'}
                </button>
              </li>
            </ul>
          </div>

          {/* Support & Legal */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Support & Legal</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={onOpenChat}
                  className="text-slate-400 hover:text-[#DFBC6E] transition-colors cursor-pointer"
                >
                  Live Support Desk
                </button>
              </li>
              <li>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-400 hover:text-[#DFBC6E] transition-colors"
                >
                  WhatsApp Customer Support
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home', 'faq-section')}
                  className="text-slate-400 hover:text-[#DFBC6E] transition-colors cursor-pointer"
                >
                  Frequently Asked Questions
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('privacy')}
                  className="text-slate-400 hover:text-[#DFBC6E] transition-colors cursor-pointer"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('terms')}
                  className="text-slate-400 hover:text-[#DFBC6E] transition-colors cursor-pointer"
                >
                  Terms & Conditions
                </button>
              </li>
            </ul>
          </div>

          {/* Contact details */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Contact</h3>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-[#C9A24B] mt-0.5 shrink-0" />
                <a href={`mailto:${content.contactEmail}`} className="hover:text-white transition-colors break-all">
                  {content.contactEmail}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#C9A24B] mt-0.5 shrink-0" />
                <span className="tabular-nums">{content.contactPhone}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C9A24B] mt-0.5 shrink-0" />
                <span>{content.officeAddress}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Regulated services disclosure */}
        <div className="mt-12 pt-8 border-t border-white/10 space-y-4">
          <p className="text-xs text-slate-400 leading-relaxed max-w-5xl">
            {content.regulatoryNotice}
          </p>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
            <span>© {new Date().getFullYear()} AJALA FINANCIAL GROUP. All rights reserved.</span>
            <span>Client records protected by authenticated access controls.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
