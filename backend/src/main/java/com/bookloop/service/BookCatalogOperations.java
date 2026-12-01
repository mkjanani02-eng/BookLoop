package com.bookloop.service;

import com.bookloop.model.Book;
import java.util.List;

/**
 * Abstraction interface for Book Catalog operations.
 * Demonstrates OOP Abstraction and Method Overloading (Polymorphism).
 */
public interface BookCatalogOperations {
    Book addBook(long ownerId, Book book);
    Book updateBook(long requesterId, long bookId, Book updated);
    void deleteBook(long requesterId, boolean isAdmin, long bookId);
    List<Book> searchBooks(String query);
    List<Book> searchBooks(String subject, int minCondition);
    List<Book> searchBooksByIsbn(String isbn);
}
