import React, { useState, useEffect } from 'react';
import { getStoredAdminSession } from '../../utils/adminAuth';

interface ChatbotManagerTabProps {
  defaultSubTab?: 'settings' | 'conversations' | 'logs';
}

interface QuickPrompt {
  label: string;
  query: string;
}

interface ChatbotSettings {
  enabled: boolean;
  botName: string;
  welcomeMessage: string;
  systemInstructions: string;
  tone: string;
  temperature: number;
  quickPrompts: QuickPrompt[];
}

export const ChatbotManagerTab: React.FC<ChatbotManagerTabProps> = ({
  defaultSubTab = 'settings',
}) => {
  const [subTab, setSubTab] = useState<'settings' | 'conversations' | 'logs'>(defaultSubTab);
  const [settings, setSettings] = useState<ChatbotSettings>({
    enabled: true,
    botName: 'Phoenix AI Desert Concierge',
    welcomeMessage: '',
    systemInstructions: '',
    tone: 'Warm, prestigious, direct and helpful',
    temperature: 0.7,
    quickPrompts: [],
  });
  const [activeModel, setActiveModel] = useState('');
  const [geminiConfigured, setGeminiConfigured] = useState(false);
  const [conversations, setConversations] = useState<any[]>([]);
  const [selectedConv, setSelectedConv] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setSubTab(defaultSubTab);
  }, [defaultSubTab]);

  const getAuthHeaders = (): Record<string, string> => {
    const token = getStoredAdminSession()?.token || 'phx_token_admin_awalgsm';
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };
  };

  const loadSettings = async () => {
    try {
      const res = await fetch('/api/admin/chatbot/settings', { headers: getAuthHeaders() });
      const data = await res.json();
      if (res.ok && data.ok) {
        setSettings(data.settings);
        setActiveModel(data.activeModel || '');
        setGeminiConfigured(Boolean(data.geminiConfigured));
      }
    } catch {
      setErrorMsg('Failed to load chatbot settings.');
    }
  };

  const loadConversations = async () => {
    try {
      const res = await fetch('/api/admin/chat/conversations', { headers: getAuthHeaders() });
      const data = await res.json();
      if (res.ok && data.ok) {
        setConversations(data.conversations || []);
      }
    } catch {
      setErrorMsg('Failed to load visitor conversations.');
    }
  };

  const loadLogs = async () => {
    try {
      const res = await fetch('/api/admin/chat/logs', { headers: getAuthHeaders() });
      const data = await res.json();
      if (res.ok && data.ok) {
        setLogs(data.logs || []);
      }
    } catch {
      setErrorMsg('Failed to load chat activity logs.');
    }
  };

  useEffect(() => {
    loadSettings();
    loadConversations();
    loadLogs();
  }, []);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/admin/chatbot/settings', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setStatusMsg(data.message || 'Chatbot settings saved.');
        setSettings(data.settings);
      } else {
        setErrorMsg(data.error || 'Failed to save settings.');
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Error saving settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleConvStatus = async (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'resolved' ? 'open' : 'resolved';
    const res = await fetch(`/api/admin/chat/conversations/${id}/status`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      await loadConversations();
      if (selectedConv?.id === id) {
        setSelectedConv((prev: any) => (prev ? { ...prev, status: nextStatus } : null));
      }
    }
  };

  const handleDeleteConv = async (id: string) => {
    const res = await fetch(`/api/admin/chat/conversations/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    if (res.ok) {
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (selectedConv?.id === id) setSelectedConv(null);
    }
  };

  const handleClearResolved = async () => {
    const res = await fetch('/api/admin/chat/conversations/clear-resolved', {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    if (res.ok) {
      await loadConversations();
      setStatusMsg('Resolved conversations cleared.');
    }
  };

  const handleClearLogs = async () => {
    const res = await fetch('/api/admin/chat/clear', {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    if (res.ok) {
      setLogs([]);
      setStatusMsg('Chat activity logs cleared.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#1B1712] p-4 sm:p-6 rounded-2xl border border-[#2E2820] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <h3 className="font-serif font-bold text-lg sm:text-xl text-[#EDE6DA]">
            AI Concierge &amp; Conversations Manager
          </h3>
          <p className="text-xs text-[#B8AB98] mt-1">
            Configure Phoenix AI Concierge behavior, inspect visitor transcripts, and monitor live quote logs.
          </p>
        </div>
        <div className="flex items-center gap-1.5 bg-[#1B1712] p-1 rounded-xl overflow-x-auto max-w-full scrollbar-none shrink-0">
          {(['settings', 'conversations', 'logs'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setSubTab(tab)}
              className={`px-3.5 py-2 min-h-[38px] rounded-lg text-xs font-bold capitalize transition-colors cursor-pointer shrink-0 ${
                subTab === tab ? 'bg-[#8A6D2F] text-white' : 'text-[#CFC4B2] hover:text-[#EDE6DA]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {statusMsg && (
        <div className="p-3 rounded-xl bg-[#16211A] border border-[#2A3A2E] text-emerald-300 text-xs font-semibold">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="p-3 rounded-xl bg-[#2A1714] border border-[#40231E] text-red-300 text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      {subTab === 'settings' && (
        <form
          onSubmit={handleSaveSettings}
          className="bg-[#1B1712] p-4 sm:p-6 rounded-2xl border border-[#2E2820] shadow-xs space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#2E2820]">
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.enabled}
                  onChange={(e) => setSettings({ ...settings, enabled: e.target.checked })}
                  className="rounded border-[#3A3122] text-[#C9A24B]"
                />
                <span className="text-xs font-bold text-[#EDE6DA]">
                  Enable Storefront AI Concierge Widget
                </span>
              </label>
            </div>
            <div className="text-[11px] font-semibold text-[#B8AB98]">
              Engine: <span className="text-[#C9A24B]">{activeModel || 'gemini-4-hydrogen'}</span> •{' '}
              {geminiConfigured ? 'Gemini Connected' : 'Knowledge Base Grounded Mode'}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold uppercase text-[#B8AB98] mb-1">
                Assistant Display Name
              </label>
              <input
                type="text"
                value={settings.botName}
                onChange={(e) => setSettings({ ...settings, botName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#2E2820] text-xs text-[#EDE6DA]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-[#B8AB98] mb-1">
                Response Tone
              </label>
              <input
                type="text"
                value={settings.tone}
                onChange={(e) => setSettings({ ...settings, tone: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#2E2820] text-xs text-[#EDE6DA]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-[#B8AB98] mb-1">
              Welcome Message
            </label>
            <textarea
              rows={3}
              value={settings.welcomeMessage}
              onChange={(e) => setSettings({ ...settings, welcomeMessage: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#2E2820] text-xs text-[#EDE6DA]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-[#B8AB98] mb-1">
              System Instructions
            </label>
            <textarea
              rows={5}
              value={settings.systemInstructions}
              onChange={(e) => setSettings({ ...settings, systemInstructions: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#2E2820] text-xs text-[#EDE6DA] font-mono"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="w-full sm:w-auto px-5 py-2.5 min-h-[44px] rounded-lg bg-[#8A6D2F] hover:bg-[#8A6D2F] text-white text-xs font-bold uppercase tracking-wider cursor-pointer disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Chatbot Settings'}
            </button>
          </div>
        </form>
      )}

      {subTab === 'conversations' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-[#1B1712] p-5 rounded-2xl border border-[#2E2820] shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-sm text-[#EDE6DA]">
                Conversations ({conversations.length})
              </h4>
              <button
                type="button"
                onClick={handleClearResolved}
                className="text-[11px] font-bold text-[#C9A24B] hover:underline cursor-pointer"
              >
                Clear Resolved
              </button>
            </div>
            <div className="divide-y divide-[#2E2820] max-h-[460px] overflow-y-auto">
              {conversations.length === 0 ? (
                <p className="text-xs text-[#A79A86] py-4">No conversations recorded yet.</p>
              ) : (
                conversations.map((conv) => (
                  <div
                    key={conv.id}
                    onClick={() => setSelectedConv(conv)}
                    className={`py-3 px-2 rounded-lg cursor-pointer transition-colors ${
                      selectedConv?.id === conv.id ? 'bg-[#241E16]' : 'hover:bg-[#1B1712]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#EDE6DA] truncate">
                        {conv.customerDetails?.name || conv.id}
                      </span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                          conv.status === 'resolved'
                            ? 'bg-[#16211A] text-emerald-400'
                            : 'bg-[#2A2118] text-[#C9A24B]'
                        }`}
                      >
                        {conv.status || 'open'}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#B8AB98] truncate mt-1">{conv.preview}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="lg:col-span-7 bg-[#1B1712] p-4 sm:p-5 rounded-2xl border border-[#2E2820] shadow-xs min-w-0">
            {!selectedConv ? (
              <p className="text-xs text-[#A79A86] py-8 text-center">
                Select a conversation on the left to inspect its messages.
              </p>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#2E2820]">
                  <div className="min-w-0">
                    <h4 className="font-bold text-sm text-[#EDE6DA] truncate">{selectedConv.id}</h4>
                    <span className="text-[11px] text-[#A79A86]">
                      {selectedConv.messageCount || selectedConv.messages?.length || 0} messages
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleConvStatus(selectedConv.id, selectedConv.status)}
                      className="px-3 py-2 min-h-[38px] rounded-lg bg-[#241E16] hover:bg-[#2A2118] text-[#C9A24B] text-xs font-bold cursor-pointer"
                    >
                      Mark {selectedConv.status === 'resolved' ? 'Open' : 'Resolved'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteConv(selectedConv.id)}
                      className="px-3 py-2 min-h-[38px] rounded-lg bg-[#2A1714] hover:bg-[#331B16] text-red-300 text-xs font-bold cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
                <div className="space-y-2.5 max-h-[400px] overflow-y-auto">
                  {(selectedConv.messages || []).map((m: any, idx: number) => (
                    <div
                      key={m.id || idx}
                      className={`p-3 rounded-xl text-xs whitespace-pre-line break-words ${
                        m.sender === 'user'
                          ? 'bg-[#211B14] text-[#EDE6DA] ml-3 sm:ml-8'
                          : 'bg-amber-50/70 text-[#E3DACB] mr-3 sm:mr-8 border border-[#3A3122]'
                      }`}
                    >
                      <span className="font-bold block text-[10px] uppercase text-[#A79A86] mb-1">
                        {m.sender === 'user' ? 'Visitor' : 'Concierge'}
                      </span>
                      {m.text}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {subTab === 'logs' && (
        <div className="bg-[#1B1712] p-4 sm:p-6 rounded-2xl border border-[#2E2820] shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-bold text-sm text-[#EDE6DA]">
              Recent Interaction Logs ({logs.length})
            </h4>
            <button
              type="button"
              onClick={handleClearLogs}
              className="px-3 py-2 min-h-[38px] rounded-lg bg-[#2A1714] hover:bg-[#331B16] text-red-300 text-xs font-bold cursor-pointer"
            >
              Clear Logs
            </button>
          </div>
          {logs.length === 0 ? (
            <p className="text-xs text-[#A79A86] py-4">No activity logs yet.</p>
          ) : (
            <div className="divide-y divide-[#2E2820] max-h-[480px] overflow-y-auto">
              {logs.map((log) => (
                <div key={log.id} className="py-3 space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-[#A79A86]">
                    <span className="font-bold text-[#C9A24B]">{log.category}</span>
                    <span>
                      {log.timeFormatted} • {log.model}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-[#EDE6DA]">Guest: {log.userMessage}</p>
                  <p className="text-xs text-[#B8AB98] line-clamp-3">Reply: {log.agentReply}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
