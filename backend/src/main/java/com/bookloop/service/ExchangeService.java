package com.bookloop.service;

import com.bookloop.config.DatabaseConfig;
import com.bookloop.exception.NotFoundException;
import com.bookloop.exception.UnauthorizedException;
import com.bookloop.exception.ValidationException;
import com.bookloop.matching.SmartMatchEngine;
import com.bookloop.model.*;
import com.bookloop.repository.*;

import java.sql.Connection;
import java.sql.SQLException;
import java.util.*;

public class ExchangeService implements ExchangeOperations {
    private final UserRepository userRepo;
    private final BookRepository bookRepo;
    private final WishlistRepository wishlistRepo;
    private final ExchangeRepository exchangeRepo;
    private final CreditRepository creditRepo;
    private final NotificationRepository notifRepo;
    private final MatchStrategy matchStrategy;

    public ExchangeService(
            UserRepository userRepo,
            BookRepository bookRepo,
            WishlistRepository wishlistRepo,
            ExchangeRepository exchangeRepo,
            CreditRepository creditRepo,
            NotificationRepository notifRepo,
            MatchStrategy matchStrategy) {
        this.userRepo = userRepo;
        this.bookRepo = bookRepo;
        this.wishlistRepo = wishlistRepo;
        this.exchangeRepo = exchangeRepo;
        this.creditRepo = creditRepo;
        this.notifRepo = notifRepo;
        this.matchStrategy = matchStrategy;
    }

    @Override
    public ExchangeRequest createRequest(long requesterId, long offeredBookId, long requestedBookId, String message) {
        Book offered = bookRepo.findById(offeredBookId)
                .orElseThrow(() -> new NotFoundException("Offered book not found."));
        Book requested = bookRepo.findById(requestedBookId)
                .orElseThrow(() -> new NotFoundException("Requested book not found."));

        if (offered.getOwnerId() != requesterId) {
            throw new UnauthorizedException("You can only offer a book you own.");
        }
        if (requested.getOwnerId() == requesterId) {
            throw new ValidationException("You cannot request your own book.");
        }
        if (!offered.isAvailable() || !requested.isAvailable()) {
            throw new ValidationException("Both books must be available to initiate an exchange.");
        }
        if (exchangeRepo.existsActiveDuplicateRequest(requesterId, offeredBookId, requestedBookId)) {
            throw new ValidationException("An active exchange request for these books already exists.");
        }

        ExchangeRequest er = new ExchangeRequest();
        er.setRequesterId(requesterId);
        er.setOwnerId(requested.getOwnerId());
        er.setOfferedBookId(offeredBookId);
        er.setRequestedBookId(requestedBookId);
        er.setCreditDifference(BookCredit.calculateCreditAdjustment(
                offered.getConditionScore(), requested.getConditionScore()));
        er.setMessage(message == null ? "" : message.trim());
        er.setStatus("PENDING");

        ExchangeRequest saved = exchangeRepo.insertRequest(er);
        notifRepo.create(
                requested.getOwnerId(),
                "REQUEST",
                "New Exchange Request",
                saved.getRequesterName() + " offered \"" + saved.getOfferedBookTitle()
                        + "\" for your \"" + saved.getRequestedBookTitle() + "\".",
                "/app/requests"
        );
        return saved;
    }

