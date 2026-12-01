package com.bookloop.matching;

import com.bookloop.model.*;
import com.bookloop.service.MatchStrategy;

import java.util.*;

/**
 * SmartMatchEngine: Core Java Graph-Based Cyclic Exchange Discovery Service.
 * Uses:
 * - HashMap: maps normalized offered book titles / ISBNs to available owner listings.
 * - ArrayList: stores active students, wishlist edges, and discovered exchange cycles.
 * - HashSet: tracks already-matched students and books to prevent overlapping/duplicate proposals.
 */
public class SmartMatchEngine implements MatchStrategy {

    public record UnmatchedEntry(
            long studentId,
            String studentName,
            String wantedTitle,
            String wantedAuthor,
            String wantedSubject,
            String statusMessage
    ) {}

    public record MatchReport(
            List<Exchange> discoveredExchanges,
            List<UnmatchedEntry> unmatchedRequests
    ) {}

    @Override
    public MatchReport discoverExchanges(
            List<Student> students,
            List<Book> availableBooks,
            List<Wishlist> wishlists) {

        Map<Long, Student> studentMap = new HashMap<>();
        for (Student s : students) {
            if ("STUDENT".equalsIgnoreCase(s.getRole())) {
                studentMap.put(s.getId(), s);
            }
        }

        // HashMap mapping normalized book keys (exact title or ISBN) -> available offered Books
        HashMap<String, ArrayList<Book>> offeredByTitle = new HashMap<>();
        HashMap<String, ArrayList<Book>> offeredByIsbn = new HashMap<>();
        HashMap<Long, ArrayList<Book>> studentOfferedBooks = new HashMap<>();

        for (Book b : availableBooks) {
            if (!b.isAvailable() || !studentMap.containsKey(b.getOwnerId())) continue;
            offeredByTitle
                    .computeIfAbsent(normalize(b.getTitle()), k -> new ArrayList<>())
                    .add(b);
            if (b.getIsbn() != null && !b.getIsbn().isBlank()) {
                offeredByIsbn
                        .computeIfAbsent(normalizeIsbn(b.getIsbn()), k -> new ArrayList<>())
                        .add(b);
            }
            studentOfferedBooks
                    .computeIfAbsent(b.getOwnerId(), k -> new ArrayList<>())
                    .add(b);
        }

        // Build directed "wants" edges: student A -> List of matching Books owned by other students
        HashMap<Long, ArrayList<Book>> wantedMatchesByStudent = new HashMap<>();
        for (Wishlist w : wishlists) {
            if (!studentMap.containsKey(w.getStudentId())) continue;
            // Student must also have at least one available book to participate in a swap
            if (!studentOfferedBooks.containsKey(w.getStudentId())) continue;

            List<Book> candidates = findExactCandidates(w, offeredByTitle, offeredByIsbn);
            for (Book candidate : candidates) {
                // Prevent self-exchange
                if (candidate.getOwnerId() == w.getStudentId()) continue;
                if (w.getPreferredCondition() != null && candidate.getConditionScore() < w.getPreferredCondition()) {
                    continue;
                }
                wantedMatchesByStudent
                        .computeIfAbsent(w.getStudentId(), k -> new ArrayList<>())
                        .add(candidate);
            }
        }

        ArrayList<Exchange> discoveredCycles = new ArrayList<>();
        HashSet<Long> matchedStudentIds = new HashSet<>();
        HashSet<Long> matchedBookIds = new HashSet<>();
        int cycleCounter = 1;

        ArrayList<Long> orderedStudents = new ArrayList<>(studentMap.keySet());
        Collections.sort(orderedStudents);

        // Pass 1: Discover Three-Way Cyclic Exchanges (A -> B -> C -> A)
        // Edge meaning: A wants B's book, B wants C's book, C wants A's book.
        for (Long aId : orderedStudents) {
            if (matchedStudentIds.contains(aId)) continue;
            ArrayList<Book> aWants = wantedMatchesByStudent.getOrDefault(aId, new ArrayList<>());

            boolean foundThreeWay = false;
            for (Book bookFromB : aWants) {
                long bId = bookFromB.getOwnerId();
                if (bId == aId || matchedStudentIds.contains(bId) || matchedBookIds.contains(bookFromB.getId())) {
                    continue;
                }

                ArrayList<Book> bWants = wantedMatchesByStudent.getOrDefault(bId, new ArrayList<>());
                for (Book bookFromC : bWants) {
                    long cId = bookFromC.getOwnerId();
                    if (cId == aId || cId == bId || matchedStudentIds.contains(cId) || matchedBookIds.contains(bookFromC.getId())) {
                        continue;
                    }

                    ArrayList<Book> cWants = wantedMatchesByStudent.getOrDefault(cId, new ArrayList<>());
                    for (Book bookFromA : cWants) {
                        if (bookFromA.getOwnerId() != aId || matchedBookIds.contains(bookFromA.getId())) {
                            continue;
                        }

                        // Found valid 3-way cycle!
                        Exchange ex = buildThreeWayExchange(
                                "SM-3W-" + String.format("%03d", cycleCounter++),
                                studentMap.get(aId), bookFromA,
                                studentMap.get(bId), bookFromB,
                                studentMap.get(cId), bookFromC
                        );
                        discoveredCycles.add(ex);
                        matchedStudentIds.add(aId);
                        matchedStudentIds.add(bId);
                        matchedStudentIds.add(cId);
                        matchedBookIds.add(bookFromA.getId());
                        matchedBookIds.add(bookFromB.getId());
                        matchedBookIds.add(bookFromC.getId());
                        foundThreeWay = true;
                        break;
                    }
                    if (foundThreeWay) break;
                }
                if (foundThreeWay) break;
            }
        }

        // Pass 2: Discover Two-Way Swaps (A <-> B)
        for (Long aId : orderedStudents) {
            if (matchedStudentIds.contains(aId)) continue;
            ArrayList<Book> aWants = wantedMatchesByStudent.getOrDefault(aId, new ArrayList<>());

            for (Book bookFromB : aWants) {
                long bId = bookFromB.getOwnerId();
                if (bId == aId || matchedStudentIds.contains(bId) || matchedBookIds.contains(bookFromB.getId())) {
                    continue;
                }

                ArrayList<Book> bWants = wantedMatchesByStudent.getOrDefault(bId, new ArrayList<>());
                Optional<Book> matchBack = bWants.stream()
                        .filter(bk -> bk.getOwnerId() == aId && !matchedBookIds.contains(bk.getId()))
                        .findFirst();

                if (matchBack.isPresent()) {
                    Book bookFromA = matchBack.get();
                    Exchange ex = buildTwoWayExchange(
                            "SM-2W-" + String.format("%03d", cycleCounter++),
                            studentMap.get(aId), bookFromA,
                            studentMap.get(bId), bookFromB
                    );
                    discoveredCycles.add(ex);
                    matchedStudentIds.add(aId);
                    matchedStudentIds.add(bId);
                    matchedBookIds.add(bookFromA.getId());
                    matchedBookIds.add(bookFromB.getId());
                    break;
                }
            }
        }

        // Collect unmatched wishlist entries
        ArrayList<UnmatchedEntry> unmatched = new ArrayList<>();
        for (Wishlist w : wishlists) {
            if (!studentMap.containsKey(w.getStudentId())) continue;
            if (matchedStudentIds.contains(w.getStudentId())) continue;

            Student s = studentMap.get(w.getStudentId());
            boolean hasOffering = studentOfferedBooks.containsKey(w.getStudentId());
            String reason = hasOffering
                    ? "No cyclic match currently available for \"" + w.getTitle() + "\". Wishlist alert remains active."
                    : "Waiting for \"" + w.getTitle() + "\" to be listed. Wishlist alert active.";
            unmatched.add(new UnmatchedEntry(
                    s.getId(),
                    s.getFullName(),
                    w.getTitle(),
                    w.getAuthor(),
                    w.getSubject(),
                    reason
            ));
        }

        return new MatchReport(discoveredCycles, unmatched);
    }

