import { useEffect, useState } from 'react';
import { MessageSquare, Send, X } from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db, generateDocumentId, handleFirestoreError, OperationType } from '../firebase';
import type { SiteContent, SupportMessageRecord } from '../types';
import { sanitizeWhatsappHref } from '../utils/finance';

interface SupportWidgetProps {
  open: boolean;
  onToggle: (open: boolean) => void;
  user: User | null;
  authReady: boolean;
  content: SiteContent;
  onRequireSignIn: () => void;
}

export function SupportWidget({
  open,
  onToggle,
  user,
  authReady,
  content,
  onRequireSignIn,
}: SupportWidgetProps) {
  const [messages, setMessages] = useState<SupportMessageRecord[]>([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);

  const uid = user?.uid;

  useEffect(() => {
    if (!open || !authReady || !uid) return;
    const msgPath = `supportThreads/${uid}/messages`;
    const q = query(collection(db, msgPath), orderBy('createdAt', 'asc'), limit(60));
    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        setMessages(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as SupportMessageRecord),
          })),
        );
      },
      (err) => {
        // Thread may not exist yet for first-time customers
        if (err.message.includes('permission')) {
          setMessages([]);
          return;
        }
        handleFirestoreError(err, OperationType.LIST, msgPath);
      },
    );
    return unsubscribe;
  }, [open, authReady, uid]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim().slice(0, 800);
    if (!text) return;
    if (!user) {
      onRequireSignIn();
      return;
    }

    setSending(true);
    try {
      const threadRef = doc(db, 'supportThreads', user.uid);
      if (messages.length === 0) {
        await setDoc(threadRef, {
          ownerId: user.uid,
          customerName: (user.displayName || 'AJALA Client').slice(0, 120),
          customerEmail: (user.email || 'client@ajalafinancialgroup.com').slice(0, 160),
          lastMessage: text.slice(0, 500),
          status: 'Open',
          unreadForAdmin: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        await updateDoc(threadRef, {
          lastMessage: text.slice(0, 500),
          unreadForAdmin: true,
          updatedAt: serverTimestamp(),
        });
      }
      const msgId = generateDocumentId('msg');
      await setDoc(doc(db, `supportThreads/${user.uid}/messages`, msgId), {
        senderId: user.uid,
        senderName: (user.displayName || 'Client').slice(0, 100),
        senderRole: 'customer',
        text,
        createdAt: serverTimestamp(),
      });
      setDraft('');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `supportThreads/${user.uid}/messages`);
    } finally {
      setSending(false);
    }
  };

  const waHref = sanitizeWhatsappHref(
    content.whatsappNumber,
    'Hello AJALA FINANCIAL GROUP, I need live assistance.',
  );

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => onToggle(true)}
          aria-label="Open live support chat"
          className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40 inline-flex items-center justify-center gap-2 p-3 sm:px-4 sm:py-3 rounded-full bg-[#0B1628] text-white border border-[#C9A24B]/60 shadow-lg hover:bg-[#12233E] transition-colors cursor-pointer"
        >
          <MessageSquare className="w-5 h-5 sm:w-4 sm:h-4 text-[#DFBC6E]" />
          <span className="hidden sm:inline text-xs font-semibold whitespace-nowrap">Live Support</span>
        </button>
      )}

      {open && (
        <div
          role="dialog"
          aria-label="Live support chat"
          className="fixed bottom-5 right-5 z-50 w-[calc(100vw-2.5rem)] max-w-sm bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[75vh] animate-soft-in"
        >
          <div className="bg-[#0B1628] text-white px-5 py-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-white">AJALA Advisory Desk</h2>
              <p className="text-[11px] text-[#DFBC6E]">Live chat & WhatsApp support</p>
            </div>
            <button
              type="button"
              onClick={() => onToggle(false)}
              aria-label="Close live support chat"
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F7F8FA] min-h-[220px]">
            <div className="bg-white border border-slate-200 rounded-xl p-3 text-xs text-slate-700 leading-relaxed">
              Welcome to AJALA FINANCIAL GROUP. Send a message to our advisory desk below, or reach us directly on{' '}
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#0E7458] font-semibold underline"
              >
                WhatsApp
              </a>
              .
            </div>

            {!user && (
              <div className="bg-white border border-slate-200 rounded-xl p-4 text-center space-y-3">
                <p className="text-xs text-slate-600">
                  Sign in with Google to start a private, persistent conversation with our advisors.
                </p>
                <button
                  type="button"
                  onClick={onRequireSignIn}
                  className="px-4 py-2 text-xs font-semibold bg-[#0B1628] text-white rounded-lg hover:bg-[#12233E] cursor-pointer"
                >
                  Continue with Google
                </button>
              </div>
            )}

            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.senderRole === 'customer' ? 'items-end' : 'items-start'}`}
              >
                <span className="text-[10px] text-slate-500 mb-0.5 px-1">
                  {m.senderRole === 'admin' ? 'Advisor' : 'You'}
                </span>
                <div
                  className={`max-w-[85%] px-3.5 py-2 rounded-xl text-xs leading-relaxed ${
                    m.senderRole === 'customer'
                      ? 'bg-[#0B1628] text-white'
                      : 'bg-white border border-slate-200 text-slate-800'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleSend} className="p-3 border-t border-slate-200 bg-white flex items-center gap-2">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={user ? 'Type your message...' : 'Sign in to chat live'}
              disabled={!user || sending}
              aria-label="Live support message"
              className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C9A24B] disabled:bg-slate-50"
            />
            <button
              type="submit"
              disabled={!user || sending || !draft.trim()}
              aria-label="Send message"
              className="p-2 rounded-lg bg-[#0B1628] text-white hover:bg-[#12233E] disabled:opacity-40 cursor-pointer"
            >
              <Send className="w-4 h-4 text-[#DFBC6E]" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
