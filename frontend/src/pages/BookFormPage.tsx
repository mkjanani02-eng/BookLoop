import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

const CONDITION_OPTIONS = [
  { score: 1, label: '1 – Poor (Heavy wear / markings)' },
  { score: 2, label: '2 – Fair (Visible wear, fully readable)' },
  { score: 3, label: '3 – Good (Clean pages, minor cover wear)' },
  { score: 4, label: '4 – Very Good (Minimal use, crisp pages)' },
  { score: 5, label: '5 – Excellent (Like new)' },
];

export const BookFormPage: React.FC = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [isbn, setIsbn] = useState('');
  const [subject, setSubject] = useState('Database Systems');
  const [edition, setEdition] = useState('');
  const [description, setDescription] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [conditionScore, setConditionScore] = useState(4);
  const [available, setAvailable] = useState(true);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    api
      .getBookById(Number(id))
      .then((b) => {
        setTitle(b.title);
        setAuthor(b.author);
        setIsbn(b.isbn);
        setSubject(b.subject);
        setEdition(b.edition);
        setDescription(b.description);
        setCoverUrl(b.coverUrl);
        setConditionScore(b.conditionScore);
        setAvailable(b.available);
      })
      .catch((err) => {
        showToast(err.message || 'Book not found', 'error');
        navigate('/app/my-books');
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !author.trim()) {
      showToast('Book title and author are required.', 'error');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        author: author.trim(),
        isbn: isbn.trim(),
        subject,
        edition: edition.trim(),
        description: description.trim(),
        coverUrl: coverUrl.trim(),
        conditionScore,
        available,
      };

      if (isEdit && id) {
        await api.updateBook(Number(id), payload);
        showToast('Book updated successfully!', 'success');
      } else {
        await api.createBook(payload);
        showToast('Book listed! Matching wishlist alerts were sent automatically.', 'success');
      }
      navigate('/app/my-books');
    } catch (err: any) {
      showToast(err.message || 'Failed to save book', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-8 bg-white rounded-2xl border border-slate-200">Loading book details...</div>;
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-sm font-semibold text-ink-secondary hover:text-navy"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-card">
        <h1 className="text-2xl font-extrabold text-navy mb-1">
          {isEdit ? 'Edit Book Listing' : 'Add a Book for Exchange'}
        </h1>
        <p className="text-sm text-ink-secondary mb-6">
          Listing a book automatically notifies any student whose wishlist matches this title or ISBN.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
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
              <label className="block text-xs font-bold text-ink mb-1.5">Author *</label>
              <input
                type="text"
                required
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="e.g. Stuart Russell"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-ink mb-1.5">ISBN</label>
              <input
                type="text"
                value={isbn}
                onChange={(e) => setIsbn(e.target.value)}
                placeholder="978-0136042594"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-ink mb-1.5">Subject</label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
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
              <label className="block text-xs font-bold text-ink mb-1.5">Edition</label>
              <input
                type="text"
                value={edition}
                onChange={(e) => setEdition(e.target.value)}
                placeholder="e.g. 4th Edition"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-ink mb-1.5">Condition Score (1 to 5) *</label>
              <select
                value={conditionScore}
                onChange={(e) => setConditionScore(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                {CONDITION_OPTIONS.map((opt) => (
                  <option key={opt.score} value={opt.score}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-ink mb-1.5">
                Book Cover Image URL (optional)
              </label>
              <input
                type="url"
                value={coverUrl}
                onChange={(e) => setCoverUrl(e.target.value)}
                placeholder="Leave blank for auto-generated academic cover"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-ink mb-1.5">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Note any highlights, included lab manuals, or semester relevance..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <label className="flex items-center gap-2.5 text-sm font-semibold text-ink cursor-pointer">
            <input
              type="checkbox"
              checked={available}
              onChange={(e) => setAvailable(e.target.checked)}
              className="rounded text-teal focus:ring-teal"
            />
            Book is currently available for exchange & Smart Match
          </label>

          <div className="pt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate('/app/my-books')}
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-ink"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-teal text-white text-sm font-semibold hover:bg-teal-dark disabled:opacity-60"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {isEdit ? 'Save Changes' : 'Publish Book'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
