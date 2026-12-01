import React, { useState } from 'react';
import { User, Save, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';

export const ProfilePage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [department, setDepartment] = useState(user?.department || 'Information Technology');
  const [yearOfStudy, setYearOfStudy] = useState(user?.yearOfStudy || '2nd Year');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.updateProfile({ fullName, department, yearOfStudy });
      await refreshUser();
      showToast('Profile updated successfully!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Could not update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-card">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-2xl bg-navy text-white text-2xl font-extrabold flex items-center justify-center">
            {user?.fullName?.charAt(0).toUpperCase() || <User />}
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-navy">{user?.fullName}</h1>
            <p className="text-sm text-ink-secondary">
              {user?.email} • Student ID: {user?.studentId}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="p-4 rounded-2xl bg-surface border border-slate-200 text-center">
            <p className="text-2xl font-extrabold text-navy">{user?.totalBooksListed ?? 0}</p>
            <p className="text-xs text-ink-secondary">Books Listed</p>
          </div>
          <div className="p-4 rounded-2xl bg-surface border border-slate-200 text-center">
            <p className="text-2xl font-extrabold text-teal">{user?.completedExchanges ?? 0}</p>
            <p className="text-xs text-ink-secondary">Completed Exchanges</p>
          </div>
          <div className="p-4 rounded-2xl bg-surface border border-slate-200 text-center">
            <p className="text-2xl font-extrabold text-amber-600">{user?.creditBalance ?? 0}</p>
            <p className="text-xs text-ink-secondary">Credit Balance</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-ink mb-1.5">Full Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-ink mb-1.5">Department</label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option>Information Technology</option>
                <option>Computer Science & Engineering</option>
                <option>Electronics & Communication</option>
                <option>Electrical & Electronics</option>
                <option>Mechanical Engineering</option>
                <option>Civil Engineering</option>
                <option>Artificial Intelligence & DS</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-ink mb-1.5">Year of Study</label>
              <select
                value={yearOfStudy}
                onChange={(e) => setYearOfStudy(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option>1st Year</option>
                <option>2nd Year</option>
                <option>3rd Year</option>
                <option>4th Year</option>
              </select>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal text-white text-sm font-semibold hover:bg-teal-dark"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Update Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