    @Override
    public ExchangeRequest handleRequestAction(long actorId, long requestId, String action) {
        ExchangeRequest req = exchangeRepo.findRequestById(requestId)
                .orElseThrow(() -> new NotFoundException("Exchange request not found."));

        String act = action.toLowerCase();
        switch (act) {
            case "accept" -> {
                if (req.getOwnerId() != actorId) {
                    throw new UnauthorizedException("Only the book owner can accept this request.");
                }
                if (!"PENDING".equals(req.getStatus())) {
                    throw new ValidationException("Only pending requests can be accepted.");
                }
                try (Connection conn = DatabaseConfig.getConnection()) {
                    conn.setAutoCommit(false);
                    try {
                        exchangeRepo.updateRequestStatus(conn, requestId, "ACCEPTED");
                        bookRepo.setAvailability(conn, req.getOfferedBookId(), false);
                        bookRepo.setAvailability(conn, req.getRequestedBookId(), false);
                        notifRepo.create(conn, req.getRequesterId(), "REQUEST",
                                "Exchange Request Accepted!",
                                req.getOwnerName() + " accepted your request for \"" + req.getRequestedBookTitle() + "\".",
                                "/app/requests");
                        conn.commit();
                    } catch (SQLException e) {
                        conn.rollback();
                        throw e;
                    }
                } catch (SQLException e) {
                    throw new IllegalStateException("Failed to accept request", e);
                }
            }
            case "reject" -> {
                if (req.getOwnerId() != actorId) {
                    throw new UnauthorizedException("Only the book owner can reject this request.");
                }
                if (!"PENDING".equals(req.getStatus())) {
                    throw new ValidationException("Only pending requests can be rejected.");
                }
                try (Connection conn = DatabaseConfig.getConnection()) {
                    exchangeRepo.updateRequestStatus(conn, requestId, "REJECTED");
                    notifRepo.create(conn, req.getRequesterId(), "REQUEST",
                            "Exchange Request Rejected",
                            req.getOwnerName() + " declined your request for \"" + req.getRequestedBookTitle() + "\".",
                            "/app/requests");
                } catch (SQLException e) {
                    throw new IllegalStateException("Failed to reject request", e);
                }
            }
            case "cancel" -> {
                if (req.getRequesterId() != actorId) {
                    throw new UnauthorizedException("Only the requesting student can cancel this request.");
                }
                if (!"PENDING".equals(req.getStatus())) {
                    throw new ValidationException("Only pending requests can be cancelled.");
                }
                try (Connection conn = DatabaseConfig.getConnection()) {
                    exchangeRepo.updateRequestStatus(conn, requestId, "CANCELLED");
                } catch (SQLException e) {
                    throw new IllegalStateException("Failed to cancel request", e);
                }
            }
            case "complete" -> {
                if (req.getOwnerId() != actorId && req.getRequesterId() != actorId) {
                    throw new UnauthorizedException("Only participants can complete this exchange.");
                }
                if (!"ACCEPTED".equals(req.getStatus())) {
                    throw new ValidationException("Request must be accepted before marking completed.");
                }
                completeDirectRequest(req);
            }
            default -> throw new ValidationException("Unsupported request action: " + action);
        }
        return exchangeRepo.findRequestById(requestId).orElseThrow();
    }

    private void completeDirectRequest(ExchangeRequest req) {
        String code = "DIR-" + String.format("%04d", req.getId());
        int reqCredit = BookCredit.calculateCreditAdjustment(
                req.getOfferedBookCondition(), req.getRequestedBookCondition());
        int ownerCredit = -reqCredit;

        try (Connection conn = DatabaseConfig.getConnection()) {
            conn.setAutoCommit(false);
            try {
                exchangeRepo.updateRequestStatus(conn, req.getId(), "COMPLETED");
                bookRepo.setAvailability(conn, req.getOfferedBookId(), false);
                bookRepo.setAvailability(conn, req.getRequestedBookId(), false);
                userRepo.incrementCompletedExchanges(conn, req.getRequesterId());
                userRepo.incrementCompletedExchanges(conn, req.getOwnerId());

                creditRepo.applyCreditAdjustment(
                        conn, req.getRequesterId(), null, code, reqCredit,
                        "Direct swap condition difference (" + req.getOfferedBookCondition() + " vs " + req.getRequestedBookCondition() + ")",
                        req.getOfferedBookTitle(), req.getRequestedBookTitle()
                );
                creditRepo.applyCreditAdjustment(
                        conn, req.getOwnerId(), null, code, ownerCredit,
                        "Direct swap condition difference (" + req.getRequestedBookCondition() + " vs " + req.getOfferedBookCondition() + ")",
                        req.getRequestedBookTitle(), req.getOfferedBookTitle()
                );

                notifRepo.create(conn, req.getRequesterId(), "EXCHANGE_COMPLETED",
                        "Direct Exchange Completed",
                        "Swapped \"" + req.getOfferedBookTitle() + "\" for \"" + req.getRequestedBookTitle() + "\".",
                        "/app/credits");
                notifRepo.create(conn, req.getOwnerId(), "EXCHANGE_COMPLETED",
                        "Direct Exchange Completed",
                        "Swapped \"" + req.getRequestedBookTitle() + "\" for \"" + req.getOfferedBookTitle() + "\".",
                        "/app/credits");
                conn.commit();
            } catch (SQLException e) {
                conn.rollback();
                throw e;
            }
        } catch (SQLException e) {
            throw new IllegalStateException("Failed to complete direct exchange", e);
        }
    }

