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

interface QuickPrompt {
  label: string;
  query: string;
}

interface ActionCardData {
  type: string;
  data: {
    tour?: string;
    total_aed?: number;
    breakdown?: string;
    payment_policy?: string;
  };
}

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  actionCard?: ActionCardData | null;
  timestamp: string;
}

const CONVERSATION_STORAGE_KEY = 'phoenix_ai_conversation_id';

export const AiBookingAgentWidget: React.FC<AiBookingAgentWidgetProps> = ({
  currency,
  onOpenBooking,
  onOpenWhatsApp,
  experiences = [],
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [botName, setBotName] = useState('Phoenix AI Desert Concierge');
  const [quickPrompts, setQuickPrompts] = useState<QuickPrompt[]>([
    { label: 'Evening Safari Price', query: 'Calculate price for 2 Adults on Evening Desert Safari' },
    { label: 'Can-Am 2-Seater Buggy', query: 'What is the price for Can-Am 2-Seater dune buggy for 30 mins?' },
    { label: 'Safety & Pregnancy', query: 'Is dune bashing safe for pregnant women and small toddlers?' },
    { label: 'BBQ Dinner Menu', query: 'What is included in the 5-star desert safari camp dinner menu?' },
  ]);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: 'Marhaban! I am your Phoenix AI Desert Concierge.\n\nAsk me about tour rates, private 4x4 Land Cruisers, Can-Am buggies, camp dinner menus, or hotel pickup timings.',
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string>(() => {
    try {
      return localStorage.getItem(CONVERSATION_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const rateInfo = CURRENCY_RATES[currency];

  useEffect(() => {
    fetch('/api/agent/config')
      .then((res) => res.json())
      .then((data) => {
        if (data?.ok) {
          setEnabled(data.enabled !== false);
          if (data.botName) setBotName(data.botName);
          if (Array.isArray(data.quickPrompts) && data.quickPrompts.length > 0) {
            setQuickPrompts(data.quickPrompts);
          }
          if (data.welcomeMessage) {
            setMessages((prev) => {
              if (prev.length === 1 && prev[0].id === 'welcome') {
                return [{ ...prev[0], text: data.welcomeMessage }];
              }
              return prev;
            });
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
          const restored: ChatMessage[] = data.conversation.messages.map((m: any) => ({
            id: m.id || String(Math.random()),
            role: m.sender === 'user' ? 'user' : 'model',
            text: m.text || '',
            actionCard: m.actionCard || null,
            timestamp: m.timestamp || new Date().toISOString(),
          }));
          setMessages(restored);
        } else if (data && data.ok === false) {
          try {
            localStorage.removeItem(CONVERSATION_STORAGE_KEY);
          } catch {
            // Ignore storage error
          }
          setConversationId('');
        }
      })
      .catch(() => {});
  }, [conversationId]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isLoading]);

  const matchExperienceId = (tourName?: string): string => {
    const q = (tourName || '').toLowerCase();
    const matched = experiences.find(
      (exp) =>
        q.includes(exp.id.toLowerCase()) ||
        q.includes(exp.title.toLowerCase()) ||
        (q.includes('buggy') && exp.id.includes('buggy')) ||
        (q.includes('quad') && exp.id.includes('quad')) ||
        (q.includes('morning') && exp.id.includes('morning')) ||
        (q.includes('vip') && exp.id.includes('vip')) ||
        (q.includes('abu dhabi') && exp.id.includes('abu-dhabi')) ||
        (q.includes('dhow') && exp.id.includes('dhow'))
    );
    return matched?.id || 'evening-desert-safari';
  };

  const handleSendMessage = async (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if (!text || isLoading) return;

    const userMsg: ChatMessage = {
      id: 'usr_' + Date.now(),
      role: 'user',
      text,
      timestamp: new Date().toISOString(),
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    if (!textOverride) setInput('');
    setIsLoading(true);

    try {
      const historyPayload = nextMessages
        .filter((m) => m.id !== 'welcome')
        .slice(-12)
        .map((m) => ({
          role: m.role,
          text: m.text.slice(0, 3500),
        }));

      const res = await fetch('/api/agent/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: historyPayload.slice(0, -1),
          conversationId: conversationId || undefined,
        }),
      });

      const data = await res.json();
      if (data?.conversationId && data.conversationId !== conversationId) {
        setConversationId(data.conversationId);
        try {
          localStorage.setItem(CONVERSATION_STORAGE_KEY, data.conversationId);
        } catch {
          // Ignore storage error
        }
      }

      const replyText =
        data?.reply ||
        data?.error ||
        'Please contact our 24/7 VIP Concierge on WhatsApp at +971 56 150 5270 for immediate assistance.';

      setMessages((prev) => [
        ...prev,
        {
          id: 'agt_' + Date.now(),
          role: 'model',
          text: replyText,
          actionCard: data?.actionCard || null,
          timestamp: data?.timestamp || new Date().toISOString(),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: 'err_' + Date.now(),
          role: 'model',
          text: 'Connection issue reaching the concierge service. Please tap WhatsApp below or call +971 56 150 5270.',
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!enabled) return null;

  return (
    <>
      {/* Floating AI Concierge Trigger (Bottom-Left to avoid WhatsApp FAB on Bottom-Right) */}
      <div className="fixed bottom-4 left-3 sm:bottom-5 sm:left-5 z-40">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label="Toggle Phoenix AI Desert Concierge"
          title="Ask Phoenix AI Safari Concierge"
          className="group flex items-center justify-center gap-2 px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-full bg-[#100E0A]/95 hover:bg-[#1E293B] text-white border border-amber-400/70 ring-2 ring-amber-500/25 shadow-[0_8px_28px_rgba(234,88,12,0.35)] backdrop-blur-md transition-all hover:scale-105 active:scale-95 cursor-pointer"
        >
          <span className="relative w-7 h-7 rounded-full bg-gradient-to-br from-[#8A6D2F] to-[#8A6D2F] flex items-center justify-center shrink-0 shadow-sm">
            <MaterialIcon name="smart_toy" className="text-[17px] text-white" />
            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#100E0A] animate-pulse"></span>
          </span>
          <span className="text-[11px] font-bold tracking-wide text-amber-100 group-hover:text-white sm:hidden">
            AI Chat
          </span>
          <span className="text-xs font-bold tracking-wide text-amber-50 group-hover:text-white hidden sm:inline">
            AI Concierge
          </span>
        </button>
      </div>

      {/* Chat Drawer */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ai-concierge-title"
          className="fixed bottom-20 left-3 right-3 sm:bottom-24 sm:left-6 sm:right-auto z-50 w-auto sm:w-[400px] bg-[#1B1712] rounded-2xl shadow-2xl border border-[#3A3122] overflow-hidden flex flex-col max-h-[75dvh] sm:max-h-[78vh]"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-[#100E0A] via-[#292524] to-[#44403C] text-white px-4 py-3 flex items-center justify-between gap-2 border-b border-amber-500/30 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#8A6D2F] to-[#8A6D2F] flex items-center justify-center shrink-0">
                <MaterialIcon name="explore" className="text-[20px] text-white" />
              </div>
              <div className="min-w-0">
                <h2 id="ai-concierge-title" className="font-bold text-sm truncate">{botName}</h2>
                <p className="text-[11px] text-amber-300 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0"></span>
                  <span className="truncate">Live Quotes &amp; Itinerary Guide</span>
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close AI Concierge"
              className="w-10 h-10 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer transition-colors shrink-0"
            >
              <MaterialIcon name="close" className="text-[18px]" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#14110C]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line shadow-2xs ${
                    msg.role === 'user'
                      ? 'bg-[#8A6D2F] text-white rounded-br-xs'
                      : 'bg-[#1B1712] text-[#E3DACB] border border-[#2E2820] rounded-tl-xs'
                  }`}
                >
                  {msg.text}
                </div>

                {msg.actionCard?.type === 'price_quote' && msg.actionCard.data && (
                  <div className="mt-2 w-[88%] bg-[#1B1712] rounded-xl border border-[#3A3122] p-3 shadow-sm space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-bold text-[#EDE6DA]">
                        {msg.actionCard.data.tour}
                      </span>
                      {typeof msg.actionCard.data.total_aed === 'number' && (
                        <span className="text-xs font-extrabold text-[#C9A24B] shrink-0">
                          {currency}{' '}
                          {Math.round(msg.actionCard.data.total_aed * rateInfo.rate)}
                        </span>
                      )}
                    </div>
                    {msg.actionCard.data.breakdown && (
                      <p className="text-[11px] text-[#B8AB98]">{msg.actionCard.data.breakdown}</p>
                    )}
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onOpenBooking(matchExperienceId(msg.actionCard?.data?.tour))}
                        className="flex-1 py-2 px-3 rounded-lg bg-[#8A6D2F] hover:bg-[#6E5626] text-white text-[11px] font-bold cursor-pointer transition-colors"
                      >
                        Book Now
                      </button>
                      <button
                        type="button"
                        onClick={onOpenWhatsApp}
                        className="py-2 px-3 rounded-lg bg-[#16211A] hover:bg-emerald-100 text-emerald-300 border border-[#2A3A2E] text-[11px] font-bold cursor-pointer transition-colors"
                      >
                        WhatsApp
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex items-start">
                <div className="bg-[#1B1712] border border-[#2E2820] rounded-2xl px-3.5 py-2.5 text-xs text-[#B8AB98] flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-600 animate-pulse"></span>
                  <span>Checking fleet rates...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts */}
          {quickPrompts.length > 0 && (
            <div className="px-3 py-2 bg-[#1B1712] border-t border-[#2E2820] flex items-center gap-1.5 overflow-x-auto scrollbar-none shrink-0">
              {quickPrompts.map((qp, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSendMessage(qp.query)}
                  className="shrink-0 min-h-[36px] px-3 py-1.5 rounded-full bg-[#241E16] hover:bg-[#2A2118] text-[#C9A24B] border border-[#3A3122] text-[11px] font-semibold transition-colors cursor-pointer"
                >
                  {qp.label}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 bg-[#1B1712] border-t border-[#2E2820] flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              aria-label="Ask Phoenix AI Concierge a question"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about safaris, buggies, or rates..."
              className="flex-1 min-w-0 min-h-[40px] bg-[#1B1712] border border-[#2E2820] rounded-xl px-3 py-2 text-xs text-[#EDE6DA] focus:outline-none focus:ring-2 focus:ring-[#C9A24B]"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              aria-label="Send message"
              className="w-10 h-10 rounded-xl bg-[#8A6D2F] hover:bg-[#6E5626] disabled:opacity-50 text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
            >
              <MaterialIcon name="send" className="text-[18px]" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};
