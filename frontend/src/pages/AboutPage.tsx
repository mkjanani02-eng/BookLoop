import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Code2,
  Database,
  Layers,
  Shield,
  Sparkles,
  GraduationCap,
  Recycle,
  Leaf,
  Rocket,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';

export const AboutPage: React.FC = () => {
  const oopConcepts = [
    {
      title: 'Encapsulation',
      desc: 'Private domain fields across User, Student, Book, Wishlist, Exchange, and BookCredit with validated getters/setters and immutable credit ledger records.',
    },
    {
      title: 'Inheritance',
      desc: 'Student extends the abstract/base User class, inheriting shared authentication, email, passwordHash, and role properties while adding studentId, department, yearOfStudy, and creditBalance.',
    },
    {
      title: 'Abstraction',
      desc: 'Service interfaces (BookCatalogOperations, ExchangeOperations, MatchStrategy) separate business contracts from concrete implementations and REST controllers.',
    },
    {
      title: 'Polymorphism',
      desc: 'Overloaded searchBooks(...) methods (by keyword, by subject & condition, by ISBN) and overridden role-specific getRoleCapabilities() / displaySummary() methods across Student and AdminUser.',
    },
  ];

  const futureEnhancements = [
    'Longer exchange cycles involving four or more students (4-way+ graph cycle discovery)',
    'Weighted, campus-block & distance-aware matching',
    'Blockchain-style tamper-proof exchange ledger',
    'Automated Email and SMS notifications via external gateways',
    'Mobile ISBN barcode scanning using device camera',
    'Semester-wise textbook demand prediction analytics',
    'Peer student reliability ratings and reviews',
    'Cross-college inter-campus book exchanges',
  ];

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        {/* Header */}
        <section className="bg-navy text-white rounded-3xl p-8 sm:p-12 shadow-xl">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/20 text-accent text-xs font-bold mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            U24CS303 – Object Oriented Programming System (Java)
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold mb-3">
            Book Exchange Management System for Students
          </h1>
          <p className="text-slate-300 max-w-3xl leading-relaxed">
            Developed by Team 20 (Harshita C, Loyen Sylvia P, Janani MK) — Department of Information Technology, Meenakshi Sundararajan Engineering College, Chennai.
          </p>
        </section>

        {/* Problem, Solution, Innovation */}
        <section className="grid md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-card">
            <h2 className="text-lg font-extrabold text-navy mb-2">The Problem</h2>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Academic textbooks are expensive and often remain unused after a semester ends. Students lack a centralized campus platform to discover, match, and exchange second-hand books fairly.
            </p>
          </div>
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-card">
            <h2 className="text-lg font-extrabold text-navy mb-2">Our Solution</h2>
            <p className="text-sm text-ink-secondary leading-relaxed">
              A full-stack Java + React platform for registering students, listing books with condition scores, searching by title/author/subject/ISBN, maintaining wishlists, and tracking exchanges.
            </p>
          </div>
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-card">
            <h2 className="text-lg font-extrabold text-teal mb-2">Core Innovation</h2>
            <p className="text-sm text-ink-secondary leading-relaxed">
              The Smart Match Engine discovers 2-way and 3-way cyclic exchanges, while the Book Credit System balances condition gaps fairly and Wishlist Alerts prevent unmatched requests from being lost.
            </p>
          </div>
        </section>

        {/* Methodology */}
        <section className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-card">
          <h2 className="text-xl font-extrabold text-navy mb-4">Project Methodology</h2>
          <div className="flex flex-wrap items-center gap-3 text-sm font-semibold text-ink">
            {[
              'Register & List Books',
              'Store Wishlists & Offered Books',
              'Run Smart Match Engine',
              'Send, Accept or Reject Requests',
              'Update Credits & Exchange History',
            ].map((step, idx, arr) => (
              <React.Fragment key={step}>
                <span className="px-4 py-2.5 rounded-xl bg-surface border border-slate-200">
                  {step}
                </span>
                {idx < arr.length - 1 && <ArrowRight className="w-4 h-4 text-teal shrink-0" />}
              </React.Fragment>
            ))}
          </div>
        </section>

        {/* Java OOP & Data Structures */}
        <section className="space-y-6">
          <h2 className="text-2xl font-extrabold text-navy flex items-center gap-2.5">
            <Code2 className="w-6 h-6 text-teal" />
            Java OOP Principles & Data Structures
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            {oopConcepts.map((c) => (
              <div key={c.title} className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-card">
                <h3 className="text-base font-extrabold text-navy mb-2">{c.title}</h3>
                <p className="text-sm text-ink-secondary leading-relaxed">{c.desc}</p>
              </div>
            ))}
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-card">
              <h3 className="text-base font-extrabold text-navy mb-2 flex items-center gap-2">
                <Layers className="w-4 h-4 text-teal" />
                Core Java Collections Used
              </h3>
              <ul className="space-y-2 text-sm text-ink-secondary">
                <li>
                  <strong className="text-ink">ArrayList:</strong> Manages student collections, book catalogs, wishlist items, and discovered exchange cycles.
                </li>
                <li>
                  <strong className="text-ink">HashMap:</strong> Maps normalized book titles and ISBNs to available owner listings for O(1) lookup during cycle construction.
                </li>
                <li>
                  <strong className="text-ink">HashSet:</strong> Tracks already-matched student IDs and book IDs so no student is placed in overlapping exchange proposals.
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-card">
              <h3 className="text-base font-extrabold text-navy mb-2 flex items-center gap-2">
                <Database className="w-4 h-4 text-teal" />
                Persistence & Security
              </h3>
              <p className="text-sm text-ink-secondary leading-relaxed">
                Extends the original Java file-handling persistence model into a full relational database architecture (MySQL-ready JDBC/SQLite/H2 schema with foreign keys, password hashing via SHA-256 + salt, token-based auth, and role-based access control).
              </p>
            </div>
          </div>
        </section>

        {/* SDG Contribution */}
        <section className="grid md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-card">
            <GraduationCap className="w-7 h-7 text-navy mb-2" />
            <h3 className="font-bold text-ink">SDG 4 – Quality Education</h3>
            <p className="text-xs text-ink-secondary mt-1">Affordable access to semester textbooks.</p>
          </div>
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-card">
            <Recycle className="w-7 h-7 text-teal mb-2" />
            <h3 className="font-bold text-ink">SDG 12 – Responsible Consumption</h3>
            <p className="text-xs text-ink-secondary mt-1">Circular reuse of second-hand academic resources.</p>
          </div>
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-card">
            <Leaf className="w-7 h-7 text-emerald-600 mb-2" />
            <h3 className="font-bold text-ink">SDG 13 – Climate Action</h3>
            <p className="text-xs text-ink-secondary mt-1">Lower paper demand and textbook waste.</p>
          </div>
        </section>

        {/* Future Enhancements */}
        <section className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-card">
          <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
            <h2 className="text-xl font-extrabold text-navy flex items-center gap-2">
              <Rocket className="w-5 h-5 text-accent" />
              Future Enhancements (Planned Scope)
            </h2>
            <span className="px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold">
              Not Yet Implemented — Future Roadmap
            </span>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {futureEnhancements.map((item) => (
              <div
                key={item}
                className="flex items-start gap-2.5 p-3 rounded-xl bg-surface border border-slate-200/70 text-sm text-ink-secondary"
              >
                <Shield className="w-4 h-4 text-teal shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </section>

        <div className="text-center">
          <Link
            to="/auth?mode=login"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-navy text-white font-semibold hover:bg-navy-secondary transition-colors"
          >
            Launch BookLoop Demo
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </main>
    </div>
  );
};