    public SmartMatchEngine.MatchReport runSmartMatch(boolean demoOnly) {
        List<Student> students = userRepo.findAllStudents().stream()
                .filter(s -> !demoOnly || s.isDemo())
                .toList();
        List<Book> availableBooks = bookRepo.findAll().stream()
                .filter(Book::isAvailable)
                .filter(b -> !demoOnly || b.isDemo())
                .toList();
        List<Wishlist> wishlists = wishlistRepo.findAll();

        // Replace unconfirmed proposals so repeated runs stay clean and duplicate-free
        exchangeRepo.deleteActiveProposals();

        SmartMatchEngine.MatchReport report = matchStrategy.discoverExchanges(students, availableBooks, wishlists);
        List<Exchange> savedExchanges = new ArrayList<>();
        for (Exchange ex : report.discoveredExchanges()) {
            // Make sure exchange_code is unique even across completed historical cycles
            ex.setExchangeCode(ex.getExchangeCode() + "-" + (System.currentTimeMillis() % 10000));
            Exchange saved = exchangeRepo.saveExchangeCycle(ex);
            savedExchanges.add(saved);

            for (ExchangeParticipant p : saved.getParticipants()) {
                notifRepo.create(
                        p.getStudentId(),
                        "SMART_MATCH",
                        "Smart Match Opportunity Discovered!",
                        "You are part of a " + (saved.getExchangeType().equals("THREE_WAY") ? "3-way cyclic" : "2-way")
                                + " match to receive \"" + p.getReceivesBookTitle() + "\" from " + p.getFromStudentName() + ".",
                        "/app/smart-match"
                );
            }
        }
        return new SmartMatchEngine.MatchReport(savedExchanges, report.unmatchedRequests());
    }

    public SmartMatchEngine.MatchReport getCurrentSmartMatchView() {
        List<Exchange> allExchanges = exchangeRepo.findAllExchanges();
        List<Student> students = userRepo.findAllStudents();
        List<Book> availableBooks = bookRepo.findAll().stream().filter(Book::isAvailable).toList();
        List<Wishlist> wishlists = wishlistRepo.findAll();

        Set<Long> coveredStudents = new HashSet<>();
        for (Exchange ex : allExchanges) {
            if (!"REJECTED".equals(ex.getStatus())) {
                for (ExchangeParticipant p : ex.getParticipants()) {
                    coveredStudents.add(p.getStudentId());
                }
            }
        }

        Map<Long, Student> studentMap = new HashMap<>();
        for (Student s : students) studentMap.put(s.getId(), s);
        Set<Long> hasBook = new HashSet<>();
        for (Book b : availableBooks) hasBook.add(b.getOwnerId());

        List<SmartMatchEngine.UnmatchedEntry> unmatched = new ArrayList<>();
        for (Wishlist w : wishlists) {
            if (!coveredStudents.contains(w.getStudentId()) && studentMap.containsKey(w.getStudentId())) {
                Student s = studentMap.get(w.getStudentId());
                String msg = hasBook.contains(s.getId())
                        ? "No cyclic match currently available for \"" + w.getTitle() + "\". Wishlist alert active."
                        : "Waiting for \"" + w.getTitle() + "\" to be listed. Wishlist alert active.";
                unmatched.add(new SmartMatchEngine.UnmatchedEntry(
                        s.getId(), s.getFullName(), w.getTitle(), w.getAuthor(), w.getSubject(), msg));
            }
        }
        return new SmartMatchEngine.MatchReport(allExchanges, unmatched);
    }

