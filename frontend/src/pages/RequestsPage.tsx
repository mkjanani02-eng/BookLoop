import React, { useEffect, useState } from 'react';
import { ArrowLeftRight, Check, X, Ban, CheckCircle2 } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { ExchangeRequest } from '../types';

export const RequestsPage: React.FC = () => {
  const { refreshUser } = useAuth();
  const { showToast } = useToast();
  const [incoming, setIncoming] = useState<ExchangeRequest[]>([]);
  const [outgoing, setOutgoing] = useState<ExchangeRequest[]>([]);
  const [tab, setTab] = useState<'incoming' | 'outgoing'>('incoming');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.getMyRequests();
      setIncoming(res.incoming);
      setOutgoing(res.outgoing);
    } catch (err: any) {
      showToast(err.message || 'Failed to load requests', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleAction = async (id: number, action: 'accept' | 'reject' | 'cancel' | 'complete') => {
    try {
      await api.updateRequestAction(id, action);
      await load();
      await refreshUser();
      showToast(`Request ${action}ed successfully!`, 'success');
    } catch (err: any) {
      showToast(err.message || `Could not ${action} request`, 'error');
    }
  };

  const statusBadge = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'ACCEPTED':
        return 'bg-teal-light text-teal-dark border-teal/20';
      case 'REJECTED':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'CANCELLED':
        return 'bg-slate-100 text-slate-600 border-slate-200';
      default:
        return 'bg-amber-50 text-amber-700 border-amber-200';
    }
  };

  const list = tab === 'incoming' ? incoming : outgoing;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy">Exchange Requests</h1>
          <p className="text-sm text-ink-secondary">
            Manage direct one-to-one book swap requests you received or sent.
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-white p-1 border border-slate-200 shadow-sm">
          <button
            onClick={() => setTab('incoming')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors ${
              tab === 'incoming' ? 'bg-navy text-white' : 'text-ink-secondary hover:text-navy'
            }`}
          >
            Incoming ({incoming.length})
          </button>
          <button
            onClick={() => setTab('outgoing')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors ${
              tab === 'outgoing' ? 'bg-navy text-white' : 'text-ink-secondary hover:text-navy'
            }`}
          >
            Outgoing ({outgoing.length})
          </button>
        </div>
      </div>

      {loading ? (
        <div className="p-8 bg-white rounded-2xl border border-slate-200">Loading requests...</div>
      ) : list.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
          <ArrowLeftRight className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-navy">No {tab} requests</h3>
          <p className="text-xs text-ink-secondary mt-1">
            Explore campus books to propose a direct exchange, or use Smart Match for cyclic swaps.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {list.map((req) => (
            <div
              key={req.id}
              className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-card flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-mono font-bold text-ink-secondary">
                    REQ-{req.id}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${statusBadge(
                      req.status
                    )}`}
                  >
                    {req.status}
                  </span>
                  <span className="text-xs text-ink-secondary">
                    {new Date(req.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <div className="text-sm text-ink">
                  {tab === 'incoming' ? (
                    <p>
                      <strong>{req.requesterName}</strong> ({req.requesterDepartment}) offers{' '}
                      <strong className="text-navy">{req.offeredBookTitle}</strong> (Cond{' '}
                      {req.offeredBookCondition}/5) for your{' '}
                      <strong className="text-teal">{req.requestedBookTitle}</strong> (Cond{' '}
                      {req.requestedBookCondition}/5)
                    </p>
                  ) : (
                    <p>
                      Requested <strong className="text-teal">{req.requestedBookTitle}</strong>{' '}
                      (Cond {req.requestedBookCondition}/5) from{' '}
                      <strong>{req.ownerName}</strong> in exchange for your{' '}
                      <strong className="text-navy">{req.offeredBookTitle}</strong> (Cond{' '}
                      {req.offeredBookCondition}/5)
                    </p>
                  )}
                </div>

                {req.message && (
                  <p className="text-xs text-ink-secondary italic">&ldquo;{req.message}&rdquo;</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {tab === 'incoming' && req.status === 'PENDING' && (
                  <>
                    <button
                      onClick={() => handleAction(req.id, 'accept')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal text-white text-xs font-bold hover:bg-teal-dark"
                    >
                      <Check className="w-4 h-4" /> Accept
                    </button>
                    <button
                      onClick={() => handleAction(req.id, 'reject')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-rose-200 text-rose-700 text-xs font-bold hover:bg-rose-50"
                    >
                      <X className="w-4 h-4" /> Reject
                    </button>
                  </>
                )}

                {tab === 'outgoing' && req.status === 'PENDING' && (
                  <button
                    onClick={() => handleAction(req.id, 'cancel')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 text-ink text-xs font-bold hover:bg-slate-50"
                  >
                    <Ban className="w-4 h-4" /> Cancel Request
                  </button>
                )}

                {req.status === 'ACCEPTED' && (
                  <button
                    onClick={() => handleAction(req.id, 'complete')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy text-white text-xs font-bold hover:bg-navy-secondary"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Mark Handover Complete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
