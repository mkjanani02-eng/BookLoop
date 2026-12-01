import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookMarked,
  Heart,
  ArrowLeftRight,
  CheckCircle2,
  Coins,
  GitGraph,
  Bell,
  Clock,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import type {
  Book,
  ExchangeRequest,
  NotificationItem,
  SmartMatchProposal,
  WishlistItem,
} from '../types';

export const DashboardPage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const [myBooks, setMyBooks] = useState<Book[]>([]);
  const [allBooks, setAllBooks] = useState<Book[]>([]);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [requests, setRequests] = useState<{ incoming: ExchangeRequest[]; outgoing: ExchangeRequest[] }>({
    incoming: [],
    outgoing: [],
  });
  const [matches, setMatches] = useState<SmartMatchProposal[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        await refreshUser();
        const [mine, catalog, wish, reqs, matchRes, notifs] = await Promise.all([
          api.getMyBooks(),
          api.getBooks({ sort: 'newest', availableOnly: true }),
          api.getMyWishlist(),
          api.getMyRequests(),
          api.getSmartMatches(),
          api.getNotifications(),
        ]);
        setMyBooks(mine);
        setAllBooks(catalog);
        setWishlist(wish);
        setRequests(reqs);
        setMatches(
          matchRes.proposals.filter((p) =>
            p.participants.some((part) => part.studentId === user?.id)
          )
        );
        setNotifications(notifs);
      } catch {
        // Handled by empty states
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user?.id]);

  const pendingIncoming = requests.incoming.filter((r) => r.status === 'PENDING');
  const pendingOutgoing = requests.outgoing.filter((r) => r.status === 'PENDING');
  const pendingCount = pendingIncoming.length + pendingOutgoing.length;

  const recentBooks = allBooks.filter((b) => b.ownerId !== user?.id).slice(0, 4);
  const wishlistTitles = wishlist.map((w) => w.title.toLowerCase());
  const recommendedBooks = allBooks
    .filter(
      (b) =>
        b.ownerId !== user?.id &&
        (wishlistTitles.some((wt) => b.title.toLowerCase().includes(wt) || wt.includes(b.title.toLowerCase())) ||
          b.ownerDepartment === user?.department)
    )
    .slice(0, 4);

  const wishlistNotifications = notifications.filter((n) => n.type === 'WISHLIST_ALERT');

  const summaryCards = [
    {
      label: 'Books Listed',
      value: myBooks.length,
      icon: BookMarked,
      color: 'bg-navy/10 text-navy',
      to: '/app/my-books',
    },
    {
      label: 'Books Wanted',
      value: wishlist.length,
      icon: Heart,
      color: 'bg-rose-50 text-rose-600',
      to: '/app/wishlist',
    },
    {
      label: 'Pending Requests',
      value: pendingCount,
      icon: ArrowLeftRight,
      color: 'bg-accent-light text-amber-700',
      to: '/app/requests',
    },
    {
      label: 'Successful Exchanges',
      value: user?.completedExchanges ?? 0,
      icon: CheckCircle2,
      color: 'bg-teal-light text-teal-dark',
      to: '/app/history',
    },
    {
      label: 'Available Credits',
      value: user?.creditBalance ?? 0,
      icon: Coins,
      color: 'bg-emerald-50 text-emerald-700',
      to: '/app/credits',
    },
  ];

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-24 bg-white rounded-2xl border border-slate-200" />
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-28 bg-white rounded-2xl border border-slate-200" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-navy text-white rounded-3xl p-6 sm:p-8 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-accent mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            Student Workspace
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold">
            Welcome back, {user?.fullName}!
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            {user?.department} • {user?.yearOfStudy} • Student ID: {user?.studentId}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/app/add-book"
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-semibold transition-colors"
          >
            + List a Book
          </Link>
          <Link
            to="/app/smart-match"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal hover:bg-teal-dark text-white text-sm font-semibold transition-colors shadow-sm"
          >
            <GitGraph className="w-4 h-4" />
            Run Smart Match
          </Link>
        </div>
      </div>

      {/* 5 Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.to}
              className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-card hover:shadow-card-hover transition-all"
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${card.color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <p className="text-2xl font-extrabold text-ink">{card.value}</p>
              <p className="text-xs font-semibold text-ink-secondary mt-0.5">{card.label}</p>
            </Link>
          );
        })}
      </div>

      {/* Main Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left 2 Columns */}
        <div className="lg:col-span-2 space-y-6">
          {/* Potential Smart Matches */}
          <section className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-extrabold text-navy flex items-center gap-2">
                <GitGraph className="w-5 h-5 text-teal" />
                Your Potential Smart Matches
              </h2>
              <Link
                to="/app/smart-match"
                className="text-xs font-bold text-teal hover:underline inline-flex items-center gap-1"
              >
                Open Engine <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            {matches.length === 0 ? (
              <div className="p-5 rounded-xl bg-surface text-center text-sm text-ink-secondary">
                No active Smart Match cycles involving your books yet. Run the Smart Match Engine or add items to your wishlist!
              </div>
            ) : (
              <div className="space-y-3">
                {matches.map((m) => {
                  const me = m.participants.find((p) => p.studentId === user?.id);
                  return (
                    <div
                      key={m.id}
                      className="p-4 rounded-xl bg-surface border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-navy text-white">
                            {m.exchangeType === 'THREE_WAY' ? '3-Way Cycle' : '2-Way Swap'}
                          </span>
                          <span className="text-xs font-mono text-ink-secondary">{m.exchangeCode}</span>
                          <span className="text-xs font-semibold text-teal">{m.status}</span>
                        </div>
                        {me && (
                          <p className="text-sm text-ink">
                            Give <strong>{me.givesBookTitle}</strong> → Receive{' '}
                            <strong>{me.receivesBookTitle}</strong> from {me.fromStudentName} (
                            <span
                              className={
                                me.creditAdjustment > 0
                                  ? 'text-emerald-700 font-bold'
                                  : me.creditAdjustment < 0
                                  ? 'text-rose-700 font-bold'
                                  : 'font-semibold'
                              }
                            >
                              {me.creditAdjustment > 0
                                ? `+${me.creditAdjustment}`
                                : me.creditAdjustment}{' '}
                              credit
                            </span>
                            )
                          </p>
                        )}
                      </div>
                      <Link
                        to="/app/smart-match"
                        className="px-3.5 py-2 rounded-xl bg-teal text-white text-xs font-semibold hover:bg-teal-dark shrink-0 text-center"
                      >
                        Review Cycle
                      </Link>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Recommended & Recently Added */}
          <div className="grid sm:grid-cols-2 gap-6">
            <section className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-extrabold text-navy">Recommended Books</h2>
                <Link to="/app/explore" className="text-xs font-bold text-teal hover:underline">
                  Explore
                </Link>
              </div>
              {recommendedBooks.length === 0 ? (
                <p className="text-xs text-ink-secondary">
                  Add books to your wishlist to receive tailored recommendations.
                </p>
              ) : (
                <div className="space-y-3">
                  {recommendedBooks.map((b) => (
                    <Link
                      key={b.id}
                      to={`/app/explore?q=${encodeURIComponent(b.title)}`}
                      className="block p-3 rounded-xl bg-surface hover:bg-slate-100 transition-colors border border-slate-200/60"
                    >
                      <p className="text-sm font-bold text-ink line-clamp-1">{b.title}</p>
                      <p className="text-xs text-ink-secondary">
                        {b.ownerName} • Cond {b.conditionScore}/5
                      </p>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            <section className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-extrabold text-navy">Recently Added Books</h2>
                <Link to="/app/explore" className="text-xs font-bold text-teal hover:underline">
                  View All
                </Link>
              </div>
              <div className="space-y-3">
                {recentBooks.map((b) => (
                  <Link
                    key={b.id}
                    to={`/app/explore?q=${encodeURIComponent(b.title)}`}
                    className="block p-3 rounded-xl bg-surface hover:bg-slate-100 transition-colors border border-slate-200/60"
                  >
                    <p className="text-sm font-bold text-ink line-clamp-1">{b.title}</p>
                    <p className="text-xs text-ink-secondary">
                      {b.subject} • {b.ownerName}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          </div>
        </div>

        {/* Right Column: Requests, Wishlist Alerts, Activity Timeline */}
        <div className="space-y-6">
          {/* Pending Exchange Requests */}
          <section className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-extrabold text-navy">Pending Requests</h2>
              <Link to="/app/requests" className="text-xs font-bold text-teal hover:underline">
                Manage
              </Link>
            </div>
            {pendingCount === 0 ? (
              <p className="text-xs text-ink-secondary">No pending direct exchange requests.</p>
            ) : (
              <div className="space-y-2.5">
                {pendingIncoming.slice(0, 3).map((r) => (
                  <div key={r.id} className="p-3 rounded-xl bg-accent-light/50 border border-accent/20 text-xs">
                    <p className="font-bold text-ink">Incoming from {r.requesterName}</p>
                    <p className="text-ink-secondary mt-0.5">
                      Offers {r.offeredBookTitle} for {r.requestedBookTitle}
                    </p>
                  </div>
                ))}
                {pendingOutgoing.slice(0, 3).map((r) => (
                  <div key={r.id} className="p-3 rounded-xl bg-surface border border-slate-200 text-xs">
                    <p className="font-bold text-ink">Sent to {r.ownerName}</p>
                    <p className="text-ink-secondary mt-0.5">
                      Requested {r.requestedBookTitle}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Wishlist Notifications */}
          <section className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-extrabold text-navy flex items-center gap-2">
                <Bell className="w-4 h-4 text-accent" />
                Wishlist Alerts
              </h2>
              <Link to="/app/notifications" className="text-xs font-bold text-teal hover:underline">
                All
              </Link>
            </div>
            {wishlistNotifications.length === 0 ? (
              <p className="text-xs text-ink-secondary">
                You will be alerted here when a book on your wishlist gets listed.
              </p>
            ) : (
              <div className="space-y-2.5">
                {wishlistNotifications.slice(0, 4).map((n) => (
                  <div key={n.id} className="p-3 rounded-xl bg-teal-light/50 border border-teal/20 text-xs">
                    <p className="font-bold text-teal-dark">{n.title}</p>
                    <p className="text-ink mt-0.5">{n.message}</p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Activity Timeline */}
          <section className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-card">
            <h2 className="text-base font-extrabold text-navy mb-4 flex items-center gap-2">
              <Clock className="w-4 h-4 text-navy" />
              Recent Activity Timeline
            </h2>
            {notifications.length === 0 ? (
              <p className="text-xs text-ink-secondary">No recent activity recorded yet.</p>
            ) : (
              <div className="relative pl-4 border-l-2 border-slate-200 space-y-4">
                {notifications.slice(0, 5).map((item) => (
                  <div key={item.id} className="relative">
                    <span className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-teal ring-4 ring-white" />
                    <p className="text-xs font-bold text-ink">{item.title}</p>
                    <p className="text-[11px] text-ink-secondary leading-snug mt-0.5">
                      {item.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
