import React, { useEffect, useState } from 'react';
import {
  GitGraph,
  Play,
  Loader2,
  CheckCircle2,
  XCircle,
  AlertCircle,
  RotateCcw,
  Sparkles,
  Clock,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { CycleDiagram } from '../components/CycleDiagram';
import type { SmartMatchRunResult } from '../types';

export const SmartMatchPage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();

  const [result, setResult] = useState<SmartMatchRunResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [actionId, setActionId] = useState<number | null>(null);

  const loadMatches = async () => {
    setLoading(true);
    try {
      const data = await api.getSmartMatches();
      setResult(data);
    } catch (err: any) {
      showToast(err.message || 'Failed to load Smart Match results', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMatches();
  }, []);

  const handleRunEngine = async () => {
    setRunning(true);
    try {
      const data = await api.runSmartMatch(false);
      setResult(data);
      if (data.twoWayCount + data.threeWayCount > 0) {
        showToast(
          `Smart Match found ${data.threeWayCount} three-way and ${data.twoWayCount} two-way exchanges!`,
          'success'
        );
      } else {
        showToast('Engine completed: no new cyclic matches found right now.', 'info');
      }
    } catch (err: any) {
      showToast(err.message || 'Smart Match Engine failed', 'error');
    } finally {
      setRunning(false);
    }
  };

  const handleConfirm = async (id: number) => {
    setActionId(id);
    try {
      const updated = await api.confirmSmartMatch(id);
      await loadMatches();
      await refreshUser();
      if (updated.status === 'COMPLETED') {
        showToast('All cycle participants confirmed! Exchange completed & credits settled.', 'success');
      } else {
        showToast(
          'Your confirmation was recorded! Waiting for the remaining cycle participants.',
          'success'
        );
      }
    } catch (err: any) {
      showToast(err.message || 'Could not confirm match', 'error');
    } finally {
      setActionId(null);
    }
  };

  const handleReject = async (id: number) => {
    setActionId(id);
    try {
      await api.rejectSmartMatch(id);
      await loadMatches();
      showToast('Match proposal rejected.', 'info');
    } catch (err: any) {
      showToast(err.message || 'Could not reject match', 'error');
    } finally {
      setActionId(null);
    }
  };

  const handleResetDemo = async () => {
    setRunning(true);
    try {
      await api.resetDemoDataset();
      const data = await api.runSmartMatch(false);
      setResult(data);
      await refreshUser();
      showToast('Demo scenario reset and Smart Match re-executed!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Could not reset demo data', 'error');
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-navy text-white rounded-3xl p-6 sm:p-8 shadow-card flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent/20 text-accent text-xs font-bold mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            Core Innovation • Java Graph Cycle Engine
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold flex items-center gap-3">
            <GitGraph className="w-7 h-7 text-teal-light" />
            Smart Match Engine
          </h1>
          <p className="text-sm text-slate-300 mt-1.5 max-w-2xl">
            Uses HashMap book indexing, ArrayList cycle paths, and HashSet duplicate-participant prevention to discover 2-way and 3-way cyclic swaps across campus.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 shrink-0">
          <button
            onClick={handleResetDemo}
            disabled={running}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-semibold transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Demo Scenario
          </button>
          <button
            onClick={handleRunEngine}
            disabled={running}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-teal hover:bg-teal-dark text-white text-sm font-bold transition-all shadow-md disabled:opacity-60"
          >
            {running ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
            {running ? 'Running Graph Traversal...' : 'Run Smart Match'}
          </button>
        </div>
      </div>

      {/* Metrics Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-card">
          <p className="text-xs font-bold uppercase tracking-wider text-ink-secondary">
            Three-Way Cyclic Matches
          </p>
          <p className="text-3xl font-extrabold text-navy mt-1">{result?.threeWayCount ?? 0}</p>
          <p className="text-xs text-teal mt-1 font-medium">A → B → C → A cycles</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-card">
          <p className="text-xs font-bold uppercase tracking-wider text-ink-secondary">
            Two-Way Direct Swaps
          </p>
          <p className="text-3xl font-extrabold text-navy mt-1">{result?.twoWayCount ?? 0}</p>
          <p className="text-xs text-teal mt-1 font-medium">A ↔ B mutual swaps</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-card">
          <p className="text-xs font-bold uppercase tracking-wider text-ink-secondary">
            Unmatched Wishlist Requests
          </p>
          <p className="text-3xl font-extrabold text-amber-600 mt-1">
            {result?.unmatchedCount ?? 0}
          </p>
          <p className="text-xs text-ink-secondary mt-1 font-medium">
            Active on wishlist alert queue
          </p>
        </div>
      </div>

      {/* Proposals List */}
      {loading || running ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
          <Loader2 className="w-8 h-8 text-teal animate-spin mx-auto mb-3" />
          <p className="text-sm font-bold text-navy">
            {running ? 'Discovering two-way and three-way exchange cycles...' : 'Loading matches...'}
          </p>
        </div>
      ) : !result || result.proposals.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
          <GitGraph className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-navy">No Cyclic Matches Discovered Yet</h3>
          <p className="text-sm text-ink-secondary mt-1 max-w-md mx-auto">
            Click <strong>Run Smart Match</strong> above to analyze available books and student wishlists, or reset the demo dataset to inspect Team 20&apos;s sample scenario.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {result.proposals.map((proposal) => {
            const myParticipation = proposal.participants.find((p) => p.studentId === user?.id);
            const isAdmin = user?.role === 'ADMIN';
            const canAct =
              Boolean(myParticipation) &&
              proposal.status !== 'COMPLETED' &&
              proposal.status !== 'REJECTED';

            return (
              <div
                key={proposal.id}
                className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-card space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h2 className="text-lg font-extrabold text-navy">
                        {proposal.exchangeType === 'THREE_WAY'
                          ? 'Three-Way Cyclic Exchange'
                          : 'Two-Way Mutual Swap'}
                      </h2>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          proposal.status === 'COMPLETED'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : proposal.status === 'REJECTED'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : proposal.status === 'PARTIALLY_CONFIRMED'
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-teal-light text-teal-dark border border-teal/20'
                        }`}
                      >
                        {proposal.status.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-ink-secondary mt-1">
                      All participants must confirm before the entire cycle is marked Completed.
                    </p>
                  </div>

                  {canAct && (
                    <div className="flex items-center gap-2.5">
                      <button
                        onClick={() => handleConfirm(proposal.id)}
                        disabled={actionId === proposal.id || myParticipation?.confirmed}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal text-white text-xs font-bold hover:bg-teal-dark disabled:opacity-50"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        {myParticipation?.confirmed ? 'You Confirmed' : 'Accept Match'}
                      </button>
                      <button
                        onClick={() => handleReject(proposal.id)}
                        disabled={actionId === proposal.id}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-rose-200 text-rose-700 text-xs font-bold hover:bg-rose-50 disabled:opacity-50"
                      >
                        <XCircle className="w-4 h-4" />
                        Reject Match
                      </button>
                    </div>
                  )}

                  {!myParticipation && !isAdmin && (
                    <span className="text-xs font-medium text-ink-secondary bg-surface px-3 py-1.5 rounded-xl border border-slate-200">
                      Sign in as a participant (e.g., Harshita or Arun) in Demo Mode to accept
                    </span>
                  )}
                </div>

                <CycleDiagram proposal={proposal} />
              </div>
            );
          })}
        </div>
      )}

      {/* Unmatched Requests */}
      {result && result.unmatchedRequests.length > 0 && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-card">
          <h3 className="text-base font-extrabold text-navy mb-3 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-accent" />
            Unmatched Wishlist Requests (Waiting for Book Listing)
          </h3>
          <div className="space-y-2.5">
            {result.unmatchedRequests.map((u, idx) => (
              <div
                key={`${u.studentId}-${idx}`}
                className="p-4 rounded-xl bg-amber-50/70 border border-amber-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <p className="text-sm font-bold text-ink">
                    {u.studentName} is waiting for &ldquo;{u.wantedTitle}&rdquo;
                  </p>
                  <p className="text-xs text-amber-800">{u.statusMessage}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-amber-800 border border-amber-200 text-xs font-semibold shrink-0">
                  <Clock className="w-3.5 h-3.5" /> Wishlist Alert Active
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
