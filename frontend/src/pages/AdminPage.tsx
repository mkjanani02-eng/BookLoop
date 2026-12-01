import React, { useEffect, useState } from 'react';
import { ShieldCheck, Trash2, Users, BookOpen, GitGraph } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import type { AdminOverview } from '../types';

export const AdminPage: React.FC = () => {
  const [data, setData] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.getAdminOverview();
      setData(res);
    } catch (err: any) {
      showToast(err.message || 'Admin access required', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleRemoveBook = async (id: number, title: string) => {
    if (!window.confirm(`Remove listing "${title}" as Admin?`)) return;
    try {
      await api.adminDeleteBook(id);
      showToast('Listing removed by admin.', 'success');
      await load();
    } catch (err: any) {
      showToast(err.message || 'Could not remove listing', 'error');
    }
  };

  if (loading) {
    return <div className="p-8 bg-white rounded-2xl border border-slate-200">Loading Admin Console...</div>;
  }

  if (!data) {
    return (
      <div className="p-8 bg-white rounded-2xl border border-rose-200 text-rose-700 font-semibold">
        Unauthorized: Admin role required.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-navy text-white rounded-3xl p-6 flex items-center justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-accent uppercase">
            <ShieldCheck className="w-4 h-4" /> Role-Based Admin Console
          </span>
          <h1 className="text-2xl font-extrabold mt-1">Campus Platform Moderation & Stats</h1>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-card">
          <Users className="w-5 h-5 text-navy mb-2" />
          <p className="text-2xl font-extrabold">{data.students.length}</p>
          <p className="text-xs text-ink-secondary">Registered Accounts</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-card">
          <BookOpen className="w-5 h-5 text-teal mb-2" />
          <p className="text-2xl font-extrabold">{data.books.length}</p>
          <p className="text-xs text-ink-secondary">Total Book Listings</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-card">
          <GitGraph className="w-5 h-5 text-accent mb-2" />
          <p className="text-2xl font-extrabold">{data.stats.smartMatchesFound}</p>
          <p className="text-xs text-ink-secondary">Smart Matches Found</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-card">
          <ShieldCheck className="w-5 h-5 text-emerald-600 mb-2" />
          <p className="text-2xl font-extrabold">{data.stats.successfulExchanges}</p>
          <p className="text-xs text-ink-secondary">Completed Exchanges</p>
        </div>
      </div>

      {/* Students Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 font-extrabold text-navy">
          Registered Students
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface text-xs uppercase text-ink-secondary">
              <tr>
                <th className="py-3 px-5">Name</th>
                <th className="py-3 px-5">Student ID</th>
                <th className="py-3 px-5">Department</th>
                <th className="py-3 px-5">Credits</th>
                <th className="py-3 px-5">Type</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.students.map((s) => (
                <tr key={s.id}>
                  <td className="py-3 px-5 font-bold text-ink">{s.fullName}</td>
                  <td className="py-3 px-5 font-mono text-xs">{s.studentId}</td>
                  <td className="py-3 px-5 text-xs text-ink-secondary">{s.department}</td>
                  <td className="py-3 px-5 font-bold">{s.creditBalance}</td>
                  <td className="py-3 px-5 text-xs">
                    {s.isDemo ? (
                      <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 font-semibold">
                        Demo
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-teal-light text-teal-dark font-semibold">
                        Registered
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Books Moderation Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 font-extrabold text-navy">
          All Book Listings (Moderation)
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface text-xs uppercase text-ink-secondary">
              <tr>
                <th className="py-3 px-5">Title</th>
                <th className="py-3 px-5">Owner</th>
                <th className="py-3 px-5">Condition</th>
                <th className="py-3 px-5">Status</th>
                <th className="py-3 px-5">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.books.map((b) => (
                <tr key={b.id}>
                  <td className="py-3 px-5 font-bold text-ink">{b.title}</td>
                  <td className="py-3 px-5 text-xs text-ink-secondary">{b.ownerName}</td>
                  <td className="py-3 px-5 text-xs">{b.conditionScore}/5</td>
                  <td className="py-3 px-5 text-xs">{b.available ? 'Available' : 'Unavailable'}</td>
                  <td className="py-3 px-5">
                    <button
                      onClick={() => handleRemoveBook(b.id, b.title)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 hover:underline"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
