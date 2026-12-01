package com.bookloop.config;

import com.bookloop.matching.SmartMatchEngine;
import com.bookloop.model.Book;
import com.bookloop.model.Student;
import com.bookloop.model.Wishlist;
import com.bookloop.repository.*;
import com.bookloop.service.ExchangeService;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;

/**
 * Seeds Team 20's exact demonstration dataset once (idempotent — does not duplicate on restart).
 *
 * Exact Demonstration Scenario:
 * 1. Harshita: Offers "Java Complete Ref" (Cond 4) | Wants "DBMS Concepts"
 * 2. Loyen:    Offers "DBMS Concepts" (Cond 3)     | Wants "Data Structures"
 * 3. Janani:   Offers "Data Structures" (Cond 5)   | Wants "Java Complete Ref"
 *    -> 3-Way Cycle: Harshita (+1), Loyen (-2), Janani (+1) -> Total = 0
 * 4. Arun:     Offers "Engineering Mathematics" (Cond 4) | Wants "Physics Vol 1"
 * 5. Divya:    Offers "Physics Vol 1" (Cond 4)           | Wants "Engineering Mathematics"
 *    -> 2-Way Swap: Arun (0), Divya (0) -> Total = 0
 * 6. Karthik:  Wants "AI Basics" (Unmatched -> active wishlist alert)
 */
public final class DemoDataSeeder {

    private DemoDataSeeder() {}

    public static void seedIfEmpty(
            UserRepository userRepo,
            BookRepository bookRepo,
            WishlistRepository wishlistRepo,
            ExchangeRepository exchangeRepo,
            CreditRepository creditRepo,
            NotificationRepository notifRepo) {
        if (hasAnyUsers()) {
            return;
        }
        seedDemoData(userRepo, bookRepo, wishlistRepo, exchangeRepo, creditRepo, notifRepo);
    }

    public static void resetDemoData(
            UserRepository userRepo,
            BookRepository bookRepo,
            WishlistRepository wishlistRepo,
            ExchangeRepository exchangeRepo,
            CreditRepository creditRepo,
            NotificationRepository notifRepo) {
        try (Connection conn = DatabaseConfig.getConnection()) {
            conn.setAutoCommit(false);
            try {
                try (PreparedStatement p1 = conn.prepareStatement("DELETE FROM exchanges WHERE is_demo = TRUE");
                     PreparedStatement p2 = conn.prepareStatement("DELETE FROM books WHERE is_demo = TRUE");
                     PreparedStatement p3 = conn.prepareStatement("DELETE FROM users WHERE is_demo = TRUE")) {
                    p1.executeUpdate();
                    p2.executeUpdate();
                    p3.executeUpdate();
                }
                conn.commit();
            } catch (SQLException e) {
                conn.rollback();
                throw e;
            }
        } catch (SQLException e) {
            throw new IllegalStateException("Error resetting demo dataset", e);
        }
        seedDemoData(userRepo, bookRepo, wishlistRepo, exchangeRepo, creditRepo, notifRepo);
    }

