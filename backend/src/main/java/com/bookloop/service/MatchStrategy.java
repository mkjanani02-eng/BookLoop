package com.bookloop.service;

import com.bookloop.matching.SmartMatchEngine.MatchReport;
import com.bookloop.model.Book;
import com.bookloop.model.Student;
import com.bookloop.model.Wishlist;

import java.util.List;

/**
 * Strategy interface for discovering multi-way book exchange cycles.
 */
public interface MatchStrategy {
    MatchReport discoverExchanges(List<Student> students, List<Book> availableBooks, List<Wishlist> wishlists);
}
