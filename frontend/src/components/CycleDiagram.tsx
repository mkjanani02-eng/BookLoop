import React from 'react';
import { ArrowRight, CheckCircle2, Clock, RefreshCw } from 'lucide-react';
import type { SmartMatchProposal } from '../types';

interface CycleDiagramProps {
  proposal: SmartMatchProposal;
}

export const CycleDiagram: React.FC<CycleDiagramProps> = ({ proposal }) => {
  const { participants, exchangeType } = proposal;

  return (
    <div className="bg-surface rounded-2xl p-4 sm:p-5 border border-slate-200/80">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-navy text-white">
            <RefreshCw className="w-3.5 h-3.5 text-accent" />
            {exchangeType === 'THREE_WAY' ? '3-Way Cyclic Swap' : '2-Way Direct Swap'}
          </span>
          <span className="text-xs font-mono font-semibold text-ink-secondary">
            {proposal.exchangeCode}
          </span>
        </div>
        <span className="text-xs font-semibold text-teal">
          Net Cycle Credit Balance: {proposal.totalCreditBalance === 0 ? '0 (Balanced)' : proposal.totalCreditBalance}
        </span>
      </div>

      {/* Visual Flow Nodes */}
      <div
        className={`grid gap-3 ${
          participants.length === 3 ? 'grid-cols-1 md:grid-cols-3' : 'grid-cols-1 md:grid-cols-2'
        }`}
      >
        {participants.map((p, idx) => {
          const creditColor =
            p.creditAdjustment > 0
              ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
              : p.creditAdjustment < 0
              ? 'text-rose-700 bg-rose-50 border-rose-200'
              : 'text-slate-700 bg-slate-100 border-slate-200';

          const creditLabel =
            p.creditAdjustment > 0
              ? `+${p.creditAdjustment} credit`
              : p.creditAdjustment < 0
              ? `${p.creditAdjustment} credits`
              : '0 credits';

          return (
            <div
              key={`${proposal.id}-${p.studentId}-${idx}`}
              className="relative bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex flex-col justify-between"
            >
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-navy text-white text-xs font-bold flex items-center justify-center">
                      {p.studentName.charAt(0)}
                    </span>
                    <span className="font-bold text-sm text-ink">{p.studentName}</span>
                  </div>
                  <p className="text-[11px] text-ink-secondary ml-8">{p.studentDepartment}</p>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${creditColor}`}>
                  {creditLabel}
                </span>
              </div>

              <div className="space-y-2 text-xs">
                <div className="p-2.5 rounded-lg bg-teal-light/60 border border-teal/15">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-teal-dark">
                    Receives from {p.fromStudentName}
                  </span>
                  <span className="font-semibold text-ink">{p.receivesBookTitle}</span>
                  <span className="ml-1.5 text-[11px] text-ink-secondary">
                    (Cond: {p.receivesCondition}/5)
                  </span>
                </div>

                <div className="flex items-center justify-center text-ink-secondary">
                  <ArrowRight className="w-4 h-4 text-accent" />
                </div>

                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/80">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-ink-secondary">
                    Gives Away
                  </span>
                  <span className="font-semibold text-ink">{p.givesBookTitle}</span>
                  <span className="ml-1.5 text-[11px] text-ink-secondary">
                    (Cond: {p.givesCondition}/5)
                  </span>
                </div>
              </div>

              <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
                <span className="text-ink-secondary">Confirmation</span>
                {p.confirmed ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Confirmed
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                    <Clock className="w-3.5 h-3.5" /> Pending
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Cycle Chain Summary */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs font-semibold text-navy bg-white rounded-xl py-2.5 px-4 border border-slate-200/70">
        {participants.map((p, i) => (
          <React.Fragment key={p.studentId}>
            <span className="px-2.5 py-1 rounded-lg bg-navy/5">{p.studentName}</span>
            <ArrowRight className="w-3.5 h-3.5 text-teal" />
            {i === participants.length - 1 && (
              <span className="px-2.5 py-1 rounded-lg bg-navy/5">{participants[0].studentName}</span>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};
