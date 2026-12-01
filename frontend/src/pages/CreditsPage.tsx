import React, { useEffect, useState } from 'react';
import { Coins, TrendingUp, TrendingDown, Info } from 'lucide-react';
import { api } from '../services/api';
import type { CreditTransaction } from '../types';

export const CreditsPage: React.FC = () => {
  const [balance, setBalance] = useState(0);
  const [earned, setEarned] = useState(0);
  const [used, setUsed] = useState(0);
  const [transactions, setTransactions] = useState<CreditTransaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getMyCredits()
      .then((res) => {
        setBalance(res.balance);
        setEarned(res.earned);
        setUsed(res.used);
        setTransactions(res.transactions);
      })
      .finally(() => setLoading(false));
  }, []);

  const creditPill = (amount: number) => {
    if (amount > 0) {
      return (
        <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
          +{amount}
        </span>
      );
    }
    if (amount < 0) {
      return (
        <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
          {amount}
        </span>
      );
    }
    return (
      <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600 border border-slate-200">
        0
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy">Book Credit System</h1>
        <p className="text-sm text-ink-secondary">
          Fair, zero-sum condition balancing across direct and multi-way cyclic book exchanges.
        </p>
      </div>

      {/* Balance Summary */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-navy text-white rounded-2xl p-6 shadow-card">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Current Credit Balance
            </span>
            <Coins className="w-5 h-5 text-accent" />
          </div>
          <p className="text-3xl font-extrabold">{balance}</p>
          <p className="text-xs text-slate-300 mt-1">Net campus exchange fairness score</p>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-card">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-ink-secondary">
              Credits Earned
            </span>
            <TrendingUp className="w-5 h-5 text-emerald-600" />
          </div>
          <p className="text-3xl font-extrabold text-emerald-700">+{earned}</p>
          <p className="text-xs text-ink-secondary mt-1">From giving higher-condition books</p>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-card">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-ink-secondary">
              Credits Used
            </span>
            <TrendingDown className="w-5 h-5 text-rose-600" />
          </div>
          <p className="text-3xl font-extrabold text-rose-700">{used}</p>
          <p className="text-xs text-ink-secondary mt-1">When receiving higher-condition books</p>
        </div>
      </div>

      {/* Transparent Conversion Policy */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-card">
        <h2 className="text-base font-extrabold text-navy mb-2 flex items-center gap-2">
          <Info className="w-4 h-4 text-teal" />
          Condition-to-Credit Policy (Zero-Sum Formula)
        </h2>
        <p className="text-sm text-ink-secondary leading-relaxed mb-3">
          Every book has a condition score from <strong>1 (Poor)</strong> to{' '}
          <strong>5 (Excellent)</strong>. In any exchange cycle, each student&apos;s credit adjustment equals{' '}
          <code className="px-1.5 py-0.5 rounded bg-surface font-mono text-xs text-navy">
            Condition(Book Given) − Condition(Book Received)
          </code>
          . Because every book given in a closed cycle is received by another participant, the sum of all credit adjustments across a cycle is strictly <strong>0</strong>.
        </p>
        <div className="grid sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-surface border border-slate-200">
            <strong className="text-navy block mb-1">Demo 3-Way Cycle (Harshita → Loyen → Janani)</strong>
            <p className="text-ink-secondary">
              Harshita (Java Cond 4 → DBMS Cond 3): <span className="text-emerald-700 font-bold">+1</span> •
              Loyen (DBMS Cond 3 → DS Cond 5): <span className="text-rose-700 font-bold">-2</span> •
              Janani (DS Cond 5 → Java Cond 4): <span className="text-emerald-700 font-bold">+1</span> →{' '}
              <strong>Total = 0</strong>
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-surface border border-slate-200">
            <strong className="text-navy block mb-1">Demo 2-Way Swap (Arun ↔ Divya)</strong>
            <p className="text-ink-secondary">
              Arun receives Physics Vol 1 (Cond 4 vs 4): <strong>0</strong> •
              Divya receives Engineering Math (Cond 4 vs 4): <strong>0</strong> →{' '}
              <strong>Total = 0</strong>
            </p>
          </div>
        </div>
      </div>

      {/* Credit Transaction Ledger */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="text-base font-extrabold text-navy">Credit Transaction Ledger</h2>
        </div>

        {loading ? (
          <div className="p-8 text-sm text-ink-secondary">Loading credit ledger...</div>
        ) : transactions.length === 0 ? (
          <div className="p-10 text-center text-sm text-ink-secondary">
            No credit transactions recorded yet. Complete a direct exchange or Smart Match cycle to update your ledger.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface text-[11px] font-bold uppercase tracking-wider text-ink-secondary border-b border-slate-200">
                  <th className="py-3 px-5">Exchange ID</th>
                  <th className="py-3 px-5">Book Given</th>
                  <th className="py-3 px-5">Book Received</th>
                  <th className="py-3 px-5">Reason</th>
                  <th className="py-3 px-5">Credit</th>
                  <th className="py-3 px-5">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-surface/60">
                    <td className="py-3.5 px-5 font-mono text-xs font-bold text-navy">
                      {tx.exchangeCode}
                    </td>
                    <td className="py-3.5 px-5 font-medium text-ink">{tx.bookGivenTitle}</td>
                    <td className="py-3.5 px-5 font-medium text-ink">{tx.bookReceivedTitle}</td>
                    <td className="py-3.5 px-5 text-xs text-ink-secondary">{tx.reason}</td>
                    <td className="py-3.5 px-5">{creditPill(tx.amount)}</td>
                    <td className="py-3.5 px-5 text-xs text-ink-secondary">
                      {new Date(tx.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
