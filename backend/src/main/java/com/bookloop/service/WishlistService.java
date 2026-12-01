package com.bookloop.service;

import com.bookloop.exception.NotFoundException;
import com.bookloop.exception.UnauthorizedException;
import com.bookloop.exception.ValidationException;
import com.bookloop.matching.SmartMatchEngine;
import com.bookloop.model.Book;
import com.bookloop.model.Wishlist;
import com.bookloop.repository.BookRepository;
import com.bookloop.repository.WishlistRepository;

import java.util.List;

public class WishlistService {
    private final WishlistRepository wishlistRepo;
    private final BookRepository bookRepo;

    public WishlistService(WishlistRepository wishlistRepo, BookRepository bookRepo) {
        this.wishlistRepo = wishlistRepo;
        this.bookRepo = bookRepo;
    }

    public List<Wishlist> getMyWishlist(long studentId) {
        return wishlistRepo.findByStudentId(studentId);
    }

    public List<Book> findMatchingBooks(Wishlist w, List<Book> allAvailableBooks) {
        return allAvailableBooks.stream()
                .filter(b -> b.isAvailable() && b.getOwnerId() != w.getStudentId())
                .filter(b -> SmartMatchEngine.matchesWishlistBook(w, b))
                .filter(b -> w.getPreferredCondition() == null || b.getConditionScore() >= w.getPreferredCondition())
                .toList();
    }

    public Wishlist addItem(long studentId, Wishlist item) {
        if (item.getTitle() == null || item.getTitle().isBlank()) {
            throw new ValidationException("Wanted book title is required.");
        }
        if (item.getPreferredCondition() != null && (item.getPreferredCondition() < 1 || item.getPreferredCondition() > 5)) {
            throw new ValidationException("Preferred condition must be between 1 and 5.");
        }
        item.setStudentId(studentId);
        return wishlistRepo.insert(item);
    }

    public Wishlist updateItem(long studentId, long wishlistId, Wishlist updated) {
        Wishlist existing = wishlistRepo.findById(wishlistId)
                .orElseThrow(() -> new NotFoundException("Wishlist item not found."));
        if (existing.getStudentId() != studentId) {
            throw new UnauthorizedException("You can only modify your own wishlist.");
        }
        if (updated.getTitle() == null || updated.getTitle().isBlank()) {
            throw new ValidationException("Wanted book title is required.");
        }
        existing.setTitle(updated.getTitle().trim());
        existing.setAuthor(updated.getAuthor() == null ? "" : updated.getAuthor().trim());
        existing.setSubject(updated.getSubject() == null ? "" : updated.getSubject().trim());
        existing.setIsbn(updated.getIsbn() == null ? "" : updated.getIsbn().trim());
        existing.setPreferredCondition(updated.getPreferredCondition());
        return wishlistRepo.update(existing);
    }

    public void deleteItem(long studentId, long wishlistId) {
        Wishlist existing = wishlistRepo.findById(wishlistId)
                .orElseThrow(() -> new NotFoundException("Wishlist item not found."));
        if (existing.getStudentId() != studentId) {
            throw new UnauthorizedException("You can only remove your own wishlist items.");
        }
        wishlistRepo.delete(wishlistId);
    }
}