    @Override
    public Exchange confirmCycleParticipant(long studentId, long exchangeId) {
        Exchange ex = exchangeRepo.findExchangeById(exchangeId)
                .orElseThrow(() -> new NotFoundException("Smart Match proposal not found."));

        if ("COMPLETED".equals(ex.getStatus()) || "REJECTED".equals(ex.getStatus())) {
            throw new ValidationException("This exchange proposal is already finalized (" + ex.getStatus() + ").");
        }

        boolean isParticipant = ex.getParticipants().stream().anyMatch(p -> p.getStudentId() == studentId);
        if (!isParticipant) {
            throw new UnauthorizedException("Only participants of this cycle can confirm it.");
        }

        try (Connection conn = DatabaseConfig.getConnection()) {
            conn.setAutoCommit(false);
            try {
                exchangeRepo.markParticipantConfirmed(conn, exchangeId, studentId);
                Exchange refreshed = exchangeRepo.findExchangeById(exchangeId).orElseThrow();
                // Re-read confirmation states using same transaction visibility check
                boolean allConfirmed = true;
                for (ExchangeParticipant p : refreshed.getParticipants()) {
                    if (p.getStudentId() != studentId && !p.isConfirmed()) {
                        allConfirmed = false;
                        break;
                    }
                }

                if (allConfirmed) {
                    // Complete the ENTIRE cycle atomically — never partially!
                    exchangeRepo.updateExchangeStatus(conn, exchangeId, "COMPLETED", true);
                    for (ExchangeParticipant p : refreshed.getParticipants()) {
                        bookRepo.setAvailability(conn, p.getGivesBookId(), false);
                        userRepo.incrementCompletedExchanges(conn, p.getStudentId());
                        creditRepo.applyCreditAdjustment(
                                conn,
                                p.getStudentId(),
                                exchangeId,
                                refreshed.getExchangeCode(),
                                p.getCreditAdjustment(),
                                refreshed.getExchangeType().replace("_", "-") + " Smart Match condition adjustment ("
                                        + p.getGivesCondition() + " vs " + p.getReceivesCondition() + ")",
                                p.getGivesBookTitle(),
                                p.getReceivesBookTitle()
                        );
                        notifRepo.create(
                                conn,
                                p.getStudentId(),
                                "EXCHANGE_COMPLETED",
                                "Smart Match Cycle Completed!",
                                "All participants confirmed " + refreshed.getExchangeCode()
                                        + ". Received \"" + p.getReceivesBookTitle() + "\" (Credit: "
                                        + (p.getCreditAdjustment() > 0 ? "+" + p.getCreditAdjustment() : p.getCreditAdjustment()) + ").",
                                "/app/credits"
                        );
                    }
                } else {
                    exchangeRepo.updateExchangeStatus(conn, exchangeId, "PARTIALLY_CONFIRMED", false);
                }
                conn.commit();
            } catch (SQLException e) {
                conn.rollback();
                throw e;
            }
        } catch (SQLException e) {
            throw new IllegalStateException("Failed to confirm Smart Match cycle", e);
        }

        return exchangeRepo.findExchangeById(exchangeId).orElseThrow();
    }

    @Override
    public Exchange rejectCycle(long studentId, long exchangeId) {
        Exchange ex = exchangeRepo.findExchangeById(exchangeId)
                .orElseThrow(() -> new NotFoundException("Smart Match proposal not found."));

        if ("COMPLETED".equals(ex.getStatus())) {
            throw new ValidationException("Completed exchanges cannot be rejected.");
        }
        boolean isParticipant = ex.getParticipants().stream().anyMatch(p -> p.getStudentId() == studentId);
        if (!isParticipant) {
            throw new UnauthorizedException("Only participants can reject this cycle.");
        }

        try (Connection conn = DatabaseConfig.getConnection()) {
            conn.setAutoCommit(false);
            try {
                exchangeRepo.updateExchangeStatus(conn, exchangeId, "REJECTED", false);
                for (ExchangeParticipant p : ex.getParticipants()) {
                    if (p.getStudentId() != studentId) {
                        notifRepo.create(conn, p.getStudentId(), "SMART_MATCH",
                                "Smart Match Proposal Declined",
                                "Proposal " + ex.getExchangeCode() + " was declined by a participant.",
                                "/app/smart-match");
                    }
                }
                conn.commit();
            } catch (SQLException e) {
                conn.rollback();
                throw e;
            }
        } catch (SQLException e) {
            throw new IllegalStateException("Failed to reject Smart Match cycle", e);
        }
        return exchangeRepo.findExchangeById(exchangeId).orElseThrow();
    }
}
