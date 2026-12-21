import React, { useState, useEffect, useRef } from 'react';
import { Currency, Experience } from '../types';
import { CURRENCY_RATES } from '../data/safaris';
import { MaterialIcon } from './icons/MaterialIcon';

interface AiBookingAgentWidgetProps {
  currency: Currency;
  onOpenBooking: (experienceId?: string) => void;
  onOpenWhatsApp: () => void;
  experiences?: Experience[];
}
interface QuickPrompt { label: string; query: string; }
interface ActionCardData {
  type: string;
  data: { tour?: string; total_aed?: number; breakdown?: string; payment_policy?: string };
}
interface ChatMessage {
  id: string; role: 'user' | 'model'; text: string;
  actionCard?: ActionCardData | null; timestamp: string;
}
interface BookingDraft {
  tour: string; date: string; adults: number; children: number; name: string; pickup: string;
}
type BookingStep = 'tour' | 'date' | 'guests' | 'name' | 'pickup' | 'summary' | null;

const CONVERSATION_STORAGE_KEY = 'phoenix_ai_conversation_id';
const WHATSAPP_NUMBER = '971561505270';
const WHATSAPP_DISPLAY = '+971 56 150 5270';
const DEFAULT_QUICK_PROMPTS: QuickPrompt[] = [
  { label: 'Prices', query: 'What are your prices for the evening desert safari?' },
  { label: 'Pickup times', query: 'What time is hotel pickup for the evening desert safari?' },
  { label: 'NYE cruise', query: "Tell me about the New Year's Eve Burj Khalifa fireworks dhow cruise" },
  { label: 'Private safari', query: 'What is the price for a private desert safari?' },
];
const BOOKING_TOURS = [
  'Evening Desert Safari', 'Private Desert Safari VIP', 'Morning Desert Safari',
  "New Year's Eve Dhow Cruise", 'Can-Am Dune Buggy', 'Quad Bike ATV', 'Other tour',
];
const WELCOME_TEXT =
  'Marhaban. I am the Phoenix concierge.\n\nAsk me about prices, pickup times or the New Year\'s Eve cruise — or tap "Book a tour" and I will collect your details for WhatsApp. Availability is always confirmed by our team.';

