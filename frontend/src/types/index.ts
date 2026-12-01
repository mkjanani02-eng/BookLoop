export type UserRole = 'STUDENT' | 'ADMIN';

export interface StudentProfile {
  id: number;
  fullName: string;
  email: string;
  studentId: string;
  department: string;
  yearOfStudy: string;
  role: UserRole;
  creditBalance: number;
  creditsEarned: number;
  creditsUsed: number;
  isDemo: boolean;
  totalBooksListed: number;
  completedExchanges: number;
  createdAt: string;
}

export interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string;
  subject: string;
  edition: string;
  description: string;
  coverUrl: string;
  conditionScore: number;
  conditionLabel: string;
  available: boolean;
  ownerId: number;
  ownerName: string;
  ownerDepartment: string;
  ownerStudentId: string;
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface WishlistItem {
  id: number;
  studentId: number;
  studentName: string;
  title: string;
  author: string;
  subject: string;
  isbn: string;
  preferredCondition: number | null;
  matchingBooks: Book[];
  createdAt: string;
}

export type RequestStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED' | 'COMPLETED';

export interface ExchangeRequest {
  id: number;
  requesterId: number;
  requesterName: string;
  requesterDepartment: string;
  ownerId: number;
  ownerName: string;
  ownerDepartment: string;
  offeredBookId: number;
  offeredBookTitle: string;
  offeredBookCondition: number;
  requestedBookId: number;
  requestedBookTitle: string;
  requestedBookCondition: number;
  creditDifference: number;
  message: string;
  status: RequestStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CycleParticipant {
  studentId: number;
  studentName: string;
  studentDepartment: string;
  givesBookId: number;
  givesBookTitle: string;
  givesCondition: number;
  receivesBookId: number;
  receivesBookTitle: string;
  receivesCondition: number;
  fromStudentId: number;
  fromStudentName: string;
  creditAdjustment: number;
  confirmed: boolean;
}

export type ExchangeType = 'TWO_WAY' | 'THREE_WAY' | 'DIRECT';
export type MatchStatus = 'PROPOSED' | 'PARTIALLY_CONFIRMED' | 'COMPLETED' | 'REJECTED';

export interface SmartMatchProposal {
  id: number;
  exchangeCode: string;
  exchangeType: 'TWO_WAY' | 'THREE_WAY';
  status: MatchStatus;
  participants: CycleParticipant[];
  totalCreditBalance: number;
  createdAt: string;
  completedAt: string | null;
}

export interface UnmatchedRequest {
  studentId: number;
  studentName: string;
  wantedTitle: string;
  wantedAuthor: string;
  wantedSubject: string;
  statusMessage: string;
}

export interface SmartMatchRunResult {
  twoWayCount: number;
  threeWayCount: number;
  unmatchedCount: number;
  proposals: SmartMatchProposal[];
  unmatchedRequests: UnmatchedRequest[];
  message: string;
}

export interface CreditTransaction {
  id: number;
  studentId: number;
  studentName: string;
  exchangeId: number | null;
  exchangeCode: string;
  amount: number;
  reason: string;
  bookGivenTitle: string;
  bookReceivedTitle: string;
  createdAt: string;
}

export interface NotificationItem {
  id: number;
  studentId: number;
  type: 'REQUEST' | 'SMART_MATCH' | 'WISHLIST_ALERT' | 'CREDIT' | 'EXCHANGE_COMPLETED' | 'SYSTEM';
  title: string;
  message: string;
  read: boolean;
  relatedLink: string;
  createdAt: string;
}

export interface PublicStats {
  totalBooksListed: number;
  activeStudents: number;
  successfulExchanges: number;
  smartMatchesFound: number;
}

export interface AuthResponse {
  token: string;
  user: StudentProfile;
}

export interface AdminOverview {
  students: StudentProfile[];
  books: Book[];
  requests: ExchangeRequest[];
  exchanges: SmartMatchProposal[];
  stats: PublicStats;
}
