import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X, ArrowLeftRight, BookOpen, Building2 } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { BookCard } from '../components/BookCard';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import type { Book } from '../types';
import { generateBookCoverSvg, getConditionBadgeColor } from '../utils/bookCover';

interface ExploreBooksPageProps {
  publicPreview?: boolean;
}

export const ExploreBooksPage: React.FC<ExploreBooksPageProps> = ({ publicPreview = false }) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [books, setBooks] = useState<Book[]>([]);
  const [myBooks, setMyBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [subject, setSubject] = useState('ALL');
  const [department, setDepartment] = useState('ALL');
  const [minCondition, setMinCondition] = useState<number>(1);
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sort, setSort] = useState('newest');

  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [requestBook, setRequestBook] = useState<Book | null>(null);
  const [offeredBookId, setOfferedBookId] = useState<number | ''>('');
  const [requestMessage, setRequestMessage] = useState('');
  const [submittingReq, setSubmittingReq] = useState(false);

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const list = await api.getBooks({
        q: query.trim() || undefined,
        subject,
        department,
        minCondition,
        availableOnly,
        sort,
      });
      setBooks(list);
    } catch (err: any) {
      showToast(err.message || 'Failed to load books', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, [subject, department, minCondition, availableOnly, sort]);

  useEffect(() => {
    if (user) {
      api
        .getMyBooks()
        .then((mine) => setMyBooks(mine.filter((b) => b.available)))
        .catch(() => {});
    }
  }, [user]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchBooks();
  };

  const openRequestModal = (book: Book) => {
    if (!user) {
      showToast('Please sign in to send an exchange request.', 'info');
      navigate('/auth?mode=login');
      return;
    }
    if (book.ownerId === user.id) {
      showToast('You cannot request your own book.', 'error');
      return;
    }
    setRequestBook(book);
    setOfferedBookId(myBooks[0]?.id ?? '');
    setRequestMessage(`Hi ${book.ownerName}, I would like to exchange for "${book.title}".`);
  };

  const handleSendRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestBook || !offeredBookId) {
      showToast('Please select one of your available books to offer.', 'error');
      return;
    }
    setSubmittingReq(true);
    try {
      await api.createExchangeRequest({
        offeredBookId: Number(offeredBookId),
        requestedBookId: requestBook.id,
        message: requestMessage,
      });
      showToast('Exchange request sent successfully!', 'success');
      setRequestBook(null);
    } catch (err: any) {
      showToast(err.message || 'Could not send exchange request', 'error');
    } finally {
      setSubmittingReq(false);
    }
  };

  const subjects = [
    'ALL',
    'Database Systems',
    'Data Structures & Algorithms',
    'Java Programming',
    'Mathematics',
    'Physics',
    'Artificial Intelligence',
    'Operating Systems',
    'Computer Networks',
  ];

  const departments = [
    'ALL',
    'Information Technology',
    'Computer Science & Engineering',
    'Electronics & Communication',
    'Mechanical Engineering',
    'Artificial Intelligence & DS',
  ];

  return (
    <div className={publicPreview ? 'min-h-screen bg-surface flex flex-col' : ''}>
      {publicPreview && <Navbar />}

      <div className={publicPreview ? 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full' : ''}>
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-navy">Explore Campus Books</h1>
            <p className="text-sm text-ink-secondary">
              Search by title, author, subject, or ISBN and request direct or smart swaps.
            </p>
          </div>
          <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-white border border-slate-200 text-navy">
            {books.length} {books.length === 1 ? 'Book' : 'Books'} Found
          </span>
        </div>

        {/* Search & Filters Bar */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-card mb-6 space-y-4">
          <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-ink-secondary absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by book title, author, subject, or ISBN..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-navy text-white text-sm font-semibold hover:bg-navy-secondary transition-colors"
            >
              Search
            </button>
          </form>

          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-[11px] font-bold text-ink-secondary mb-1">Subject</label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
              >
                {subjects.map((s) => (
                  <option key={s} value={s}>
                    {s === 'ALL' ? 'All Subjects' : s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-ink-secondary mb-1">
                Department
              </label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
              >
                {departments.map((d) => (
                  <option key={d} value={d}>
                    {d === 'ALL' ? 'All Departments' : d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-ink-secondary mb-1">
                Min Condition
              </label>
              <select
                value={minCondition}
                onChange={(e) => setMinCondition(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
              >
                <option value={1}>Any Condition (1+)</option>
                <option value={2}>Fair or better (2+)</option>
                <option value={3}>Good or better (3+)</option>
                <option value={4}>Very Good or better (4+)</option>
                <option value={5}>Excellent only (5)</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-ink-secondary mb-1">Sort By</label>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="condition">Best Condition</option>
                <option value="alpha">Alphabetical (A–Z)</option>
              </select>
            </div>

            <div className="flex items-end">
              <label className="w-full flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 bg-surface text-xs font-semibold text-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={availableOnly}
                  onChange={(e) => setAvailableOnly(e.target.checked)}
                  className="rounded text-teal focus:ring-teal"
                />
                Available Only
              </label>
            </div>
          </div>
        </div>

        {/* Books Grid */}
        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-80 bg-white rounded-2xl border border-slate-200 animate-pulse" />
            ))}
          </div>
        ) : books.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
            <SlidersHorizontal className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-navy">No matching books found</h3>
            <p className="text-sm text-ink-secondary mt-1">
              Try clearing your filters or add this book to your Wishlist so you get notified when it is listed!
            </p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {books.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                currentUserId={user?.id}
                onViewDetails={setSelectedBook}
                onRequestExchange={openRequestModal}
              />
            ))}
          </div>
        )}
      </div>

      {/* Book Details Modal */}
      {selectedBook && (
        <div className="fixed inset-0 z-50 bg-navy/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedBook(null)}
              className="absolute top-5 right-5 p-2 rounded-xl hover:bg-slate-100 text-ink-secondary"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="grid sm:grid-cols-5 gap-6">
              <div className="sm:col-span-2 bg-surface rounded-2xl p-4 flex items-center justify-center">
                <img
                  src={
                    selectedBook.coverUrl ||
                    generateBookCoverSvg(selectedBook.title, selectedBook.author, selectedBook.subject)
                  }
                  alt={selectedBook.title}
                  className="max-h-60 rounded-lg shadow-sm"
                />
              </div>

              <div className="sm:col-span-3 space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-teal">
                  {selectedBook.subject}
                </span>
                <h2 className="text-2xl font-extrabold text-navy">{selectedBook.title}</h2>
                <p className="text-sm text-ink-secondary">by {selectedBook.author}</p>

                <div className="flex flex-wrap gap-2 pt-1">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-bold border ${getConditionBadgeColor(
                      selectedBook.conditionScore
                    )}`}
                  >
                    Condition: {selectedBook.conditionScore}/5 ({selectedBook.conditionLabel})
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                      selectedBook.available
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}
                  >
                    {selectedBook.available ? 'Available for Exchange' : 'Currently Unavailable'}
                  </span>
                </div>

                <p className="text-sm text-ink leading-relaxed pt-2">
                  {selectedBook.description || 'Academic textbook available for student-to-student swap.'}
                </p>

                <div className="bg-surface rounded-xl p-3.5 text-xs space-y-1.5 border border-slate-200/80">
                  <p className="flex items-center gap-2">
                    <BookOpen className="w-3.5 h-3.5 text-navy" />
                    <strong>ISBN:</strong> {selectedBook.isbn || 'N/A'} •{' '}
                    <strong>Edition:</strong> {selectedBook.edition || 'Standard'}
                  </p>
                  <p className="flex items-center gap-2">
                    <Building2 className="w-3.5 h-3.5 text-navy" />
                    <strong>Owner:</strong> {selectedBook.ownerName} ({selectedBook.ownerDepartment})
                  </p>
                </div>

                <div className="pt-2 flex gap-3">
                  <button
                    onClick={() => {
                      const b = selectedBook;
                      setSelectedBook(null);
                      openRequestModal(b);
                    }}
                    disabled={user?.id === selectedBook.ownerId || !selectedBook.available}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-teal text-white text-sm font-semibold hover:bg-teal-dark disabled:bg-slate-200 disabled:text-slate-500"
                  >
                    <ArrowLeftRight className="w-4 h-4" />
                    {user?.id === selectedBook.ownerId ? 'Your Listed Book' : 'Request Exchange'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Request Exchange Modal */}
      {requestBook && (
        <div className="fixed inset-0 z-50 bg-navy/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setRequestBook(null)}
              className="absolute top-4 right-4 p-2 rounded-xl hover:bg-slate-100 text-ink-secondary"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-extrabold text-navy mb-1">Request Book Exchange</h2>
            <p className="text-xs text-ink-secondary mb-4">
              Requesting <strong>{requestBook.title}</strong> from {requestBook.ownerName} (Condition{' '}
              {requestBook.conditionScore}/5)
            </p>

            {myBooks.length === 0 ? (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 space-y-3">
                <p>You need at least one available listed book to propose a direct exchange.</p>
                <button
                  onClick={() => navigate('/app/add-book')}
                  className="px-4 py-2 rounded-xl bg-navy text-white font-semibold"
                >
                  + Add a Book First
                </button>
              </div>
            ) : (
              <form onSubmit={handleSendRequest} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-ink mb-1.5">
                    Select Your Book to Offer
                  </label>
                  <select
                    value={offeredBookId}
                    onChange={(e) => setOfferedBookId(Number(e.target.value))}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    {myBooks.map((mb) => (
                      <option key={mb.id} value={mb.id}>
                        {mb.title} (Condition {mb.conditionScore}/5)
                      </option>
                    ))}
                  </select>
                </div>

                {offeredBookId && (
                  <div className="p-3 rounded-xl bg-surface border border-slate-200 text-xs">
                    {(() => {
                      const offered = myBooks.find((m) => m.id === Number(offeredBookId));
                      if (!offered) return null;
                      const diff = offered.conditionScore - requestBook.conditionScore;
                      return (
                        <p>
                          Estimated Credit Adjustment for you:{' '}
                          <strong
                            className={
                              diff > 0
                                ? 'text-emerald-700'
                                : diff < 0
                                ? 'text-rose-700'
                                : 'text-ink'
                            }
                          >
                            {diff > 0 ? `+${diff}` : diff} credits
                          </strong>{' '}
                          (based on condition difference).
                        </p>
                      );
                    })()}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-ink mb-1.5">Message</label>
                  <textarea
                    rows={3}
                    value={requestMessage}
                    onChange={(e) => setRequestMessage(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setRequestBook(null)}
                    className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-ink"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingReq}
                    className="flex-1 py-2.5 rounded-xl bg-teal text-white text-sm font-semibold hover:bg-teal-dark disabled:opacity-60"
                  >
                    {submittingReq ? 'Sending...' : 'Send Request'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