export const AiBookingAgentWidget: React.FC<AiBookingAgentWidgetProps> = ({
  currency, onOpenBooking, onOpenWhatsApp, experiences = [],
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [botName, setBotName] = useState('Phoenix Concierge');
  const [quickPrompts, setQuickPrompts] = useState<QuickPrompt[]>(DEFAULT_QUICK_PROMPTS);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 'welcome', role: 'model', text: WELCOME_TEXT, timestamp: new Date().toISOString() },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string>(() => {
    try { return localStorage.getItem(CONVERSATION_STORAGE_KEY) || ''; } catch { return ''; }
  });
  const [bookingStep, setBookingStep] = useState<BookingStep>(null);
  const [draft, setDraft] = useState<BookingDraft>({ tour: '', date: '', adults: 2, children: 0, name: '', pickup: '' });
  const [bookingError, setBookingError] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const rateInfo = CURRENCY_RATES[currency];
  const todayIso = new Date().toISOString().slice(0, 10);
  const isNye = draft.tour.includes("New Year's Eve");

  useEffect(() => {
    fetch('/api/agent/config')
      .then((res) => res.json())
      .then((data) => {
        if (data?.ok) {
          setEnabled(data.enabled !== false);
          if (data.botName) setBotName(data.botName);
          if (Array.isArray(data.quickPrompts) && data.quickPrompts.length > 0) setQuickPrompts(data.quickPrompts);
          if (data.welcomeMessage) {
            setMessages((prev) =>
              prev.length === 1 && prev[0].id === 'welcome' ? [{ ...prev[0], text: data.welcomeMessage }] : prev
            );
          }
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!conversationId) return;
    fetch(`/api/chat/conversation/${encodeURIComponent(conversationId)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.ok && Array.isArray(data.conversation?.messages) && data.conversation.messages.length > 0) {
          setMessages(data.conversation.messages.map((m: any) => ({
            id: m.id || String(Math.random()),
            role: m.sender === 'user' ? 'user' : 'model',
            text: m.text || '',
            actionCard: m.actionCard || null,
            timestamp: m.timestamp || new Date().toISOString(),
          })));
        } else if (data && data.ok === false) {
          try { localStorage.removeItem(CONVERSATION_STORAGE_KEY); } catch { /* ignore */ }
          setConversationId('');
        }
      })
      .catch(() => {});
  }, [conversationId]);

  useEffect(() => {
    if (isOpen) messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen, isLoading, bookingStep]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setIsOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen]);

  const pushMessage = (role: 'user' | 'model', text: string) => {
    setMessages((prev) => [...prev, {
      id: role + '_' + Date.now() + Math.random().toString(36).slice(2, 6),
      role, text, timestamp: new Date().toISOString(),
    }]);
  };

  const matchExperienceId = (tourName?: string): string => {
    const q = (tourName || '').toLowerCase();
    const matched = experiences.find((exp) =>
      q.includes(exp.id.toLowerCase()) || q.includes(exp.title.toLowerCase()) ||
      (q.includes('buggy') && exp.id.includes('buggy')) ||
      (q.includes('quad') && exp.id.includes('quad')) ||
      (q.includes('morning') && exp.id.includes('morning')) ||
      (q.includes('vip') && exp.id.includes('vip')) ||
      (q.includes('abu dhabi') && exp.id.includes('abu-dhabi')) ||
      (q.includes('dhow') && exp.id.includes('dhow')) ||
      (q.includes("new year's eve") && exp.id.includes('nye'))
    );
    return matched?.id || 'evening-desert-safari';
  };

  const handleSendMessage = async (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if (!text || isLoading) return;
    const userMsg: ChatMessage = { id: 'usr_' + Date.now(), role: 'user', text, timestamp: new Date().toISOString() };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    if (!textOverride) setInput('');
    setIsLoading(true);
    try {
      const historyPayload = nextMessages
        .filter((m) => m.id !== 'welcome')
        .slice(-12)
        .map((m) => ({ role: m.role, text: m.text.slice(0, 1000) }));
      const res = await fetch('/api/agent/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text.slice(0, 1000),
          history: historyPayload.slice(0, -1),
          conversationId: conversationId || undefined,
        }),
      });
      const data = await res.json().catch(() => null);
      if (data?.conversationId && data.conversationId !== conversationId) {
        setConversationId(data.conversationId);
        try { localStorage.setItem(CONVERSATION_STORAGE_KEY, data.conversationId); } catch { /* ignore */ }
      }
      const replyText = data?.reply ||
        `I could not get an answer just now. Please message our team on WhatsApp at ${WHATSAPP_DISPLAY} and they will help you directly.`;
      setMessages((prev) => [...prev, {
        id: 'agt_' + Date.now(), role: 'model', text: replyText,
        actionCard: data?.actionCard || null,
        timestamp: data?.timestamp || new Date().toISOString(),
      }]);
    } catch {
      setMessages((prev) => [...prev, {
        id: 'err_' + Date.now(), role: 'model',
        text: `I am having trouble connecting. Please tap WhatsApp below or call ${WHATSAPP_DISPLAY}.`,
        timestamp: new Date().toISOString(),
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  // Guided booking: details go to WhatsApp for team confirmation. No payment in chat.
  const startBooking = () => {
    setBookingError('');
    setDraft({ tour: '', date: '', adults: 2, children: 0, name: '', pickup: '' });
    setBookingStep('tour');
    pushMessage('model', 'Let us arrange it. Which tour would you like?');
  };
  const cancelBooking = () => {
    setBookingStep(null);
    setBookingError('');
    pushMessage('model', 'Booking cancelled. Ask me anything, or tap "Book a tour" when you are ready.');
  };
  const chooseTour = (tour: string) => {
    setDraft((d) => ({ ...d, tour }));
    pushMessage('user', tour);
    setBookingStep('date');
    pushMessage('model', 'Which date? Pick a date below.');
  };
  const submitDate = () => {
    if (!draft.date) { setBookingError('Please choose a date.'); return; }
    if (draft.date < todayIso) { setBookingError('That date has passed. Please choose today or a future date.'); return; }
    setBookingError('');
    pushMessage('user', draft.date);
    setBookingStep('guests');
    pushMessage('model', 'How many guests? Adults and children (ages 3-9).');
  };
  const submitGuests = () => {
    if (draft.adults + draft.children < 1) { setBookingError('At least 1 guest is needed.'); return; }
    setBookingError('');
    pushMessage('user', `${draft.adults} adult(s), ${draft.children} child(ren)`);
    setBookingStep('name');
    pushMessage('model', 'Your name for the booking?');
  };
  const submitName = () => {
    if (!draft.name.trim()) { setBookingError('Please enter your name.'); return; }
    setBookingError('');
    pushMessage('user', draft.name.trim());
    setBookingStep('pickup');
    pushMessage('model', isNye
      ? 'The NYE cruise boards directly at Deira Creek pier (Baniyas Road) — there is no hotel pickup for this cruise. Which area will you be coming from?'
      : 'Pickup hotel or location in Dubai?');
  };
  const submitPickup = () => {
    if (!draft.pickup.trim()) { setBookingError('Please enter your pickup hotel or location.'); return; }
    setBookingError('');
    pushMessage('user', draft.pickup.trim());
    setBookingStep('summary');
    pushMessage('model', 'Here is your request. Tap "Send to WhatsApp" and our team will confirm availability and the final price. No payment is taken in this chat.');
  };
  const whatsappBookingUrl = () => {
    const lines = [
      'Hello Phoenix team, I would like to book:',
      `Tour: ${draft.tour}`,
      `Date: ${draft.date}`,
      `Guests: ${draft.adults} adult(s), ${draft.children} child(ren)`,
      `Name: ${draft.name.trim()}`,
      isNye ? `Coming from: ${draft.pickup.trim()} (direct pier boarding)` : `Pickup: ${draft.pickup.trim()}`,
      'Please confirm availability and price.',
    ];
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  if (!enabled) return null;

  const chipClass = 'shrink-0 min-h-[44px] px-3.5 py-2 rounded-full bg-[#241E16] hover:bg-[#2E2519] active:scale-[0.97] text-[#C9A24B] border border-[#3A3122] text-[12px] font-semibold transition motion-reduce:transition-none cursor-pointer';
  const primaryBtnClass = 'min-h-[44px] px-4 py-2.5 rounded-lg bg-[#8A6D2F] hover:bg-[#6E5626] active:scale-[0.97] text-white text-[13px] font-bold cursor-pointer transition motion-reduce:transition-none';
  const ghostBtnClass = 'min-h-[44px] px-4 py-2.5 rounded-lg bg-transparent hover:bg-[#241E16] active:scale-[0.97] text-[#B8AB98] border border-[#3A3122] text-[13px] font-semibold cursor-pointer transition motion-reduce:transition-none';
  const fieldClass = 'w-full min-h-[44px] bg-[#14110C] border border-[#3A3122] rounded-lg px-3 py-2 text-sm text-[#EDE6DA] focus:outline-none focus:ring-2 focus:ring-[#C9A24B] [color-scheme:dark]';

  const stepper = (label: string, value: number, setValue: (v: number) => void) => (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm text-[#E3DACB]">{label}</span>
      <div className="flex items-center gap-2">
        <button type="button" aria-label={`Decrease ${label}`}
          onClick={() => setValue(Math.max(0, value - 1))}
          className="w-11 h-11 rounded-lg border border-[#3A3122] bg-[#241E16] text-[#C9A24B] text-lg font-bold active:scale-[0.97] transition motion-reduce:transition-none cursor-pointer">−</button>
        <span className="w-8 text-center text-sm font-bold text-[#EDE6DA] tabular-nums">{value}</span>
        <button type="button" aria-label={`Increase ${label}`}
          onClick={() => setValue(Math.min(50, value + 1))}
          className="w-11 h-11 rounded-lg border border-[#3A3122] bg-[#241E16] text-[#C9A24B] text-lg font-bold active:scale-[0.97] transition motion-reduce:transition-none cursor-pointer">+</button>
      </div>
    </div>
  );

  return (
    <>
      <div className="fixed left-3 sm:left-5 z-40" style={{ bottom: 'calc(1rem + env(safe-area-inset-bottom, 0px))' }}>
        <button type="button" onClick={() => setIsOpen((prev) => !prev)}
          aria-label={isOpen ? 'Close Phoenix concierge chat' : 'Open Phoenix concierge chat'}
          aria-expanded={isOpen}
          className="flex items-center justify-center gap-2 min-h-[44px] px-3.5 py-2.5 rounded-full bg-[#100E0A] hover:bg-[#1B1712] active:scale-[0.97] text-[#EDE6DA] border border-[#C9A24B] shadow-lg transition motion-reduce:transition-none cursor-pointer">
          <MaterialIcon name={isOpen ? 'close' : 'chat'} className="text-[18px] text-[#C9A24B]" />
          <span className="text-xs font-bold tracking-wide">{isOpen ? 'Close' : 'Chat with us'}</span>
        </button>
      </div>

      {isOpen && (
        <div role="dialog" aria-modal="true" aria-labelledby="ai-concierge-title"
          className="fixed left-3 right-3 sm:left-6 sm:right-auto z-50 w-auto sm:w-[400px] bg-[#1B1712] rounded-2xl shadow-2xl border border-[#3A3122] overflow-hidden flex flex-col max-h-[78dvh] sm:max-h-[80vh]"
          style={{ bottom: 'calc(4.5rem + env(safe-area-inset-bottom, 0px))' }}>
          <div className="bg-[#100E0A] px-4 py-3 flex items-center justify-between gap-2 border-b border-[#C9A24B] shrink-0">
            <div className="min-w-0">
              <h2 id="ai-concierge-title" className="text-[#C9A24B] font-bold tracking-[0.18em] text-[13px] uppercase truncate">{botName}</h2>
              <p className="text-[11px] text-[#B8AB98] truncate">Prices, pickup &amp; booking help · {WHATSAPP_DISPLAY}</p>
            </div>
            <button type="button" onClick={() => setIsOpen(false)} aria-label="Close chat"
              className="w-11 h-11 rounded-lg bg-[#241E16] hover:bg-[#2E2519] active:scale-[0.97] text-[#EDE6DA] flex items-center justify-center cursor-pointer transition motion-reduce:transition-none shrink-0">
              <MaterialIcon name="close" className="text-[18px]" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#14110C]" aria-live="polite">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-line ${
                  msg.role === 'user'
                    ? 'bg-[#8A6D2F] text-white rounded-br-sm'
                    : 'bg-[#1B1712] text-[#E3DACB] border border-[#2E2820] rounded-tl-sm'
                }`}>{msg.text}</div>
                {msg.actionCard?.type === 'price_quote' && msg.actionCard.data && (
                  <div className="mt-2 w-[88%] bg-[#1B1712] rounded-xl border border-[#3A3122] p-3 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[13px] font-bold text-[#EDE6DA]">{msg.actionCard.data.tour}</span>
                      {typeof msg.actionCard.data.total_aed === 'number' && (
                        <span className="text-[13px] font-extrabold text-[#C9A24B] shrink-0 tabular-nums">
                          {currency} {Math.round(msg.actionCard.data.total_aed * rateInfo.rate)}
                        </span>
                      )}
                    </div>
                    {msg.actionCard.data.breakdown && (
                      <p className="text-[12px] text-[#B8AB98]">{msg.actionCard.data.breakdown}</p>
                    )}
                    <div className="flex items-center gap-2 pt-1">
                      <button type="button" onClick={startBooking} className={`${primaryBtnClass} flex-1`}>Book this tour</button>
                      <button type="button" onClick={onOpenWhatsApp} className={ghostBtnClass}>WhatsApp</button>
                    </div>
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex items-start" aria-label="Concierge is typing">
                <div className="bg-[#1B1712] border border-[#2E2820] rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#C9A24B] animate-bounce motion-reduce:animate-none"></span>
                  <span className="w-2 h-2 rounded-full bg-[#C9A24B] animate-bounce motion-reduce:animate-none [animation-delay:150ms]"></span>
                  <span className="w-2 h-2 rounded-full bg-[#C9A24B] animate-bounce motion-reduce:animate-none [animation-delay:300ms]"></span>
                </div>
              </div>
            )}

            {bookingStep && (
              <div className="bg-[#1B1712] border border-[#C9A24B] rounded-xl p-3.5 space-y-3">
                {bookingStep === 'tour' && (
                  <div className="flex flex-wrap gap-2">
                    {BOOKING_TOURS.map((tour) => (
                      <button key={tour} type="button" onClick={() => chooseTour(tour)} className={chipClass}>{tour}</button>
                    ))}
                  </div>
                )}
                {bookingStep === 'date' && (
                  <>
                    <label className="block text-[12px] font-semibold text-[#B8AB98]" htmlFor="booking-date">Tour date</label>
                    <input id="booking-date" type="date" min={todayIso} value={draft.date}
                      onChange={(e) => setDraft((d) => ({ ...d, date: e.target.value }))} className={fieldClass} />
                    <button type="button" onClick={submitDate} className={`${primaryBtnClass} w-full`}>Continue</button>
                  </>
                )}
                {bookingStep === 'guests' && (
                  <>
                    {stepper('Adults', draft.adults, (v) => setDraft((d) => ({ ...d, adults: v })))}
                    {stepper('Children (3-9)', draft.children, (v) => setDraft((d) => ({ ...d, children: v })))}
                    <button type="button" onClick={submitGuests} className={`${primaryBtnClass} w-full`}>Continue</button>
                  </>
                )}
                {bookingStep === 'name' && (
                  <>
                    <label className="block text-[12px] font-semibold text-[#B8AB98]" htmlFor="booking-name">Your name</label>
                    <input id="booking-name" type="text" autoComplete="name" maxLength={80} value={draft.name}
                      onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                      placeholder="e.g. Ahmed Khan" className={fieldClass} />
                    <button type="button" onClick={submitName} className={`${primaryBtnClass} w-full`}>Continue</button>
                  </>
                )}
                {bookingStep === 'pickup' && (
                  <>
                    <label className="block text-[12px] font-semibold text-[#B8AB98]" htmlFor="booking-pickup">
                      {isNye ? 'Area you are coming from' : 'Pickup hotel / location'}
                    </label>
                    <input id="booking-pickup" type="text" maxLength={120} value={draft.pickup}
                      onChange={(e) => setDraft((d) => ({ ...d, pickup: e.target.value }))}
                      placeholder={isNye ? 'e.g. Deira' : 'e.g. Hilton Dubai Marina'} className={fieldClass} />
                    <button type="button" onClick={submitPickup} className={`${primaryBtnClass} w-full`}>Review booking</button>
                  </>
                )}
                {bookingStep === 'summary' && (
                  <>
                    <dl className="text-[13px] text-[#E3DACB] space-y-1.5">
                      <div className="flex justify-between gap-3"><dt className="text-[#B8AB98]">Tour</dt><dd className="font-semibold text-right">{draft.tour}</dd></div>
                      <div className="flex justify-between gap-3"><dt className="text-[#B8AB98]">Date</dt><dd className="font-semibold tabular-nums">{draft.date}</dd></div>
                      <div className="flex justify-between gap-3"><dt className="text-[#B8AB98]">Guests</dt><dd className="font-semibold tabular-nums">{draft.adults} adult(s), {draft.children} child(ren)</dd></div>
                      <div className="flex justify-between gap-3"><dt className="text-[#B8AB98]">Name</dt><dd className="font-semibold text-right">{draft.name.trim()}</dd></div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-[#B8AB98]">{isNye ? 'Coming from' : 'Pickup'}</dt>
                        <dd className="font-semibold text-right">{draft.pickup.trim()}</dd>
                      </div>
                    </dl>
                    <p className="text-[12px] text-[#B8AB98]">Availability and final price are confirmed by our team on WhatsApp. No payment in this chat.</p>
                    <a href={whatsappBookingUrl()} target="_blank" rel="noopener noreferrer"
                      className={`${primaryBtnClass} w-full flex items-center justify-center text-center no-underline`}>
                      Send to WhatsApp
                    </a>
                    <button type="button" onClick={() => onOpenBooking(matchExperienceId(draft.tour))}
                      className={`${ghostBtnClass} w-full`}>Or use the booking form</button>
                  </>
                )}
                {bookingError && <p role="alert" className="text-[12px] font-semibold text-[#E08A6B]">{bookingError}</p>}
                <button type="button" onClick={cancelBooking}
                  className="min-h-[44px] px-2 text-[12px] font-semibold text-[#B8AB98] hover:text-[#EDE6DA] cursor-pointer">
                  Cancel booking
                </button>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {!bookingStep && (
            <div className="px-3 py-2 bg-[#1B1712] border-t border-[#2E2820] flex items-center gap-2 overflow-x-auto shrink-0">
              <button type="button" onClick={startBooking}
                className={`${chipClass} bg-[#8A6D2F] text-white border-[#8A6D2F] hover:bg-[#6E5626]`}>
                Book a tour
              </button>
              {quickPrompts.map((qp, idx) => (
                <button key={idx} type="button" onClick={() => handleSendMessage(qp.query)} className={chipClass}>
                  {qp.label}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
            className="p-3 bg-[#1B1712] border-t border-[#2E2820] flex items-center gap-2 shrink-0"
            style={{ paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom, 0px))' }}>
            <input type="text" aria-label="Ask the Phoenix concierge a question"
              value={input} maxLength={1000} onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about prices, pickup, NYE cruise..."
              className="flex-1 min-w-0 min-h-[44px] bg-[#14110C] border border-[#3A3122] rounded-xl px-3 py-2 text-sm text-[#EDE6DA] placeholder:text-[#8A7D68] focus:outline-none focus:ring-2 focus:ring-[#C9A24B]" />
            <button type="submit" disabled={!input.trim() || isLoading} aria-label="Send message"
              className="w-11 h-11 rounded-xl bg-[#8A6D2F] hover:bg-[#6E5626] active:scale-[0.97] disabled:opacity-50 text-white flex items-center justify-center shrink-0 cursor-pointer transition motion-reduce:transition-none">
              <MaterialIcon name="send" className="text-[18px]" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};
