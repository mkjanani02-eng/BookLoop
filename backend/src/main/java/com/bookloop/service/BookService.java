package com.bookloop.service;

import com.bookloop.exception.NotFoundException;
import com.bookloop.exception.UnauthorizedException;
import com.bookloop.exception.ValidationException;
import com.bookloop.matching.SmartMatchEngine;
import com.bookloop.model.Book;
import com.bookloop.model.Wishlist;
import com.bookloop.repository.BookRepository;
import com.bookloop.repository.NotificationRepository;
import com.bookloop.repository.WishlistRepository;

import java.util.Comparator;
import java.util.List;

/**
 * Concrete BookService implementing BookCatalogOperations.
 * Demonstrates Polymorphism via overloaded searchBooks methods.
 */
public class BookService implements BookCatalogOperations {
    private final BookRepository bookRepo;
    private final WishlistRepository wishlistRepo;
    private final NotificationRepository notifRepo;

    public BookService(BookRepository bookRepo, WishlistRepository wishlistRepo, NotificationRepository notifRepo) {
        this.bookRepo = bookRepo;
        this.wishlistRepo = wishlistRepo;
        this.notifRepo = notifRepo;
    }

    @Override
    public Book addBook(long ownerId, Book book) {
        validateBook(book);
        if (bookRepo.existsDuplicateForOwner(ownerId, book.getTitle(), book.getIsbn())) {
            throw new ValidationException("You have already listed this book.");
        }
        book.setOwnerId(ownerId);
        Book saved = bookRepo.insert(book);
        if (saved.isAvailable()) {
            triggerWishlistAlerts(saved);
        }
        return saved;
    }

    @Override
    public Book updateBook(long requesterId, long bookId, Book updated) {
        Book existing = bookRepo.findById(bookId)
                .orElseThrow(() -> new NotFoundException("Book not found."));
        if (existing.getOwnerId() != requesterId) {
            throw new UnauthorizedException("You can only edit your own book listings.");
        }
        validateBook(updated);
        boolean becameAvailable = !existing.isAvailable() && updated.isAvailable();

        existing.setTitle(updated.getTitle().trim());
        existing.setAuthor(updated.getAuthor().trim());
        existing.setIsbn(updated.getIsbn() == null ? "" : updated.getIsbn().trim());
        existing.setSubject(updated.getSubject().trim());
        existing.setEdition(updated.getEdition() == null ? "" : updated.getEdition().trim());
        existing.setDescription(updated.getDescription() == null ? "" : updated.getDescription().trim());
        existing.setCoverUrl(updated.getCoverUrl() == null ? "" : updated.getCoverUrl().trim());
        existing.setConditionScore(updated.getConditionScore());
        existing.setAvailable(updated.isAvailable());

        Book saved = bookRepo.update(existing);
        if (becameAvailable) {
            triggerWishlistAlerts(saved);
        }
        return saved;
    }

    public Book toggleAvailability(long requesterId, long bookId, boolean available) {
        Book existing = bookRepo.findById(bookId)
                .orElseThrow(() -> new NotFoundException("Book not found."));
        if (existing.getOwnerId() != requesterId) {
            throw new UnauthorizedException("You can only modify your own book listings.");
        }
        boolean becameAvailable = !existing.isAvailable() && available;
        existing.setAvailable(available);
        Book saved = bookRepo.update(existing);
        if (becameAvailable) {
            triggerWishlistAlerts(saved);
        }
        return saved;
    }

    @Override
    public void deleteBook(long requesterId, boolean isAdmin, long bookId) {
        Book existing = bookRepo.findById(bookId)
                .orElseThrow(() -> new NotFoundException("Book not found."));
        if (!isAdmin && existing.getOwnerId() != requesterId) {
            throw new UnauthorizedException("You can only delete your own book listings.");
        }
        bookRepo.delete(bookId);
    }