    private Exchange buildThreeWayExchange(
            String code,
            Student a, Book bookFromA,
            Student b, Book bookFromB,
            Student c, Book bookFromC) {
        Exchange ex = new Exchange();
        ex.setExchangeCode(code);
        ex.setExchangeType("THREE_WAY");
        ex.setStatus("PROPOSED");
        ex.setDemo(a.isDemo() && b.isDemo() && c.isDemo());

        // A gives bookFromA to C, receives bookFromB from B
        ExchangeParticipant pA = participant(a, b, bookFromA, bookFromB);
        // B gives bookFromB to A, receives bookFromC from C
        ExchangeParticipant pB = participant(b, c, bookFromB, bookFromC);
        // C gives bookFromC to B, receives bookFromA from A
        ExchangeParticipant pC = participant(c, a, bookFromC, bookFromA);

        ex.setParticipants(List.of(pA, pB, pC));
        ex.setTotalCreditBalance(pA.getCreditAdjustment() + pB.getCreditAdjustment() + pC.getCreditAdjustment());
        return ex;
    }

    private Exchange buildTwoWayExchange(
            String code,
            Student a, Book bookFromA,
            Student b, Book bookFromB) {
        Exchange ex = new Exchange();
        ex.setExchangeCode(code);
        ex.setExchangeType("TWO_WAY");
        ex.setStatus("PROPOSED");
        ex.setDemo(a.isDemo() && b.isDemo());

        ExchangeParticipant pA = participant(a, b, bookFromA, bookFromB);
        ExchangeParticipant pB = participant(b, a, bookFromB, bookFromA);

        ex.setParticipants(List.of(pA, pB));
        ex.setTotalCreditBalance(pA.getCreditAdjustment() + pB.getCreditAdjustment());
        return ex;
    }

