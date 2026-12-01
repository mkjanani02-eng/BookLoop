package com.bookloop.repository;

import com.bookloop.config.DatabaseConfig;
import com.bookloop.model.AdminUser;
import com.bookloop.model.Student;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

public class UserRepository {

    public Optional<Student> findByEmail(String email) {
        String sql = baseSelectSql() + " WHERE LOWER(u.email) = LOWER(?)";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, email);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) return Optional.of(mapStudent(rs));
            }
        } catch (SQLException e) {
            throw new IllegalStateException("Error querying user by email", e);
        }
        return Optional.empty();
    }

    public Optional<Student> findById(long id) {
        String sql = baseSelectSql() + " WHERE u.id = ?";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) return Optional.of(mapStudent(rs));
            }
        } catch (SQLException e) {
            throw new IllegalStateException("Error querying user by id", e);
        }
        return Optional.empty();
    }

    public boolean existsByEmailOrStudentId(String email, String studentId) {
        String sql = "SELECT COUNT(*) FROM users u LEFT JOIN students s ON u.id = s.user_id " +
                "WHERE LOWER(u.email) = LOWER(?) OR LOWER(s.student_id) = LOWER(?)";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, email);
            ps.setString(2, studentId);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) return rs.getInt(1) > 0;
            }
        } catch (SQLException e) {
            throw new IllegalStateException("Error checking duplicate user", e);
        }
        return false;
    }

    public Student createStudent(Student student) {
        String insertUser = "INSERT INTO users (full_name, email, password_hash, role, is_demo) VALUES (?, ?, ?, ?, ?)";
        String insertStudent = "INSERT INTO students (user_id, student_id, department, year_of_study, completed_exchanges) VALUES (?, ?, ?, ?, 0)";
        String insertCredit = "INSERT INTO book_credits (student_id, balance, credits_earned, credits_used) VALUES (?, 0, 0, 0)";

        try (Connection conn = DatabaseConfig.getConnection()) {
            conn.setAutoCommit(false);
            try {
                long userId;
                try (PreparedStatement ps = conn.prepareStatement(insertUser, Statement.RETURN_GENERATED_KEYS)) {
                    ps.setString(1, student.getFullName());
                    ps.setString(2, student.getEmail());
                    ps.setString(3, student.getPasswordHash());
                    ps.setString(4, student.getRole());
                    ps.setBoolean(5, student.isDemo());
                    ps.executeUpdate();
                    try (ResultSet keys = ps.getGeneratedKeys()) {
                        keys.next();
                        userId = keys.getLong(1);
                    }
                }
                try (PreparedStatement ps = conn.prepareStatement(insertStudent)) {
                    ps.setLong(1, userId);
                    ps.setString(2, student.getStudentId());
                    ps.setString(3, student.getDepartment());
                    ps.setString(4, student.getYearOfStudy());
                    ps.executeUpdate();
                }
                try (PreparedStatement ps = conn.prepareStatement(insertCredit)) {
                    ps.setLong(1, userId);
                    ps.executeUpdate();
                }
                conn.commit();
                return findById(userId).orElseThrow();
            } catch (SQLException e) {
                conn.rollback();
                throw e;
            }
        } catch (SQLException e) {
            throw new IllegalStateException("Error creating student", e);
        }
    }

    public Student updateProfile(long userId, String fullName, String department, String yearOfStudy) {
        String sql1 = "UPDATE users SET full_name = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?";
        String sql2 = "UPDATE students SET department = ?, year_of_study = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?";
        try (Connection conn = DatabaseConfig.getConnection()) {
            conn.setAutoCommit(false);
            try (PreparedStatement p1 = conn.prepareStatement(sql1);
                 PreparedStatement p2 = conn.prepareStatement(sql2)) {
                p1.setString(1, fullName);
                p1.setLong(2, userId);
                p1.executeUpdate();
                p2.setString(1, department);
                p2.setString(2, yearOfStudy);
                p2.setLong(3, userId);
                p2.executeUpdate();
                conn.commit();
            } catch (SQLException e) {
                conn.rollback();
                throw e;
            }
        } catch (SQLException e) {
            throw new IllegalStateException("Error updating profile", e);
        }
        return findById(userId).orElseThrow();
    }

    public void incrementCompletedExchanges(Connection conn, long userId) throws SQLException {
        String sql = "UPDATE students SET completed_exchanges = completed_exchanges + 1, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, userId);
            ps.executeUpdate();
        }
    }

    public List<Student> findAllStudents() {
        List<Student> list = new ArrayList<>();
        String sql = baseSelectSql() + " ORDER BY u.id ASC";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) list.add(mapStudent(rs));
        } catch (SQLException e) {
            throw new IllegalStateException("Error listing students", e);
        }
        return list;
    }

    public int countActiveStudents() {
        String sql = "SELECT COUNT(*) FROM users WHERE role = 'STUDENT'";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            if (rs.next()) return rs.getInt(1);
        } catch (SQLException e) {
            throw new IllegalStateException("Error counting students", e);
        }
        return 0;
    }

    private String baseSelectSql() {
        return """
               SELECT u.id, u.full_name, u.email, u.password_hash, u.role, u.is_demo, u.created_at,
                      s.student_id, s.department, s.year_of_study, s.completed_exchanges,
                      COALESCE(bc.balance, 0) AS credit_balance,
                      COALESCE(bc.credits_earned, 0) AS credits_earned,
                      COALESCE(bc.credits_used, 0) AS credits_used,
                      (SELECT COUNT(*) FROM books b WHERE b.owner_id = u.id) AS total_books
               FROM users u
               JOIN students s ON u.id = s.user_id
               LEFT JOIN book_credits bc ON u.id = bc.student_id
               """;
    }

    private Student mapStudent(ResultSet rs) throws SQLException {
        String role = rs.getString("role");
        Student s = "ADMIN".equalsIgnoreCase(role) ? new AdminUser() : new Student();
        s.setId(rs.getLong("id"));
        s.setFullName(rs.getString("full_name"));
        s.setEmail(rs.getString("email"));
        s.setPasswordHash(rs.getString("password_hash"));
        s.setRole(role);
        s.setDemo(rs.getBoolean("is_demo"));
        s.setCreatedAt(rs.getTimestamp("created_at").toInstant().toString());
        s.setStudentId(rs.getString("student_id"));
        s.setDepartment(rs.getString("department"));
        s.setYearOfStudy(rs.getString("year_of_study"));
        s.setCompletedExchanges(rs.getInt("completed_exchanges"));
        s.setCreditBalance(rs.getInt("credit_balance"));
        s.setCreditsEarned(rs.getInt("credits_earned"));
        s.setCreditsUsed(rs.getInt("credits_used"));
        s.setTotalBooksListed(rs.getInt("total_books"));
        return s;
    }
}
