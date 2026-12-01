import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Plus, Trash2, Edit3, CheckCircle2, Clock, Sparkles } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import type { WishlistItem } from '../types';

export const WishlistPage: React.FC = () => {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [subject, setSubject] = useState('Artificial Intelligence');
  const [isbn, setIsbn] = useState('');
  const [preferredCondition, setPreferredCondition] = useState<string>('');
  const [saving, setSaving] = useState(false);

  const { showToast } = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const list = await api.getMyWishlist();
      setItems(list);
    } catch (err: any) {
      showToast(err.message || 'Failed to load wishlist', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setAuthor('');
    setSubject('Artificial Intelligence');
    setIsbn('');
    setPreferredCondition('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      showToast('Please enter a book title.', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        author: author.trim(),
        subject,
        isbn: isbn.trim(),
        preferredCondition: preferredCondition ? Number(preferredCondition) : null,
      };
      if (editingId) {
        await api.updateWishlistItem(editingId, payload);
        showToast('Wishlist item updated!', 'success');
      } else {
        await api.addWishlistItem(payload);
        showToast('Added to wishlist! Alerts are active.', 'success');
      }
      resetForm();
      await load();
    } catch (err: any) {
      showToast(err.message || 'Could not save wishlist item', 'error');
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (item: WishlistItem) => {
    setEditingId(item.id);
    setTitle(item.title);
    setAuthor(item.author);
    setSubject(item.subject || 'Artificial Intelligence');
    setIsbn(item.isbn || '');
    setPreferredCondition(item.preferredCondition ? String(item.preferredCondition) : '');
  };

  const handleRemove = async (id: number) => {
    try {
      await api.deleteWishlistItem(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
      showToast('Removed from wishlist.', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to remove item', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy">My Book Wishlist</h1>
        <p className="text-sm text-ink-secondary">
          Track textbooks you need. Unavailable items stay active and trigger instant alerts when listed.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Form */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-card h-fit">
          <h2 className="text-lg font-extrabold text-navy mb-4">
            {editingId ? 'Edit Wishlist Item' : 'Add Wanted Book'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-ink mb-1.5">Book Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. AI Basics"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-ink mb-1.5">Author</label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="e.g. Stuart Russell"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-ink mb-1.5">Subject</label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                >
                  <option>Database Systems</option>
                  <option>Data Structures & Algorithms</option>
                  <option>Java Programming</option>
                  <option>Mathematics</option>
                  <option>Physics</option>
                  <option>Artificial Intelligence</option>
                  <option>Operating Systems</option>
                  <option>Computer Networks</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-ink mb-1.5">
                  Min Condition (opt)
                </label>
                <select
                  value={preferredCondition}
                  onChange={(e) => setPreferredCondition(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                >
                  <option value="">Any Condition</option>
                  <option value="2">2+ Fair</option>
                  <option value="3">3+ Good</option>
                  <option value="4">4+ Very Good</option>
                  <option value="5">5 Excellent</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-ink mb-1.5">ISBN (optional)</label>
              <input
                type="text"
                value={isbn}
                onChange={(e) => setIsbn(e.target.value)}
                placeholder="Optional ISBN for exact matching"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div className="flex gap-2">
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-ink"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                disabled={saving}
                className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-teal text-white text-sm font-semibold hover:bg-teal-dark"
              >
                <Plus className="w-4 h-4" />
                {editingId ? 'Update Wishlist' : 'Add to Wishlist'}
              </button>
            </div>
          </form>
        </div>

        {/* List */}
        <div className="lg:col-span-7 space-y-4">
          {loading ? (
            <div className="p-8 bg-white rounded-2xl border border-slate-200">Loading wishlist...</div>
          ) : items.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 text-center border border-slate-200">
              <Heart className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-navy">Your wishlist is empty</h3>
              <p className="text-xs text-ink-secondary mt-1">
                Add books you need for the semester so Smart Match can include you in cycles.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-card space-y-3"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-teal">
                      {item.subject}
                    </span>
                    <h3 className="text-lg font-extrabold text-ink">{item.title}</h3>
                    <p className="text-xs text-ink-secondary">
                      {item.author ? `Author: ${item.author}` : 'Any author'}{' '}
                      {item.isbn && `• ISBN: ${item.isbn}`}{' '}
                      {item.preferredCondition && `• Min Condition: ${item.preferredCondition}/5`}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => startEdit(item)}
                      className="p-2 rounded-xl border border-slate-200 text-navy hover:bg-slate-50"
                      aria-label="Edit wishlist item"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleRemove(item.id)}
                      className="p-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50"
                      aria-label="Remove wishlist item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {item.matchingBooks && item.matchingBooks.length > 0 ? (
                  <div className="p-3.5 rounded-xl bg-teal-light/60 border border-teal/20 space-y-2">
                    <p className="text-xs font-bold text-teal-dark flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      {item.matchingBooks.length} Matching Book(s) Available Now!
                    </p>
                    <div className="space-y-1.5">
                      {item.matchingBooks.map((mb) => (
                        <div
                          key={mb.id}
                          className="flex items-center justify-between text-xs bg-white px-3 py-2 rounded-lg border border-slate-200"
                        >
                          <span>
                            <strong>{mb.title}</strong> • Owner: {mb.ownerName} (Cond{' '}
                            {mb.conditionScore}/5)
                          </span>
                          <Link
                            to={`/app/explore?q=${encodeURIComponent(mb.title)}`}
                            className="font-bold text-teal hover:underline"
                          >
                            View
                          </Link>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/80 flex items-center justify-between text-xs text-amber-800">
                    <span className="flex items-center gap-1.5 font-medium">
                      <Clock className="w-4 h-4" />
                      Currently unavailable — Alert active! We&apos;ll notify you when listed.
                    </span>
                    <Sparkles className="w-4 h-4 text-accent" />
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