    @Override
    public List<Book> searchBooks(String query) {
        String q = query == null ? "" : query.trim().toLowerCase();
        return bookRepo.findAll().stream()
                .filter(b -> q.isEmpty()
                        || b.getTitle().toLowerCase().contains(q)
                        || b.getAuthor().toLowerCase().contains(q)
                        || b.getSubject().toLowerCase().contains(q)
                        || b.getIsbn().toLowerCase().contains(q))
                .toList();
    }

    @Override
    public List<Book> searchBooks(String subject, int minCondition) {
        return bookRepo.findAll().stream()
                .filter(b -> (subject == null || subject.isBlank() || b.getSubject().equalsIgnoreCase(subject))
                        && b.getConditionScore() >= minCondition)
                .toList();
    }

    @Override
    public List<Book> searchBooksByIsbn(String isbn) {
        String norm = SmartMatchEngine.normalizeIsbn(isbn);
        return bookRepo.findAll().stream()
                .filter(b -> SmartMatchEngine.normalizeIsbn(b.getIsbn()).equals(norm))
                .toList();
    }

    public List<Book> filterAndSort(
            String query,
            String subject,
            String department,
            int minCondition,
            boolean availableOnly,
            String sort) {
        String q = query == null ? "" : query.trim().toLowerCase();
        Comparator<Book> cmp = switch (sort == null ? "newest" : sort) {
            case "oldest" -> Comparator.comparing(Book::getCreatedAt).thenComparingLong(Book::getId);
            case "condition" -> Comparator.comparingInt(Book::getConditionScore).reversed();
            case "alpha" -> Comparator.comparing(Book::getTitle, String.CASE_INSENSITIVE_ORDER);
            default -> Comparator.comparing(Book::getCreatedAt).thenComparingLong(Book::getId).reversed();
        };

        return bookRepo.findAll().stream()
                .filter(b -> q.isEmpty()
                        || b.getTitle().toLowerCase().contains(q)
                        || b.getAuthor().toLowerCase().contains(q)
                        || b.getSubject().toLowerCase().contains(q)
                        || b.getIsbn().toLowerCase().contains(q))
                .filter(b -> subject == null || subject.isBlank() || "ALL".equalsIgnoreCase(subject)
                        || b.getSubject().equalsIgnoreCase(subject))
                .filter(b -> department == null || department.isBlank() || "ALL".equalsIgnoreCase(department)
                        || b.getOwnerDepartment().equalsIgnoreCase(department))
                .filter(b -> b.getConditionScore() >= minCondition)
                .filter(b -> !availableOnly || b.isAvailable())
                .sorted(cmp)
                .toList();
    }

    private void triggerWishlistAlerts(Book listedBook) {
        List<Wishlist> allWishlists = wishlistRepo.findAll();
        for (Wishlist w : allWishlists) {
            if (w.getStudentId() == listedBook.getOwnerId()) continue;
            if (SmartMatchEngine.matchesWishlistBook(w, listedBook)) {
                notifRepo.create(
                        w.getStudentId(),
                        "WISHLIST_ALERT",
                        "Wishlist Book Now Available!",
                        w.getStudentName() + " wanted " + w.getTitle()
                                + ". The book has now been listed by " + listedBook.getOwnerName() + "!",
                        "/app/explore?q=" + listedBook.getTitle()
                );
            }
        }
    }

    private void validateBook(Book b) {
        if (b.getTitle() == null || b.getTitle().isBlank()) {
            throw new ValidationException("Book title is required.");
        }
        if (b.getAuthor() == null || b.getAuthor().isBlank()) {
            throw new ValidationException("Author name is required.");
        }
        if (b.getSubject() == null || b.getSubject().isBlank()) {
            throw new ValidationException("Subject is required.");
        }
        if (b.getConditionScore() < 1 || b.getConditionScore() > 5) {
            throw new ValidationException("Condition score must be between 1 and 5.");
        }
    }
}
