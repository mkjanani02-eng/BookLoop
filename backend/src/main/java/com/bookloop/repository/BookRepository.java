package com.bookloop.repository;

import com.bookloop.config.DatabaseConfig;
import com.bookloop.model.Book;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

public class BookRepository {

    public List<Book> findAll() {
        List<Book> list = new ArrayList<>();
        String sql = baseSelect() + " ORDER BY b.created_at DESC, b.id DESC";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) list.add(mapBook(rs));
        } catch (SQLException e) {
            throw new IllegalStateException("Error loading books", e);
        }
        return list;
    }

    public List<Book> findByOwnerId(long ownerId) {
        List<Book> list = new ArrayList<>();
        String sql = baseSelect() + " WHERE b.owner_id = ? ORDER BY b.created_at DESC, b.id DESC";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, ownerId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) list.add(mapBook(rs));
            }
        } catch (SQLException e) {
            throw new IllegalStateException("Error loading owner books", e);
        }
        return list;
    }

    public Optional<Book> findById(long id) {
        String sql = baseSelect() + " WHERE b.id = ?";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) return Optional.of(mapBook(rs));
            }
        } catch (SQLException e) {
            throw new IllegalStateException("Error loading book", e);
        }
        return Optional.empty();
    }

    public boolean existsDuplicateForOwner(long ownerId, String title, String isbn) {
        String sql = """
                SELECT COUNT(*) FROM books
                WHERE owner_id = ? AND (LOWER(title) = LOWER(?) OR (? <> '' AND LOWER(isbn) = LOWER(?)))
                """;
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, ownerId);
            ps.setString(2, title);
            ps.setString(3, isbn == null ? "" : isbn);
            ps.setString(4, isbn == null ? "" : isbn);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) return rs.getInt(1) > 0;
            }
        } catch (SQLException e) {
            throw new IllegalStateException("Error checking duplicate listing", e);
        }
        return false;
    }

    public Book insert(Book book) {
        String sql = """
                INSERT INTO books (owner_id, title, author, isbn, subject, edition, description, cover_url, condition_score, available, is_demo)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """;
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            ps.setLong(1, book.getOwnerId());
            ps.setString(2, book.getTitle());
            ps.setString(3, book.getAuthor());
            ps.setString(4, book.getIsbn());
            ps.setString(5, book.getSubject());
            ps.setString(6, book.getEdition());
            ps.setString(7, book.getDescription());
            ps.setString(8, book.getCoverUrl());
            ps.setInt(9, book.getConditionScore());
            ps.setBoolean(10, book.isAvailable());
            ps.setBoolean(11, book.isDemo());
            ps.executeUpdate();
            try (ResultSet keys = ps.getGeneratedKeys()) {
                keys.next();
                return findById(keys.getLong(1)).orElseThrow();
            }
        } catch (SQLException e) {
            throw new IllegalStateException("Error inserting book", e);
        }
    }

    public Book update(Book book) {
        String sql = """
                UPDATE books
                SET title = ?, author = ?, isbn = ?, subject = ?, edition = ?, description = ?,
                    cover_url = ?, condition_score = ?, available = ?, updated_at = CURRENT_TIMESTAMP
                WHERE id = ?
                """;
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, book.getTitle());
            ps.setString(2, book.getAuthor());
            ps.setString(3, book.getIsbn());
            ps.setString(4, book.getSubject());
            ps.setString(5, book.getEdition());
            ps.setString(6, book.getDescription());
            ps.setString(7, book.getCoverUrl());
            ps.setInt(8, book.getConditionScore());
            ps.setBoolean(9, book.isAvailable());
            ps.setLong(10, book.getId());
            ps.executeUpdate();
            return findById(book.getId()).orElseThrow();
        } catch (SQLException e) {
            throw new IllegalStateException("Error updating book", e);
        }
    }

    public void setAvailability(Connection conn, long bookId, boolean available) throws SQLException {
        String sql = "UPDATE books SET available = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setBoolean(1, available);
            ps.setLong(2, bookId);
            ps.executeUpdate();
        }
    }

    public void delete(long id) {
        String sql = "DELETE FROM books WHERE id = ?";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, id);
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new IllegalStateException("Error deleting book", e);
        }
    }

    public int countAll() {
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement ps = conn.prepareStatement("SELECT COUNT(*) FROM books");
             ResultSet rs = ps.executeQuery()) {
            if (rs.next()) return rs.getInt(1);
        } catch (SQLException e) {
            throw new IllegalStateException("Error counting books", e);
        }
        return 0;
    }

    private String baseSelect() {
        return """
               SELECT b.*, u.full_name AS owner_name, s.department AS owner_dept, s.student_id AS owner_sid
               FROM books b
               JOIN users u ON b.owner_id = u.id
               JOIN students s ON b.owner_id = s.user_id
               """;
    }

    private Book mapBook(ResultSet rs) throws SQLException {
        Book b = new Book();
        b.setId(rs.getLong("id"));
        b.setOwnerId(rs.getLong("owner_id"));
        b.setOwnerName(rs.getString("owner_name"));
        b.setOwnerDepartment(rs.getString("owner_dept"));
        b.setOwnerStudentId(rs.getString("owner_sid"));
        b.setTitle(rs.getString("title"));
        b.setAuthor(rs.getString("author"));
        b.setIsbn(rs.getString("isbn") == null ? "" : rs.getString("isbn"));
        b.setSubject(rs.getString("subject"));
        b.setEdition(rs.getString("edition") == null ? "" : rs.getString("edition"));
        b.setDescription(rs.getString("description") == null ? "" : rs.getString("description"));
        b.setCoverUrl(rs.getString("cover_url") == null ? "" : rs.getString("cover_url"));
        b.setConditionScore(rs.getInt("condition_score"));
        b.setAvailable(rs.getBoolean("available"));
        b.setDemo(rs.getBoolean("is_demo"));
        b.setCreatedAt(rs.getTimestamp("created_at").toInstant().toString());
        b.setUpdatedAt(rs.getTimestamp("updated_at").toInstant().toString());
        return b;
    }
}
