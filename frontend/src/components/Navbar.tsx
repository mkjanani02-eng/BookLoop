import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, Menu, X, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Navbar: React.FC = () => {
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { label: 'Home', to: '/' },
    { label: 'Explore Books', to: user ? '/app/explore' : '/explore-preview' },
    { label: 'How It Works', to: '/#how-it-works' },
    { label: 'Smart Match', to: user ? '/app/smart-match' : '/#smart-match' },
    { label: 'About Us', to: '/about' },
  ];

  const handleAnchorClick = (to: string) => {
    setMobileOpen(false);
    if (to.startsWith('/#') && location.pathname === '/') {
      const el = document.getElementById(to.slice(2));
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-navy flex items-center justify-center shadow-sm group-hover:bg-navy-secondary transition-colors">
            <BookOpen className="w-5 h-5 text-accent" />
          </div>
          <div>
            <span className="text-lg font-extrabold tracking-tight text-navy">BookLoop</span>
            <span className="hidden sm:block text-[10px] font-semibold uppercase tracking-wider text-teal -mt-1">
              Smart Campus Exchange
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-7">
          {navLinks.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              onClick={() => handleAnchorClick(item.to)}
              className="text-sm font-medium text-ink-secondary hover:text-navy transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <Link
              to="/app/dashboard"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-teal text-white text-sm font-semibold hover:bg-teal-dark transition-colors shadow-sm"
            >
              <Sparkles className="w-4 h-4" />
              Go to Dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/auth?mode=login"
                className="px-4 py-2 rounded-xl text-sm font-semibold text-navy hover:bg-slate-100 transition-colors"
              >
                Login
              </Link>
              <Link
                to="/auth?mode=register"
                className="px-4 py-2 rounded-xl bg-navy text-white text-sm font-semibold hover:bg-navy-secondary transition-colors shadow-sm"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 rounded-lg text-navy hover:bg-slate-100"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-4 py-4 space-y-3">
          {navLinks.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              onClick={() => handleAnchorClick(item.to)}
              className="block py-2 text-sm font-medium text-ink hover:text-teal"
            >
              {item.label}
            </Link>
          ))}
          <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
            {user ? (
              <Link
                to="/app/dashboard"
                onClick={() => setMobileOpen(false)}
                className="w-full text-center py-2.5 rounded-xl bg-teal text-white text-sm font-semibold"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/auth?mode=login"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center py-2.5 rounded-xl border border-slate-200 text-navy text-sm font-semibold"
                >
                  Login
                </Link>
                <Link
                  to="/auth?mode=register"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center py-2.5 rounded-xl bg-navy text-white text-sm font-semibold"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
