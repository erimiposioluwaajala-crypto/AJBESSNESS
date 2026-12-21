import { Lock } from 'lucide-react';
import { AjalaLogo } from './AjalaLogo';

interface AuthGateCardProps {
  title: string;
  description: string;
  onSignIn: () => void;
  signingIn: boolean;
  error?: string | null;
  secondaryNote?: string;
}

export function AuthGateCard({
  title,
  description,
  onSignIn,
  signingIn,
  error,
  secondaryNote,
}: AuthGateCardProps) {
  return (
    <div className="max-w-lg mx-auto py-16 px-5">
      <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 text-center">
        <div className="flex justify-center mb-6">
          <AjalaLogo size={54} variant="dark" />
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B1628] text-balance mb-3">
          {title}
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed mb-7 max-w-md mx-auto">
          {description}
        </p>

        {error && (
          <div
            role="alert"
            className="mb-5 px-4 py-3 text-xs text-red-800 bg-red-50 border border-red-200 rounded-lg text-left"
          >
            {error}
          </div>
        )}

        <button
          type="button"
          onClick={onSignIn}
          disabled={signingIn}
          className="w-full inline-flex items-center justify-center gap-3 px-5 py-3 text-sm font-semibold bg-[#0B1628] text-white rounded-lg hover:bg-[#12233E] transition-colors disabled:opacity-60 cursor-pointer"
        >
          <Lock className="w-4 h-4 text-[#DFBC6E]" />
          <span>{signingIn ? 'Opening secure sign-in...' : 'Continue with Google'}</span>
        </button>

        {secondaryNote && (
          <p className="mt-5 text-xs text-slate-500 leading-relaxed">{secondaryNote}</p>
        )}
      </div>
    </div>
  );
}
