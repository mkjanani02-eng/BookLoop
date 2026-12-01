import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Coins,
  Compass,
  Bell,
  Users,
  CheckCircle2,
  RefreshCw,
  Leaf,
  GraduationCap,
  Recycle,
  Sparkles,
  GitGraph,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { api } from '../services/api';
import type { PublicStats } from '../types';

export const LandingPage: React.FC = () => {
  const [stats, setStats] = useState<PublicStats>({
    totalBooksListed: 0,
    activeStudents: 0,
    successfulExchanges: 0,
    smartMatchesFound: 0,
  });

  useEffect(() => {
    api
      .getPublicStats()
      .then(setStats)
      .catch(() => {
        // Keep zero fallback if backend is not yet started
      });
  }, []);

  const features = [
    {
      title: 'Smart Match Engine',
      desc: 'Automatically discovers two-way and three-way cyclic book exchanges across campus.',
      icon: GitGraph,
      color: 'bg-teal-light text-teal-dark',
    },
    {
      title: 'Book Credits',
      desc: 'Ensures fairness with zero-sum condition-based credit adjustments on unequal swaps.',
      icon: Coins,
      color: 'bg-accent-light text-amber-700',
    },
    {
      title: 'Easy Book Discovery',
      desc: 'Search verified academic textbooks by title, author, subject, department, or ISBN.',
      icon: Compass,
      color: 'bg-navy/10 text-navy',
    },
    {
      title: 'Wishlist Alerts',
      desc: 'Receive instant notifications the moment a wanted textbook is listed by a peer.',
      icon: Bell,
      color: 'bg-accent-light text-amber-700',
    },
    {
      title: 'Campus Community',
      desc: 'Connect directly with fellow students at Meenakshi Sundararajan Engineering College.',
      icon: Users,
      color: 'bg-teal-light text-teal-dark',
    },
    {
      title: 'Exchange Tracking',
      desc: 'Track incoming requests, multi-way cycle confirmations, and full exchange history.',
      icon: CheckCircle2,
      color: 'bg-navy/10 text-navy',
    },
  ];

  const steps = [
    { num: '01', text: 'Register and create your student account.' },
    { num: '02', text: 'List books you own and add books you need to your wishlist.' },
    { num: '03', text: 'Run the Smart Match Engine to discover possible exchanges.' },
    { num: '04', text: 'Send, accept or reject exchange requests.' },
    { num: '05', text: 'Complete exchanges and update credits and exchange history.' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-light text-teal-dark text-xs font-bold mb-6 border border-teal/20">
              <Sparkles className="w-3.5 h-3.5" />
              Smart Match Engine • Cyclic Multi-Way Exchange
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-navy tracking-tight leading-[1.12] mb-5">
              Your Next Favourite Book Is Already on Campus.
            </h1>
            <p className="text-lg text-ink-secondary leading-relaxed mb-8 max-w-xl">
              Exchange academic books, discover smart matches and make learning more affordable.
              Give your unused textbooks a new home.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/explore-preview"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-teal text-white font-semibold hover:bg-teal-dark transition-all shadow-sm"
              >
                Explore Books
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/auth?mode=register"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-navy text-white font-semibold hover:bg-navy-secondary transition-all shadow-sm"
              >
                Join the Community
              </Link>
            </div>
          </motion.div>

          {/* Hero Circular Exchange Visualization */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="relative"
          >
            <div className="bg-navy rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
              <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-teal/20 blur-2xl" />
              <div className="absolute -bottom-16 -left-16 w-48 h-48 rounded-full bg-accent/20 blur-2xl" />

              <div className="relative flex items-center justify-between mb-6">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-accent">
                    Live Demonstration Concept
                  </p>
                  <h3 className="text-lg font-bold">3-Way Cyclic Smart Match</h3>
                </div>
                <span className="px-3 py-1 rounded-full bg-teal/20 border border-teal/40 text-teal-light text-xs font-semibold">
                  0 Net Credits
                </span>
              </div>

              <div className="relative space-y-3">
                <div className="flex items-center justify-between bg-white/10 backdrop-blur rounded-2xl p-4 border border-white/10">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-accent text-navy font-extrabold flex items-center justify-center">
                      H
                    </div>
                    <div>
                      <p className="font-bold text-sm">Harshita</p>
                      <p className="text-xs text-slate-300">Offers: Java Complete Ref</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-emerald-300">+1 Credit</span>
                    <p className="text-[11px] text-slate-300">Gets DBMS Concepts</p>
                  </div>
                </div>

                <div className="flex items-center justify-between bg-white/10 backdrop-blur rounded-2xl p-4 border border-white/10">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-teal text-white font-extrabold flex items-center justify-center">
                      L
                    </div>
                    <div>
                      <p className="font-bold text-sm">Loyen</p>
                      <p className="text-xs text-slate-300">Offers: DBMS Concepts</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-rose-300">-2 Credits</span>
                    <p className="text-[11px] text-slate-300">Gets Data Structures</p>
                  </div>
                </div>

                <div className="flex items-center justify-between bg-white/10 backdrop-blur rounded-2xl p-4 border border-white/10">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white text-navy font-extrabold flex items-center justify-center">
                      J
                    </div>
                    <div>
                      <p className="font-bold text-sm">Janani</p>
                      <p className="text-xs text-slate-300">Offers: Data Structures</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-emerald-300">+1 Credit</span>
                    <p className="text-[11px] text-slate-300">Gets Java Complete Ref</p>
                  </div>
                </div>
              </div>

              <div className="relative mt-5 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-slate-300">
                <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                  <RefreshCw className="w-3.5 h-3.5 text-accent" />
                  Harshita → Loyen → Janani → Harshita
                </span>
                <span>All 3 fulfilled</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Live Statistics Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10 w-full">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Books Listed', value: stats.totalBooksListed },
            { label: 'Active Students', value: stats.activeStudents },
            { label: 'Successful Exchanges', value: stats.successfulExchanges },
            { label: 'Smart Matches Found', value: stats.smartMatchesFound },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-card text-center"
            >
              <p className="text-3xl font-extrabold text-navy">{stat.value}</p>
              <p className="text-xs font-semibold text-ink-secondary mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
        <p className="text-center text-[11px] text-ink-secondary mt-2">
          Live metrics calculated from the active database (includes preloaded demo dataset).
        </p>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-teal">
            Platform Capabilities
          </span>
          <h2 className="text-3xl font-extrabold text-navy mt-2">
            Built for Smarter Campus Textbook Sharing
          </h2>
          <p className="text-ink-secondary mt-3">
            More than a simple book listing board — BookLoop solves deadlocked wants with graph-based cycle detection and fair credit balancing.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-card hover:shadow-card-hover transition-all"
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${f.color}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-ink mb-2">{f.title}</h3>
                <p className="text-sm text-ink-secondary leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="bg-white border-y border-slate-200/80 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-teal">
              5-Step Workflow
            </span>
            <h2 className="text-3xl font-extrabold text-navy mt-2">How BookLoop Works</h2>
          </div>

          <div className="grid md:grid-cols-5 gap-4">
            {steps.map((s) => (
              <div
                key={s.num}
                className="bg-surface rounded-2xl p-5 border border-slate-200/80 flex flex-col"
              >
                <span className="text-2xl font-extrabold text-teal mb-3">{s.num}</span>
                <p className="text-sm font-medium text-ink leading-relaxed">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Smart Match Promo */}
      <section id="smart-match" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="bg-navy rounded-3xl p-8 sm:p-12 text-white grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-accent/20 text-accent text-xs font-bold mb-4">
              Core Project Innovation
            </span>
            <h2 className="text-3xl font-extrabold mb-4">
              Why Cyclic Exchanges Matter
            </h2>
            <p className="text-slate-300 leading-relaxed mb-6">
              Traditional swap platforms fail when Student A wants Student B&apos;s book, Student B wants Student C&apos;s book, and Student C wants Student A&apos;s book. Our Java-powered Smart Match Engine uses HashMaps, HashSets, ArrayLists, and graph traversal to uncover complete 2-way and 3-way cycles automatically.
            </p>
            <Link
              to="/auth?mode=login"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-teal text-white font-semibold hover:bg-teal-dark transition-colors"
            >
              Try Demo Smart Match
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="bg-white/10 rounded-2xl p-5 border border-white/10">
              <h4 className="font-bold text-accent mb-2">Two-Way Swap</h4>
              <p className="text-xs text-slate-200 leading-relaxed">
                Arun offers Engineering Mathematics & wants Physics Vol 1. Divya offers Physics Vol 1 & wants Engineering Mathematics. Both swap directly with 0 credit gap.
              </p>
            </div>
            <div className="bg-white/10 rounded-2xl p-5 border border-white/10">
              <h4 className="font-bold text-teal-light mb-2">Three-Way Cycle</h4>
              <p className="text-xs text-slate-200 leading-relaxed">
                Harshita → Loyen → Janani → Harshita. Condition score differences are settled transparently using Book Credits (+1, -2, +1 = 0).
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SDG Impact Section */}
      <section className="bg-white border-t border-slate-200/80 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-teal">
              Sustainable Development Goals
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy mt-2">
              Aligned with UN Sustainable Impact
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="rounded-2xl p-6 bg-surface border border-slate-200">
              <GraduationCap className="w-8 h-8 text-navy mb-3" />
              <h3 className="font-bold text-ink mb-1">SDG 4 – Quality Education</h3>
              <p className="text-sm text-ink-secondary">
                Makes costly engineering and reference textbooks accessible to every student on campus.
              </p>
            </div>
            <div className="rounded-2xl p-6 bg-surface border border-slate-200">
              <Recycle className="w-8 h-8 text-teal mb-3" />
              <h3 className="font-bold text-ink mb-1">SDG 12 – Responsible Consumption</h3>
              <p className="text-sm text-ink-secondary">
                Extends the lifecycle of academic textbooks across semesters instead of leaving them idle.
              </p>
            </div>
            <div className="rounded-2xl p-6 bg-surface border border-slate-200">
              <Leaf className="w-8 h-8 text-emerald-600 mb-3" />
              <h3 className="font-bold text-ink mb-1">SDG 13 – Climate Action</h3>
              <p className="text-sm text-ink-secondary">
                Reduces paper waste and carbon footprint associated with printing duplicate textbook copies.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-navy text-slate-300 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2.5 text-white mb-3">
              <BookOpen className="w-5 h-5 text-accent" />
              <span className="font-extrabold text-lg">BookLoop</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              Give Books a Second Life. Book Exchange Management System for Students — Smart Match Engine: Cyclic Multi-Way Exchange and Book Credits.
            </p>
          </div>
          <div>
            <h4 className="text-white font-bold text-sm mb-3">Academic Project Info</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Team 20 • Harshita C, Loyen Sylvia P, Janani MK
              <br />
              Subject: U24CS303 – Object Oriented Programming System (Java)
              <br />
              Department of Information Technology
              <br />
              Meenakshi Sundararajan Engineering College, Chennai
            </p>
          </div>
          <div>
            <h4 className="text-white font-bold text-sm mb-3">Quick Links</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/explore-preview" className="hover:text-white transition-colors">
                  Explore Books
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  About Project & OOP Architecture
                </Link>
              </li>
              <li>
                <Link to="/auth?mode=login" className="hover:text-white transition-colors">
                  Student Login & Demo Mode
                </Link>
              </li>
              <li className="text-slate-400 pt-1">Contact: team20.bookloop@msec.edu.in</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-xs text-slate-400">
          © 2026 BookLoop (Team 20) — Meenakshi Sundararajan Engineering College, Chennai.
        </div>
      </footer>
    </div>
  );
};
