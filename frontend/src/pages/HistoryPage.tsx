import React, { useEffect, useState } from 'react';
import { History, Filter } from 'lucide-react';
import { api } from '../services/api';
import { CycleDiagram } from '../components/CycleDiagram';
import type { ExchangeRequest, SmartMatchProposal } from '../types';

export const HistoryPage: React.FC = () => {
  const [cycles, setCycles] = useState<SmartMatchProposal[]>([]);
  const [directRequests, setDirectRequests] = useState<ExchangeRequest[]>([]);
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'TWO_WAY' | 'THREE_WAY' | 'DIRECT'>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [dateFilter, setDateFilter] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getExchangeHistory()
      .then((res) => {
        setCycles(res.cycles);
        setDirectRequests(res.directRequests);
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredCycles = cycles.filter((c) => {
    if (typeFilter !== 'ALL' && c.exchangeType !== typeFilter) return false;
    if (statusFilter !== 'ALL' && c.status !== statusFilter) return false;
    if (dateFilter && !c.createdAt.startsWith(dateFilter)) return false;
    return true;
  });

  const filteredDirect = directRequests.filter((r) => {
    if (typeFilter !== 'ALL' && typeFilter !== 'DIRECT') return false;
    if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
    if (dateFilter && !r.createdAt.startsWith(dateFilter)) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy">Exchange History</h1>
        <p className="text-sm text-ink-secondary">
          Complete audit trail of two-way, three-way cyclic, and direct exchanges.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-card grid sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-[11px] font-bold text-ink-secondary mb-1">
            Exchange Type
          </label>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as any)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
          >
            <option value="ALL">All Exchange Types</option>
            <option value="THREE_WAY">Three-Way Cycles</option>
            <option value="TWO_WAY">Two-Way Swaps</option>
            <option value="DIRECT">Direct Requests</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-ink-secondary mb-1">Status</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
          >
            <option value="ALL">All Statuses</option>
            <option value="COMPLETED">Completed</option>
            <option value="PROPOSED">Proposed / Pending</option>
            <option value="PENDING">Pending Direct</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-ink-secondary mb-1">Date</label>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
          />
        </div>
      </div>

      {loading ? (
        <div className="p-8 bg-white rounded-2xl border border-slate-200">Loading history...</div>
      ) : filteredCycles.length === 0 && filteredDirect.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
          <History className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-navy">No matching exchange history</h3>
          <p className="text-xs text-ink-secondary mt-1">
            Try resetting your filters or run the Smart Match Engine.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredCycles.map((c) => (
            <div
              key={`cycle-${c.id}`}
              className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-card space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-navy">
                  {c.exchangeCode} • {new Date(c.createdAt).toLocaleString()}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-surface border border-slate-200 text-ink">
                  {c.status}
                </span>
              </div>
              <CycleDiagram proposal={c} />
            </div>
          ))}

          {filteredDirect.map((r) => (
            <div
              key={`req-${r.id}`}
              className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-card flex flex-wrap items-center justify-between gap-3"
            >
              <div>
                <p className="text-xs font-mono text-ink-secondary">
                  DIRECT REQ-{r.id} • {new Date(r.createdAt).toLocaleDateString()}
                </p>
                <p className="text-sm font-bold text-ink mt-0.5">
                  {r.requesterName} ({r.offeredBookTitle}) ↔ {r.ownerName} ({r.requestedBookTitle})
                </p>
                <p className="text-xs text-ink-secondary mt-0.5">
                  Credit Difference: {r.creditDifference > 0 ? `+${r.creditDifference}` : r.creditDifference}
                </p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-surface border border-slate-200">
                {r.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
