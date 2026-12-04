import React, { useState, useEffect } from 'react';
import { getStoredAdminSession } from '../../utils/adminAuth';
import { MaterialIcon } from '../icons/MaterialIcon';

interface KnowledgeBaseEntry {
  id: string;
  title: string;
  category: 'tour' | 'pricing' | 'faq' | 'policy' | 'company' | 'general';
  content: string;
  tags: string[];
  isActive: boolean;
  updatedAt?: string;
}

export const KnowledgeBaseTab: React.FC = () => {
  const [entries, setEntries] = useState<KnowledgeBaseEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Create / Edit Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<KnowledgeBaseEntry['category']>('general');
  const [content, setContent] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [saving, setSaving] = useState(false);

  const getAuthHeaders = (): Record<string, string> => {
    const token = getStoredAdminSession()?.token || 'phx_token_admin_awalgsm';
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };
  };

  const fetchEntries = async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const res = await fetch('/api/admin/knowledge-base/entries', {
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setEntries(data.entries || []);
      } else {
        setErrorMessage(data.error || 'Failed to load knowledge base entries.');
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Network error loading knowledge base.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEntries();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setCategory('general');
    setContent('');
    setTagsText('');
  };

  const handleSaveEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    setSaving(true);
    setStatusMessage(null);
    setErrorMessage(null);

    const tags = tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    try {
      const url = editingId
        ? `/api/admin/knowledge-base/entries/${editingId}`
        : '/api/admin/knowledge-base/entries';
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        body: JSON.stringify({
          title: title.trim(),
          category,
          content: content.trim(),
          tags,
          isActive: true,
        }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setStatusMessage(data.message || 'Knowledge base entry saved.');
        resetForm();
        await fetchEntries();
      } else {
        setErrorMessage(data.error || 'Failed to save entry.');
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Error saving entry.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/knowledge-base/entries/${id}/toggle`, {
        method: 'POST',
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setEntries((prev) => prev.map((item) => (item.id === id ? data.entry : item)));
      }
    } catch {
      setErrorMessage('Failed to toggle entry status.');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/knowledge-base/entries/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        setEntries((prev) => prev.filter((item) => item.id !== id));
        setStatusMessage('Entry deleted.');
      }
    } catch {
      setErrorMessage('Failed to delete entry.');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMessage(null);
    setStatusMessage(null);

    try {
      const text = await file.text();
      const format = file.name.toLowerCase().endsWith('.json') ? 'json' : 'text';
      const res = await fetch('/api/admin/knowledge-base/upload', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ content: text, format, fileName: file.name }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setStatusMessage(data.message || 'Imported entries.');
        setEntries(data.entries || []);
      } else {
        setErrorMessage(data.error || 'Failed to upload knowledge base file.');
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Could not parse uploaded file.');
    } finally {
      e.target.value = '';
    }
  };

  const handleExport = async () => {
    try {
      const res = await fetch('/api/admin/knowledge-base/export', {
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error('Export failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'phoenix_knowledge_base.json';
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      setErrorMessage('Failed to export knowledge base JSON.');
    }
  };

  const filteredEntries = entries.filter((entry) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      entry.title.toLowerCase().includes(q) ||
      entry.content.toLowerCase().includes(q) ||
      entry.category.toLowerCase().includes(q) ||
      (entry.tags || []).some((t) => t.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-[#E9E1DF] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="font-serif font-bold text-xl text-[#1E1B1A]">
            AI Concierge Knowledge Base
          </h3>
          <p className="text-xs text-[#554336] mt-1">
            Manage verified tour facts, policies, and FAQs used to ground Phoenix AI Concierge responses.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="px-3.5 py-2 rounded-lg bg-[#F5ECEA] hover:bg-[#EFE6E4] text-[#1E1B1A] text-xs font-bold cursor-pointer flex items-center gap-1.5">
            <MaterialIcon name="upload_file" className="text-[16px] text-[#8D4B00]" />
            <span>Import JSON / MD</span>
            <input
              type="file"
              accept=".json,.md,.txt"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
          <button
            type="button"
            onClick={handleExport}
            className="px-3.5 py-2 rounded-lg bg-[#1E1B1A] hover:bg-stone-800 text-white text-xs font-bold cursor-pointer flex items-center gap-1.5"
          >
            <MaterialIcon name="download" className="text-[16px]" />
            <span>Export JSON</span>
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
          {statusMessage}
        </div>
      )}
      {errorMessage && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold">
          {errorMessage}
        </div>
      )}

      {/* Add / Edit Entry Form */}
      <form
        onSubmit={handleSaveEntry}
        className="bg-white p-6 rounded-2xl border border-[#E9E1DF] shadow-xs space-y-4"
      >
        <div className="flex items-center justify-between">
          <h4 className="font-bold text-sm text-[#1E1B1A]">
            {editingId ? 'Edit Knowledge Base Entry' : 'Add Knowledge Base Entry'}
          </h4>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs text-stone-500 hover:text-stone-900 font-semibold cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="block text-[11px] font-bold uppercase text-stone-600 mb-1">
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Winter Evening Desert Safari Dress Code"
              required
              className="w-full px-3 py-2 rounded-lg border border-stone-200 text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#8D4B00]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-stone-600 mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as KnowledgeBaseEntry['category'])}
              className="w-full px-3 py-2 rounded-lg border border-stone-200 text-xs text-stone-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#8D4B00]"
            >
              <option value="tour">Tour Details</option>
              <option value="pricing">Pricing</option>
              <option value="faq">FAQ</option>
              <option value="policy">Policy</option>
              <option value="company">Company</option>
              <option value="general">General</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase text-stone-600 mb-1">
            Verified Content
          </label>
          <textarea
            rows={4}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write accurate, factual details for the AI concierge..."
            required
            className="w-full px-3 py-2 rounded-lg border border-stone-200 text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#8D4B00]"
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-4 items-end">
          <div className="flex-1 w-full">
            <label className="block text-[11px] font-bold uppercase text-stone-600 mb-1">
              Tags (comma-separated)
            </label>
            <input
              type="text"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="lahbab, pickup, clothing, winter"
              className="w-full px-3 py-2 rounded-lg border border-stone-200 text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#8D4B00]"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 rounded-lg bg-[#8D4B00] hover:bg-[#B15F00] text-white text-xs font-bold uppercase tracking-wider cursor-pointer disabled:opacity-50"
          >
            {saving ? 'Saving...' : editingId ? 'Update Entry' : 'Save Entry'}
          </button>
        </div>
      </form>

      {/* Entries List */}
      <div className="bg-white p-6 rounded-2xl border border-[#E9E1DF] shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h4 className="font-bold text-sm text-[#1E1B1A]">
            Stored Knowledge Base Entries ({filteredEntries.length})
          </h4>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter entries..."
            className="px-3 py-1.5 rounded-lg border border-stone-200 text-xs text-stone-900 w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-[#8D4B00]"
          />
        </div>

        {loading ? (
          <p className="text-xs text-stone-500">Loading knowledge base entries...</p>
        ) : filteredEntries.length === 0 ? (
          <p className="text-xs text-stone-500 py-4">
            No custom knowledge base entries yet. Add an entry above or import a JSON/Markdown file.
          </p>
        ) : (
          <div className="divide-y divide-stone-100">
            {filteredEntries.map((entry) => (
              <div key={entry.id} className="py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm text-stone-900">{entry.title}</span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-50 text-[#8D4B00] text-[10px] font-bold uppercase border border-amber-200">
                      {entry.category}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        entry.isActive !== false
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-stone-100 text-stone-500'
                      }`}
                    >
                      {entry.isActive !== false ? 'Active' : 'Disabled'}
                    </span>
                  </div>
                  <p className="text-xs text-stone-600 whitespace-pre-line">{entry.content}</p>
                  {entry.tags && entry.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {entry.tags.map((tag, idx) => (
                        <span
                          key={idx}
                          className="text-[10px] px-2 py-0.5 rounded bg-stone-100 text-stone-600"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(entry.id);
                      setTitle(entry.title);
                      setCategory(entry.category);
                      setContent(entry.content);
                      setTagsText((entry.tags || []).join(', '));
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-xs font-semibold text-stone-800 cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggle(entry.id)}
                    className="px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-xs font-semibold text-[#8D4B00] cursor-pointer"
                  >
                    {entry.isActive !== false ? 'Disable' : 'Enable'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(entry.id)}
                    className="px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-xs font-semibold text-red-700 cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
