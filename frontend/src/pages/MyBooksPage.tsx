import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Edit3, Trash2, Eye, EyeOff, BookMarked } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import type { Book } from '../types';
import { generateBookCoverSvg, getConditionBadgeColor } from '../utils/bookCover';

export const MyBooksPage: React.FC = () => {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();
  const navigate = useNavigate();

  const loadBooks = async () => {
    setLoading(true);
    try {
      const list = await api.getMyBooks();
      setBooks(list);
    } catch (err: any) {
      showToast(err.message || 'Failed to load your books', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBooks();
  }, []);

  const handleToggleAvailability = async (book: Book) => {
    try {
      const updated = await api.toggleBookAvailability(book.id, !book.available);
      setBooks((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      showToast(
        updated.available ? 'Book marked as available.' : 'Book marked as unavailable.',
        'success'
      );
    } catch (err: any) {
      showToast(err.message || 'Could not update availability', 'error');
    }
  };

  const handleDelete = async (book: Book) => {
    if (!window.confirm(`Delete "${book.title}" from your listings?`)) return;
    try {
      await api.deleteBook(book.id);
      setBooks((prev) => prev.filter((b) => b.id !== book.id));
      showToast('Book deleted successfully.', 'success');
    } catch (err: any) {
      showToast(err.message || 'Could not delete book', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy">My Listed Books</h1>
          <p className="text-sm text-ink-secondary">
            Manage textbooks you are offering for campus exchange.
          </p>
        </div>
        <Link
          to="/app/add-book"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal text-white text-sm font-semibold hover:bg-teal-dark shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Add New Book
        </Link>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 bg-white rounded-2xl border border-slate-200 animate-pulse" />
          ))}
        </div>
      ) : books.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
          <BookMarked className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-navy">No books listed yet</h3>
          <p className="text-sm text-ink-secondary mt-1 mb-5">
            List textbooks you have finished using so other students can swap with you.
          </p>
          <Link
            to="/app/add-book"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy text-white text-sm font-semibold"
          >
            <Plus className="w-4 h-4" /> Add Your First Book
          </Link>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {books.map((book) => (
            <div
              key={book.id}
              className="bg-white rounded-2xl border border-slate-200/80 shadow-card overflow-hidden flex flex-col"
            >
              <div className="p-4 flex gap-4">
                <img
                  src={
                    book.coverUrl ||
                    generateBookCoverSvg(book.title, book.author, book.subject)
                  }
                  alt={book.title}
                  className="w-20 h-28 object-cover rounded-xl shadow-sm shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <span className="text-[11px] font-bold uppercase text-teal">{book.subject}</span>
                  <h3 className="text-base font-bold text-ink truncate">{book.title}</h3>
                  <p className="text-xs text-ink-secondary truncate">by {book.author}</p>
                  <p className="text-[11px] font-mono text-ink-secondary mt-1">
                    ISBN: {book.isbn || 'N/A'}
                  </p>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${getConditionBadgeColor(
                        book.conditionScore
                      )}`}
                    >
                      {book.conditionScore}/5 • {book.conditionLabel}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                        book.available
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-slate-100 text-slate-600 border-slate-200'
                      }`}
                    >
                      {book.available ? 'Available' : 'Unavailable'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-auto px-4 py-3 bg-surface border-t border-slate-100 flex items-center gap-2">
                <button
                  onClick={() => navigate(`/app/edit-book/${book.id}`)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-navy hover:bg-slate-50"
                >
                  <Edit3 className="w-3.5 h-3.5" /> Edit
                </button>
                <button
                  onClick={() => handleToggleAvailability(book)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-ink hover:bg-slate-50"
                >
                  {book.available ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" /> Hide
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" /> Enable
                    </>
                  )}
                </button>
                <button
                  onClick={() => handleDelete(book)}
                  className="p-2 rounded-xl bg-white border border-rose-200 text-rose-600 hover:bg-rose-50"
                  aria-label="Delete book"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