    private static boolean hasAnyUsers() {
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement ps = conn.prepareStatement("SELECT COUNT(*) FROM users");
             ResultSet rs = ps.executeQuery()) {
            if (rs.next()) return rs.getInt(1) > 0;
        } catch (SQLException e) {
            throw new IllegalStateException("Error checking users table", e);
        }
        return false;
    }

    private static void seedDemoData(
            UserRepository userRepo,
            BookRepository bookRepo,
            WishlistRepository wishlistRepo,
            ExchangeRepository exchangeRepo,
            CreditRepository creditRepo,
            NotificationRepository notifRepo) {

        String demoHash = SecurityUtil.hashPassword("demo123");

        Student harshita = createStudent(userRepo, "Harshita", "harshita@msec.edu.in", "MSEC24IT001",
                "Information Technology", "2nd Year", "STUDENT", demoHash);
        Student loyen = createStudent(userRepo, "Loyen", "loyen@msec.edu.in", "MSEC24IT002",
                "Information Technology", "2nd Year", "STUDENT", demoHash);
        Student janani = createStudent(userRepo, "Janani", "janani@msec.edu.in", "MSEC24IT003",
                "Information Technology", "2nd Year", "STUDENT", demoHash);
        Student arun = createStudent(userRepo, "Arun", "arun@msec.edu.in", "MSEC24CSE014",
                "Computer Science & Engineering", "2nd Year", "STUDENT", demoHash);
        Student divya = createStudent(userRepo, "Divya", "divya@msec.edu.in", "MSEC24ECE021",
                "Electronics & Communication", "1st Year", "STUDENT", demoHash);
        Student karthik = createStudent(userRepo, "Karthik", "karthik@msec.edu.in", "MSEC24AIDS09",
                "Artificial Intelligence & DS", "3rd Year", "STUDENT", demoHash);
        createStudent(userRepo, "Admin Coordinator", "admin@msec.edu.in", "MSECADMIN01",
                "Information Technology", "Faculty", "ADMIN", demoHash);

        // Demo Exchange Books (Exact conditions yielding +1, -2, +1 and 0, 0)
        createBook(bookRepo, harshita.getId(), "Java Complete Ref", "Herbert Schildt",
                "978-1260440232", "Java Programming", "11th Edition",
                "Comprehensive Core Java, OOP, Collections, and Multithreading textbook.", 4);

        createBook(bookRepo, loyen.getId(), "DBMS Concepts", "Abraham Silberschatz",
                "978-0078022159", "Database Systems", "7th Edition",
                "Relational model, SQL, normalization, transactions, and indexing.", 3);

        createBook(bookRepo, janani.getId(), "Data Structures", "Mark Allen Weiss",
                "978-0132576277", "Data Structures & Algorithms", "4th Edition",
                "Trees, graphs, hashing, sorting, and algorithm analysis in Java.", 5);

        createBook(bookRepo, arun.getId(), "Engineering Mathematics", "B.S. Grewal",
                "978-8193328491", "Mathematics", "44th Edition",
                "Matrices, differential equations, Laplace transforms, and vector calculus.", 4);

        createBook(bookRepo, divya.getId(), "Physics Vol 1", "Resnick & Halliday",
                "978-1118230718", "Physics", "10th Edition",
                "Mechanics, waves, thermodynamics, and engineering optics.", 4);

        // Additional realistic academic catalog books (owned by Admin Coordinator so they enrich Explore Books without interfering with the 6-student cycle)
        Student catalogOwner = userRepo.findByEmail("admin@msec.edu.in").orElse(harshita);
        createBook(bookRepo, catalogOwner.getId(), "Operating Systems", "Silberschatz & Galvin",
                "978-1119800361", "Operating Systems", "10th Edition",
                "Process scheduling, deadlocks, virtual memory, and file systems.", 4);
        createBook(bookRepo, catalogOwner.getId(), "Computer Networks", "Andrew S. Tanenbaum",
                "978-0132126953", "Computer Networks", "5th Edition",
                "OSI layers, TCP/IP, routing algorithms, and network security.", 5);

        // Exact Wishlists for Demo Scenario
        addWish(wishlistRepo, harshita.getId(), "DBMS Concepts", "Abraham Silberschatz", "Database Systems", "978-0078022159");
        addWish(wishlistRepo, loyen.getId(), "Data Structures", "Mark Allen Weiss", "Data Structures & Algorithms", "978-0132576277");
        addWish(wishlistRepo, janani.getId(), "Java Complete Ref", "Herbert Schildt", "Java Programming", "978-1260440232");
        addWish(wishlistRepo, arun.getId(), "Physics Vol 1", "Resnick & Halliday", "Physics", "978-1118230718");
        addWish(wishlistRepo, divya.getId(), "Engineering Mathematics", "B.S. Grewal", "Mathematics", "978-8193328491");
        addWish(wishlistRepo, karthik.getId(), "AI Basics", "Stuart Russell", "Artificial Intelligence", "978-0136042594");

        // Run Smart Match Engine once to populate initial proposed cycles
        ExchangeService exService = new ExchangeService(
                userRepo, bookRepo, wishlistRepo, exchangeRepo, creditRepo, notifRepo, new SmartMatchEngine()
        );
        exService.runSmartMatch(true);

        notifRepo.create(
                karthik.getId(),
                "SYSTEM",
                "Wishlist Alert Active",
                "We are monitoring campus listings for \"AI Basics\". You will be notified as soon as a student lists it.",
                "/app/wishlist"
        );
    }

    private static Student createStudent(
            UserRepository userRepo, String name, String email, String sid,
            String dept, String year, String role, String hash) {
        Student s = new Student();
        s.setFullName(name);
        s.setEmail(email);
        s.setStudentId(sid);
        s.setDepartment(dept);
        s.setYearOfStudy(year);
        s.setRole(role);
        s.setPasswordHash(hash);
        s.setDemo(true);
        return userRepo.createStudent(s);
    }

    private static void createBook(
            BookRepository bookRepo, long ownerId, String title, String author,
            String isbn, String subject, String edition, String desc, int condition) {
        Book b = new Book();
        b.setOwnerId(ownerId);
        b.setTitle(title);
        b.setAuthor(author);
        b.setIsbn(isbn);
        b.setSubject(subject);
        b.setEdition(edition);
        b.setDescription(desc);
        b.setCoverUrl("");
        b.setConditionScore(condition);
        b.setAvailable(true);
        b.setDemo(true);
        bookRepo.insert(b);
    }

    private static void addWish(
            WishlistRepository repo, long studentId, String title,
            String author, String subject, String isbn) {
        Wishlist w = new Wishlist();
        w.setStudentId(studentId);
        w.setTitle(title);
        w.setAuthor(author);
        w.setSubject(subject);
        w.setIsbn(isbn);
        repo.insert(w);
    }
}
