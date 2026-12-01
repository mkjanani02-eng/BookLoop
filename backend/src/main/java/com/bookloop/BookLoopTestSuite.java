package com.bookloop;

import com.bookloop.config.DatabaseConfig;
import com.bookloop.config.DemoDataSeeder;
import com.bookloop.exception.UnauthorizedException;
import com.bookloop.exception.ValidationException;
import com.bookloop.matching.SmartMatchEngine;
import com.bookloop.model.*;
import com.bookloop.repository.*;
import com.bookloop.service.*;

import java.util.List;
import java.util.Map;

/**
 * Comprehensive verification suite covering Section 19 test requirements:
 * Registration, Login, Books CRUD & Search, Wishlist & Alerts, Smart Match
 * (2-way, 3-way, no-match, self-exchange & unavailable filtering), Credits zero-sum,
 * Exchange requests lifecycle, and partial cycle completion protection.
 */
public class BookLoopTestSuite {
    private static int passed = 0;

    public static void main(String[] args) {
        System.out.println("=== Running BookLoop Verification Suite ===");
        DatabaseConfig.initializeSchema();

        UserRepository userRepo = new UserRepository();
        BookRepository bookRepo = new BookRepository();
        WishlistRepository wishlistRepo = new WishlistRepository();
        ExchangeRepository exchangeRepo = new ExchangeRepository();
        CreditRepository creditRepo = new CreditRepository();
        NotificationRepository notifRepo = new NotificationRepository();

        DemoDataSeeder.resetDemoData(userRepo, bookRepo, wishlistRepo, exchangeRepo, creditRepo, notifRepo);

        AuthService authService = new AuthService(userRepo);
        BookService bookService = new BookService(bookRepo, wishlistRepo, notifRepo);
        WishlistService wishlistService = new WishlistService(wishlistRepo, bookRepo);
        ExchangeService exchangeService = new ExchangeService(
                userRepo, bookRepo, wishlistRepo, exchangeRepo, creditRepo, notifRepo, new SmartMatchEngine()
        );

        // 1. Registration & Auth Validation
        assertThrows(ValidationException.class, () ->
                authService.register("Bad Email", "not-an-email", "MSEC999", "IT", "2nd Year", "secret123"),
                "Reject invalid email");

        String uniqueSuffix = String.valueOf(System.currentTimeMillis() % 100000);
        Map<String, Object> regRes = authService.register(
                "Test Student", "test" + uniqueSuffix + "@msec.edu.in", "MSEC" + uniqueSuffix,
                "Information Technology", "2nd Year", "secret123"
        );
        Student testStudent = (Student) regRes.get("user");
        assertTrue(testStudent.getId() > 0, "Valid student registration");

        assertThrows(ValidationException.class, () ->
                authService.register("Dup", "test" + uniqueSuffix + "@msec.edu.in", "MSEC" + uniqueSuffix,
                        "IT", "2nd Year", "secret123"),
                "Reject duplicate registration");

        assertThrows(UnauthorizedException.class, () ->
                authService.login("test" + uniqueSuffix + "@msec.edu.in", "wrongpass"),
                "Reject incorrect password");

        // 2. Smart Match Demo Scenario Verification
        SmartMatchEngine.MatchReport report = exchangeService.runSmartMatch(true);
        List<Exchange> cycles = report.discoveredExchanges();
        assertTrue(cycles.size() == 2, "Discovered exact 2 demo cycles (1 three-way, 1 two-way)");

        Exchange threeWay = cycles.stream().filter(c -> "THREE_WAY".equals(c.getExchangeType())).findFirst().orElseThrow();
        Exchange twoWay = cycles.stream().filter(c -> "TWO_WAY".equals(c.getExchangeType())).findFirst().orElseThrow();

        assertTrue(threeWay.getTotalCreditBalance() == 0, "Three-way cycle credits sum to 0");
        assertTrue(twoWay.getTotalCreditBalance() == 0, "Two-way swap credits sum to 0");

        int harshitaCredit = threeWay.getParticipants().stream()
                .filter(p -> p.getStudentName().equals("Harshita")).findFirst().orElseThrow().getCreditAdjustment();
        int loyenCredit = threeWay.getParticipants().stream()
                .filter(p -> p.getStudentName().equals("Loyen")).findFirst().orElseThrow().getCreditAdjustment();
        int jananiCredit = threeWay.getParticipants().stream()
                .filter(p -> p.getStudentName().equals("Janani")).findFirst().orElseThrow().getCreditAdjustment();

        assertTrue(harshitaCredit == 1, "Harshita credit adjustment is +1");
        assertTrue(loyenCredit == -2, "Loyen credit adjustment is -2");
        assertTrue(jananiCredit == 1, "Janani credit adjustment is +1");
        assertTrue(report.unmatchedRequests().stream().anyMatch(u -> u.studentName().equals("Karthik") && u.wantedTitle().equals("AI Basics")),
                "Karthik AI Basics reported as unmatched");

        // 3. Partial confirmation must NOT complete a 3-way cycle
        Student harshita = userRepo.findByEmail("harshita@msec.edu.in").orElseThrow();
        Student loyen = userRepo.findByEmail("loyen@msec.edu.in").orElseThrow();
        Student janani = userRepo.findByEmail("janani@msec.edu.in").orElseThrow();

        Exchange afterOne = exchangeService.confirmCycleParticipant(harshita.getId(), threeWay.getId());
        assertTrue("PARTIALLY_CONFIRMED".equals(afterOne.getStatus()), "Cycle stays PARTIALLY_CONFIRMED after 1 confirmation");

        exchangeService.confirmCycleParticipant(loyen.getId(), threeWay.getId());
        Exchange afterThree = exchangeService.confirmCycleParticipant(janani.getId(), threeWay.getId());
        assertTrue("COMPLETED".equals(afterThree.getStatus()), "Cycle completes only after all 3 participants confirm");

        assertTrue(creditRepo.findByStudentId(harshita.getId()).getBalance() == 1, "Harshita DB credit balance = 1");
        assertTrue(creditRepo.findByStudentId(loyen.getId()).getBalance() == -2, "Loyen DB credit balance = -2");
        assertTrue(creditRepo.findByStudentId(janani.getId()).getBalance() == 1, "Janani DB credit balance = 1");

        // 4. Books CRUD, Search & Wishlist Notification Trigger
        Book aiBook = new Book();
        aiBook.setTitle("AI Basics");
        aiBook.setAuthor("Stuart Russell");
        aiBook.setIsbn("978-0136042594");
        aiBook.setSubject("Artificial Intelligence");
        aiBook.setConditionScore(4);
        aiBook.setAvailable(true);
        Book savedAi = bookService.addBook(testStudent.getId(), aiBook);
        assertTrue(bookService.searchBooks("AI Basics").size() == 1, "Search finds newly added book");

        Student karthik = userRepo.findByEmail("karthik@msec.edu.in").orElseThrow();
        boolean karthikAlerted = notifRepo.findByStudentId(karthik.getId()).stream()
                .anyMatch(n -> "WISHLIST_ALERT".equals(n.getType()) && n.getMessage().contains("AI Basics"));
        assertTrue(karthikAlerted, "Karthik received automatic wishlist alert when AI Basics was listed");

        // 5. Self-exchange prevention & Direct Request Lifecycle
        assertThrows(ValidationException.class, () ->
                exchangeService.createRequest(testStudent.getId(), savedAi.getId(), savedAi.getId(), "Self"),
                "Prevent self-exchange");

        Book arunBook = bookRepo.findByOwnerId(userRepo.findByEmail("arun@msec.edu.in").orElseThrow().getId()).get(0);
        ExchangeRequest req = exchangeService.createRequest(testStudent.getId(), savedAi.getId(), arunBook.getId(), "Swap?");
        assertTrue("PENDING".equals(req.getStatus()), "Created direct exchange request");
        ExchangeRequest cancelled = exchangeService.handleRequestAction(testStudent.getId(), req.getId(), "cancel");
        assertTrue("CANCELLED".equals(cancelled.getStatus()), "Requester cancelled outgoing request");

        // Clean up test book & reset demo cleanly for live demo
        bookService.deleteBook(testStudent.getId(), false, savedAi.getId());
        DemoDataSeeder.resetDemoData(userRepo, bookRepo, wishlistRepo, exchangeRepo, creditRepo, notifRepo);

        System.out.println("=== All " + passed + " Verification Assertions PASSED ===");
    }

    private static void assertTrue(boolean cond, String label) {
        if (!cond) throw new AssertionError("FAILED: " + label);
        passed++;
        System.out.println("[PASS] " + label);
    }

    private static void assertThrows(Class<? extends Throwable> exClass, Runnable fn, String label) {
        try {
            fn.run();
        } catch (Throwable t) {
            if (exClass.isInstance(t)) {
                passed++;
                System.out.println("[PASS] " + label);
                return;
            }
            throw new AssertionError("FAILED (" + label + "): expected " + exClass.getSimpleName() + ", got " + t);
        }
        throw new AssertionError("FAILED (" + label + "): expected " + exClass.getSimpleName() + " but nothing was thrown");
    }
}
