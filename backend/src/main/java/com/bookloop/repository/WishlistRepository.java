package com.bookloop.repository;

import com.bookloop.config.DatabaseConfig;
import com.bookloop.model.Wishlist;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

public class WishlistRepository {

    public List<Wishlist> findByStudentId(long studentId) {
        List<Wishlist> list = new ArrayList<>();
        String sql = """
                SELECT w.*, u.full_name AS student_name
                FROM wishlist w
                JOIN users u ON w.student_id = u.id
                WHERE w.student_id = ?
                ORDER BY w.created_at DESC, w.id DESC
                """;
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, studentId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) list.add(map(rs));
            }
        } catch (SQLException e) {
            throw new IllegalStateException("Error loading wishlist", e);
        }
        return list;
    }

    public List<Wishlist> findAll() {
        List<Wishlist> list = new ArrayList<>();
        String sql = """
                SELECT w.*, u.full_name AS student_name
                FROM wishlist w
                JOIN users u ON w.student_id = u.id
                ORDER BY w.id ASC
                """;
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) list.add(map(rs));
        } catch (SQLException e) {
            throw new IllegalStateException("Error loading all wishlists", e);
        }
        return list;
    }

    public Optional<Wishlist> findById(long id) {
        String sql = """
                SELECT w.*, u.full_name AS student_name
                FROM wishlist w
                JOIN users u ON w.student_id = u.id
                WHERE w.id = ?
                """;
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) return Optional.of(map(rs));
            }
        } catch (SQLException e) {
            throw new IllegalStateException("Error loading wishlist item", e);
        }
        return Optional.empty();
    }

    public Wishlist insert(Wishlist item) {
        String sql = """
                INSERT INTO wishlist (student_id, title, author, subject, isbn, preferred_condition)
                VALUES (?, ?, ?, ?, ?, ?)
                """;
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            ps.setLong(1, item.getStudentId());
            ps.setString(2, item.getTitle());
            ps.setString(3, item.getAuthor());
            ps.setString(4, item.getSubject());
            ps.setString(5, item.getIsbn());
            if (item.getPreferredCondition() == null) {
                ps.setNull(6, Types.INTEGER);
            } else {
                ps.setInt(6, item.getPreferredCondition());
            }
            ps.executeUpdate();
            try (ResultSet keys = ps.getGeneratedKeys()) {
                keys.next();
                return findById(keys.getLong(1)).orElseThrow();
            }
        } catch (SQLException e) {
            throw new IllegalStateException("Error saving wishlist item", e);
        }
    }

    public Wishlist update(Wishlist item) {
        String sql = """
                UPDATE wishlist
                SET title = ?, author = ?, subject = ?, isbn = ?, preferred_condition = ?, updated_at = CURRENT_TIMESTAMP
                WHERE id = ?
                """;
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, item.getTitle());
            ps.setString(2, item.getAuthor());
            ps.setString(3, item.getSubject());
            ps.setString(4, item.getIsbn());
            if (item.getPreferredCondition() == null) {
                ps.setNull(5, Types.INTEGER);
            } else {
                ps.setInt(5, item.getPreferredCondition());
            }
            ps.setLong(6, item.getId());
            ps.executeUpdate();
            return findById(item.getId()).orElseThrow();
        } catch (SQLException e) {
            throw new IllegalStateException("Error updating wishlist item", e);
        }
    }

    public void delete(long id) {
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement ps = conn.prepareStatement("DELETE FROM wishlist WHERE id = ?")) {
            ps.setLong(1, id);
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new IllegalStateException("Error deleting wishlist item", e);
        }
    }

    private Wishlist map(ResultSet rs) throws SQLException {
        Wishlist w = new Wishlist();
        w.setId(rs.getLong("id"));
        w.setStudentId(rs.getLong("student_id"));
        w.setStudentName(rs.getString("student_name"));
        w.setTitle(rs.getString("title"));
        w.setAuthor(rs.getString("author") == null ? "" : rs.getString("author"));
        w.setSubject(rs.getString("subject") == null ? "" : rs.getString("subject"));
        w.setIsbn(rs.getString("isbn") == null ? "" : rs.getString("isbn"));
        int pref = rs.getInt("preferred_condition");
        w.setPreferredCondition(rs.wasNull() ? null : pref);
        w.setCreatedAt(rs.getTimestamp("created_at").toInstant().toString());
        return w;
    }
}
