package com.bookloop.repository;

import com.bookloop.config.DatabaseConfig;
import com.bookloop.model.BookCredit;
import com.bookloop.model.CreditTransaction;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class CreditRepository {

    public BookCredit findByStudentId(long studentId) {
        String sql = "SELECT * FROM book_credits WHERE student_id = ?";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, studentId);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    BookCredit bc = new BookCredit();
                    bc.setStudentId(rs.getLong("student_id"));
                    bc.setBalance(rs.getInt("balance"));
                    bc.setCreditsEarned(rs.getInt("credits_earned"));
                    bc.setCreditsUsed(rs.getInt("credits_used"));
                    return bc;
                }
            }
        } catch (SQLException e) {
            throw new IllegalStateException("Error loading credit balance", e);
        }
        BookCredit empty = new BookCredit();
        empty.setStudentId(studentId);
        return empty;
    }

    public List<CreditTransaction> findTransactionsByStudentId(long studentId) {
        List<CreditTransaction> list = new ArrayList<>();
        String sql = """
                SELECT ct.*, u.full_name AS student_name
                FROM credit_transactions ct
                JOIN users u ON ct.student_id = u.id
                WHERE ct.student_id = ?
                ORDER BY ct.created_at DESC, ct.id DESC
                """;
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, studentId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    CreditTransaction ct = new CreditTransaction();
                    ct.setId(rs.getLong("id"));
                    ct.setStudentId(rs.getLong("student_id"));
                    ct.setStudentName(rs.getString("student_name"));
                    long exId = rs.getLong("exchange_id");
                    ct.setExchangeId(rs.wasNull() ? null : exId);
                    ct.setExchangeCode(rs.getString("exchange_code"));
                    ct.setAmount(rs.getInt("amount"));
                    ct.setReason(rs.getString("reason"));
                    ct.setBookGivenTitle(rs.getString("book_given_title"));
                    ct.setBookReceivedTitle(rs.getString("book_received_title"));
                    ct.setCreatedAt(rs.getTimestamp("created_at").toInstant().toString());
                    list.add(ct);
                }
            }
        } catch (SQLException e) {
            throw new IllegalStateException("Error loading credit transactions", e);
        }
        return list;
    }

    public void applyCreditAdjustment(
            Connection conn,
            long studentId,
            Long exchangeId,
            String exchangeCode,
            int amount,
            String reason,
            String bookGivenTitle,
            String bookReceivedTitle) throws SQLException {
        int earned = amount > 0 ? amount : 0;
        int used = amount < 0 ? Math.abs(amount) : 0;

        String updateSql = """
                UPDATE book_credits
                SET balance = balance + ?, credits_earned = credits_earned + ?, credits_used = credits_used + ?,
                    updated_at = CURRENT_TIMESTAMP
                WHERE student_id = ?
                """;
        try (PreparedStatement ps = conn.prepareStatement(updateSql)) {
            ps.setInt(1, amount);
            ps.setInt(2, earned);
            ps.setInt(3, used);
            ps.setLong(4, studentId);
            ps.executeUpdate();
        }

        String insertTx = """
                INSERT INTO credit_transactions
                (student_id, exchange_id, exchange_code, amount, reason, book_given_title, book_received_title)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """;
        try (PreparedStatement ps = conn.prepareStatement(insertTx)) {
            ps.setLong(1, studentId);
            if (exchangeId == null) ps.setNull(2, Types.BIGINT);
            else ps.setLong(2, exchangeId);
            ps.setString(3, exchangeCode);
            ps.setInt(4, amount);
            ps.setString(5, reason);
            ps.setString(6, bookGivenTitle);
            ps.setString(7, bookReceivedTitle);
            ps.executeUpdate();
        }
    }
}