    private ExchangeParticipant participant(Student receiver, Student sender, Book gives, Book receives) {
        ExchangeParticipant p = new ExchangeParticipant();
        p.setStudentId(receiver.getId());
        p.setStudentName(receiver.getFullName());
        p.setStudentDepartment(receiver.getDepartment());
        p.setFromStudentId(sender.getId());
        p.setFromStudentName(sender.getFullName());
        p.setGivesBookId(gives.getId());
        p.setGivesBookTitle(gives.getTitle());
        p.setGivesCondition(gives.getConditionScore());
        p.setReceivesBookId(receives.getId());
        p.setReceivesBookTitle(receives.getTitle());
        p.setReceivesCondition(receives.getConditionScore());
        p.setCreditAdjustment(BookCredit.calculateCreditAdjustment(gives.getConditionScore(), receives.getConditionScore()));
        p.setConfirmed(false);
        return p;
    }

    public static List<Book> findExactCandidates(
            Wishlist w,
            Map<String, ArrayList<Book>> offeredByTitle,
            Map<String, ArrayList<Book>> offeredByIsbn) {
        LinkedHashMap<Long, Book> dedup = new LinkedHashMap<>();
        if (w.getIsbn() != null && !w.getIsbn().isBlank()) {
            for (Book b : offeredByIsbn.getOrDefault(normalizeIsbn(w.getIsbn()), new ArrayList<>())) {
                dedup.put(b.getId(), b);
            }
        }
        if (w.getTitle() != null && !w.getTitle().isBlank()) {
            for (Book b : offeredByTitle.getOrDefault(normalize(w.getTitle()), new ArrayList<>())) {
                dedup.put(b.getId(), b);
            }
        }
        return new ArrayList<>(dedup.values());
    }

    public static boolean matchesWishlistBook(Wishlist w, Book b) {
        if (w.getIsbn() != null && !w.getIsbn().isBlank() && b.getIsbn() != null && !b.getIsbn().isBlank()) {
            if (normalizeIsbn(w.getIsbn()).equals(normalizeIsbn(b.getIsbn()))) {
                return true;
            }
        }
        return normalize(w.getTitle()).equals(normalize(b.getTitle()));
    }

    public static String normalize(String s) {
        if (s == null) return "";
        return s.trim().toLowerCase().replaceAll("\\s+", " ");
    }

    public static String normalizeIsbn(String s) {
        if (s == null) return "";
        return s.replaceAll("[^0-9Xx]", "").toLowerCase();
    }
}
