import React from 'react';
import { BookOpen, ArrowLeftRight, Eye, Building2 } from 'lucide-react';
import type { Book } from '../types';
import { generateBookCoverSvg, getConditionBadgeColor } from '../utils/bookCover';

interface BookCardProps {
  book: Book;
  currentUserId?: number;
  onViewDetails: (book: Book) => void;
  onRequestExchange?: (book: Book) => void;
}

export const BookCard: React.FC<BookCardProps> = ({
  book,
  currentUserId,
  onViewDetails,
  onRequestExchange,
}) => {
  const isOwner = currentUserId === book.ownerId;
  const coverSrc =
    book.coverUrl && book.coverUrl.trim().length > 0
      ? book.coverUrl
      : generateBookCoverSvg(book.title, book.author, book.subject);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card hover:shadow-card-hover transition-all duration-200 overflow-hidden flex flex-col">
      <div className="relative h-48 bg-navy/5 overflow-hidden flex items-center justify-center p-3">
        <img
          src={coverSrc}
          alt={book.title}
          className="h-full w-auto object-contain rounded-lg shadow-sm"
        />
        <span
          className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
            book.available
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : 'bg-slate-100 text-slate-600 border-slate-300'
          }`}
        >
          {book.available ? 'Available' : 'Unavailable'}
        </span>
        <span
          className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-bold border ${getConditionBadgeColor(
            book.conditionScore
          )}`}
        >
          {book.conditionScore}/5 • {book.conditionLabel}
        </span>
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-teal truncate">
            {book.subject}
          </span>
          {book.edition && (
            <span className="text-[11px] font-medium text-ink-secondary shrink-0">
              {book.edition}
            </span>
          )}
        </div>

        <h3 className="text-base font-bold text-ink line-clamp-1 mb-0.5">{book.title}</h3>
        <p className="text-xs text-ink-secondary mb-3 line-clamp-1">by {book.author}</p>

        <div className="mt-auto pt-3 border-t border-slate-100 space-y-1.5 text-xs text-ink-secondary">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 truncate">
              <BookOpen className="w-3.5 h-3.5 text-navy/60 shrink-0" />
              ISBN: <span className="font-mono text-[11px] text-ink">{book.isbn || 'N/A'}</span>
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-medium text-ink truncate">{book.ownerName}</span>
            <span className="inline-flex items-center gap-1 text-[11px] bg-slate-100 px-2 py-0.5 rounded-md shrink-0">
              <Building2 className="w-3 h-3" />
              {book.ownerDepartment}
            </span>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <button
            onClick={() => onViewDetails(book)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-navy hover:bg-slate-50 transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            View Details
          </button>
          {onRequestExchange && (
            <button
              onClick={() => onRequestExchange(book)}
              disabled={isOwner || !book.available}
              title={
                isOwner
                  ? 'You cannot request your own book'
                  : !book.available
                  ? 'Book is currently unavailable'
                  : 'Request Exchange'
              }
              className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                isOwner || !book.available
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  : 'bg-teal text-white hover:bg-teal-dark shadow-sm'
              }`}
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              {isOwner ? 'Your Book' : 'Request'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
