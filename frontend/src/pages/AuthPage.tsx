import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { BookOpen, Eye, EyeOff, Loader2, Sparkles, UserCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const DEMO_ACCOUNTS = [
  { name: 'Harshita', email: 'harshita@msec.edu.in', tag: 'Offers Java • Wants DBMS' },
  { name: 'Loyen', email: 'loyen@msec.edu.in', tag: 'Offers DBMS • Wants DS' },
  { name: 'Janani', email: 'janani@msec.edu.in', tag: 'Offers DS • Wants Java' },
  { name: 'Arun', email: 'arun@msec.edu.in', tag: 'Offers Engg Math • Wants Physics' },
  { name: 'Divya', email: 'divya@msec.edu.in', tag: 'Offers Physics • Wants Math' },
  { name: 'Karthik', email: 'karthik@msec.edu.in', tag: 'Wants AI Basics (Unmatched)' },
  { name: 'Admin Demo', email: 'admin@msec.edu.in', tag: 'Faculty / Admin Role' },
];

export const AuthPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Login fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Register fields
  const [fullName, setFullName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [department, setDepartment] = useState('Information Technology');
  const [yearOfStudy, setYearOfStudy] = useState('2nd Year');
  const [confirmPassword, setConfirmPassword] = useState('');

  const { login, register, demoLogin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (mode === 'register') {
      if (!fullName.trim() || !email.trim() || !studentId.trim()) {
        setError('Please fill in all required student fields.');
        return;
      }
      if (!email.includes('@')) {
        setError('Please enter a valid college email address.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
        showToast('Welcome back to BookLoop!', 'success');
      } else {
        await register({
          fullName,
          email,
          studentId,
          department,
          yearOfStudy,
          password,
        });
        showToast('Account created successfully! Welcome to BookLoop.', 'success');
      }
      navigate('/app/dashboard');
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (demoEmail: string) => {
    setError('');
    setSubmitting(true);
    try {
      await demoLogin(demoEmail);
      showToast(`Logged into Demo Account (${demoEmail})`, 'success');
      navigate('/app/dashboard');
    } catch (err: any) {
      setError(err.message || 'Could not sign in to demo account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl w-full mx-auto grid lg:grid-cols-12 gap-8 items-start">
        {/* Left Auth Card */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-card">
          <div className="flex items-center justify-between mb-6">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-navy flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-accent" />
              </div>
              <span className="text-lg font-extrabold text-navy">BookLoop</span>
            </Link>

            <div className="inline-flex rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  mode === 'login' ? 'bg-white text-navy shadow-sm' : 'text-ink-secondary'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  mode === 'register' ? 'bg-white text-navy shadow-sm' : 'text-ink-secondary'
                }`}
              >
                Register
              </button>
            </div>
          </div>

          <h1 className="text-2xl font-extrabold text-navy mb-1">
            {mode === 'login' ? 'Student Sign In' : 'Create Student Account'}
          </h1>
          <p className="text-sm text-ink-secondary mb-6">
            {mode === 'login'
              ? 'Access your dashboard, wishlist, and Smart Match cycles.'
              : 'Join the Meenakshi Sundararajan Engineering College book exchange community.'}
          </p>

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-ink mb-1.5">Full Name</label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Ananya R"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-ink mb-1.5">Student ID</label>
                    <input
                      type="text"
                      required
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                      placeholder="e.g. MSEC24IT042"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-ink mb-1.5">Department</label>
                    <select
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal"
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
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal"
                    >
                      <option>1st Year</option>
                      <option>2nd Year</option>
                      <option>3rd Year</option>
                      <option>4th Year</option>
                    </select>
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-bold text-ink mb-1.5">College Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@msec.edu.in"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-ink mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-secondary hover:text-ink"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-xs font-bold text-ink mb-1.5">Confirm Password</label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-navy text-white font-semibold text-sm hover:bg-navy-secondary transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {mode === 'login' ? 'Sign In to BookLoop' : 'Create Student Account'}
            </button>
          </form>
        </div>

        {/* Right Demo Mode Quick Login Card */}
        <div className="lg:col-span-5 bg-navy text-white rounded-3xl p-6 sm:p-7 shadow-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/20 text-accent text-xs font-bold mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            Project Presentation Demo Mode
          </div>
          <h2 className="text-xl font-extrabold mb-2">One-Click Demo Accounts</h2>
          <p className="text-xs text-slate-300 leading-relaxed mb-5">
            Switch instantly between the 6 seeded demonstration students (Harshita, Loyen, Janani, Arun, Divya, Karthik) or Admin to inspect 2-way & 3-way cyclic exchanges.
          </p>

          <div className="space-y-2.5">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                disabled={submitting}
                onClick={() => handleDemoLogin(acc.email)}
                className="w-full text-left p-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 transition-all flex items-center justify-between gap-2 group"
              >
                <div>
                  <p className="text-sm font-bold text-white group-hover:text-accent transition-colors">
                    {acc.name}
                  </p>
                  <p className="text-[11px] text-slate-300">{acc.tag}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-light shrink-0">
                  <UserCheck className="w-3.5 h-3.5" />
                  Enter
                </span>
              </button>
            ))}
          </div>

          <p className="text-[11px] text-slate-400 mt-4">
            Demo password if signing in manually: <code className="text-accent">demo123</code>
          </p>
        </div>
      </div>
    </div>
  );
};
