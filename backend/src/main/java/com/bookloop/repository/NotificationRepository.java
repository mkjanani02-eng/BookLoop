package com.bookloop.repository;

import com.bookloop.config.DatabaseConfig;
import com.bookloop.model.Notification;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class NotificationRepository {

    public void create(long studentId, String type, String title, String message, String relatedLink) {
        String sql = "INSERT INTO notifications (student_id, type, title, message, related_link) VALUES (?, ?, ?, ?, ?)";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, studentId);
            ps.setString(2, type);
            ps.setString(3, title);
            ps.setString(4, message);
            ps.setString(5, relatedLink);
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new IllegalStateException("Error creating notification", e);
        }
    }

    public void create(Connection conn, long studentId, String type, String title, String message, String relatedLink) throws SQLException {
        String sql = "INSERT INTO notifications (student_id, type, title, message, related_link) VALUES (?, ?, ?, ?, ?)";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, studentId);
            ps.setString(2, type);
            ps.setString(3, title);
            ps.setString(4, message);
            ps.setString(5, relatedLink);
            ps.executeUpdate();
        }
    }

    public List<Notification> findByStudentId(long studentId) {
        List<Notification> list = new ArrayList<>();
        String sql = "SELECT * FROM notifications WHERE student_id = ? ORDER BY created_at DESC, id DESC";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, studentId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    Notification n = new Notification();
                    n.setId(rs.getLong("id"));
                    n.setStudentId(rs.getLong("student_id"));
                    n.setType(rs.getString("type"));
                    n.setTitle(rs.getString("title"));
                    n.setMessage(rs.getString("message"));
                    n.setRead(rs.getBoolean("is_read"));
                    n.setRelatedLink(rs.getString("related_link") == null ? "" : rs.getString("related_link"));
                    n.setCreatedAt(rs.getTimestamp("created_at").toInstant().toString());
                    list.add(n);
                }
            }
        } catch (SQLException e) {
            throw new IllegalStateException("Error loading notifications", e);
        }
        return list;
    }

    public void markRead(long notificationId, long studentId) {
        String sql = "UPDATE notifications SET is_read = TRUE WHERE id = ? AND student_id = ?";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, notificationId);
            ps.setLong(2, studentId);
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new IllegalStateException("Error marking notification read", e);
        }
    }

    public void markAllRead(long studentId) {
        String sql = "UPDATE notifications SET is_read = TRUE WHERE student_id = ?";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, studentId);
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new IllegalStateException("Error marking notifications read", e);
        }
    }
}
