const SUBJECT_THEMES: Record<string, { bg: string; accent: string; badge: string }> = {
  'Database Systems': { bg: '#1B294B', accent: '#128B8C', badge: 'DBMS' },
  'Data Structures & Algorithms': { bg: '#263B62', accent: '#F2A65A', badge: 'DSA' },
  'Java Programming': { bg: '#1E3A5F', accent: '#E67E22', badge: 'JAVA' },
  'Mathematics': { bg: '#2C3E50', accent: '#128B8C', badge: 'MATH' },
  'Physics': { bg: '#1F364D', accent: '#38B2AC', badge: 'PHYS' },
  'Artificial Intelligence': { bg: '#1B294B', accent: '#F2A65A', badge: 'AI' },
  'Operating Systems': { bg: '#243B55', accent: '#4FD1C5', badge: 'OS' },
  'Computer Networks': { bg: '#233554', accent: '#F2A65A', badge: 'CN' },
};

export function generateBookCoverSvg(title: string, author: string, subject: string): string {
  const theme = SUBJECT_THEMES[subject] || { bg: '#1B294B', accent: '#128B8C', badge: 'ACAD' };
  const safeTitle = escapeXml(title.length > 34 ? title.slice(0, 31) + '...' : title);
  const safeAuthor = escapeXml(author.length > 28 ? author.slice(0, 25) + '...' : author);
  const safeBadge = escapeXml(theme.badge);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="420" viewBox="0 0 320 420">
    <rect width="320" height="420" rx="12" fill="${theme.bg}"/>
    <rect x="0" y="0" width="18" height="420" fill="#111B33"/>
    <circle cx="280" cy="60" r="90" fill="${theme.accent}" fill-opacity="0.14"/>
    <circle cx="70" cy="360" r="110" fill="${theme.accent}" fill-opacity="0.08"/>
    <rect x="38" y="36" width="74" height="26" rx="6" fill="${theme.accent}"/>
    <text x="75" y="54" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#FFFFFF">${safeBadge}</text>
    <line x1="38" y1="88" x2="282" y2="88" stroke="#FFFFFF" stroke-opacity="0.16" stroke-width="1"/>
    <text x="38" y="155" font-family="Inter, Arial, sans-serif" font-size="22" font-weight="700" fill="#FFFFFF">
      <tspan x="38" dy="0">${safeTitle.slice(0, 18)}</tspan>
      <tspan x="38" dy="30">${safeTitle.slice(18)}</tspan>
    </text>
    <text x="38" y="255" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="500" fill="#CBD5E1">${safeAuthor}</text>
    <rect x="38" y="348" width="244" height="40" rx="8" fill="#FFFFFF" fill-opacity="0.08"/>
    <text x="52" y="373" font-family="Inter, Arial, sans-serif" font-size="11" font-weight="600" fill="#F2A65A">BOOKLOOP CAMPUS EDITION</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function getConditionLabel(score: number): string {
  const labels: Record<number, string> = {
    1: 'Poor',
    2: 'Fair',
    3: 'Good',
    4: 'Very Good',
    5: 'Excellent',
  };
  return labels[score] || 'Good';
}

export function getConditionBadgeColor(score: number): string {
  if (score >= 5) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (score === 4) return 'bg-teal-light text-teal-dark border-teal/20';
  if (score === 3) return 'bg-sky-50 text-sky-700 border-sky-200';
  if (score === 2) return 'bg-amber-50 text-amber-700 border-amber-200';
  return 'bg-rose-50 text-rose-700 border-rose-200';
}
