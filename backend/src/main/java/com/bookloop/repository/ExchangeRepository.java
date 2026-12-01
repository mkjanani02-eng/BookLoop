package com.bookloop.repository;

import com.bookloop.config.DatabaseConfig;
import com.bookloop.model.Exchange;
import com.bookloop.model.ExchangeParticipant;
import com.bookloop.model.ExchangeRequest;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

public class ExchangeRepository {

    public ExchangeRequest insertRequest(ExchangeRequest req) {
        String sql = """
                INSERT INTO exchange_requests
                (requester_id, owner_id, offered_book_id, requested_book_id, credit_difference, message, status)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """;
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            ps.setLong(1, req.getRequesterId());
            ps.setLong(2, req.getOwnerId());
            ps.setLong(3, req.getOfferedBookId());
            ps.setLong(4, req.getRequestedBookId());
            ps.setInt(5, req.getCreditDifference());
            ps.setString(6, req.getMessage());
            ps.setString(7, req.getStatus());
            ps.executeUpdate();
            try (ResultSet keys = ps.getGeneratedKeys()) {
                keys.next();
                return findRequestById(keys.getLong(1)).orElseThrow();
            }
        } catch (SQLException e) {
            throw new IllegalStateException("Error creating exchange request", e);
        }
    }

    public boolean existsActiveDuplicateRequest(long requesterId, long offeredBookId, long requestedBookId) {
        String sql = """
                SELECT COUNT(*) FROM exchange_requests
                WHERE requester_id = ? AND offered_book_id = ? AND requested_book_id = ?
                AND status IN ('PENDING', 'ACCEPTED')
                """;
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, requesterId);
            ps.setLong(2, offeredBookId);
            ps.setLong(3, requestedBookId);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) return rs.getInt(1) > 0;
            }
        } catch (SQLException e) {
            throw new IllegalStateException("Error checking duplicate request", e);
        }
        return false;
    }

    public Optional<ExchangeRequest> findRequestById(long id) {
        String sql = baseRequestSelect() + " WHERE er.id = ?";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) return Optional.of(mapRequest(rs));
            }
        } catch (SQLException e) {
            throw new IllegalStateException("Error finding request", e);
        }
        return Optional.empty();
    }

    public List<ExchangeRequest> findRequestsForUser(long userId) {
        List<ExchangeRequest> list = new ArrayList<>();
        String sql = baseRequestSelect() + " WHERE er.requester_id = ? OR er.owner_id = ? ORDER BY er.created_at DESC, er.id DESC";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, userId);
            ps.setLong(2, userId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) list.add(mapRequest(rs));
            }
        } catch (SQLException e) {
            throw new IllegalStateException("Error loading requests", e);
        }
        return list;
    }

    public List<ExchangeRequest> findAllRequests() {
        List<ExchangeRequest> list = new ArrayList<>();
        String sql = baseRequestSelect() + " ORDER BY er.created_at DESC, er.id DESC";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) list.add(mapRequest(rs));
        } catch (SQLException e) {
            throw new IllegalStateException("Error loading all requests", e);
        }
        return list;
    }

    public void updateRequestStatus(Connection conn, long requestId, String status) throws SQLException {
        String sql = "UPDATE exchange_requests SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, status);
            ps.setLong(2, requestId);
            ps.executeUpdate();
        }
    }

    public Exchange saveExchangeCycle(Exchange ex) {
        String insertEx = "INSERT INTO exchanges (exchange_code, exchange_type, status, total_credit_balance, is_demo) VALUES (?, ?, ?, ?, ?)";
        String insertPart = """
                INSERT INTO exchange_participants
                (exchange_id, student_id, from_student_id, gives_book_id, receives_book_id, credit_adjustment, confirmed)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """;
        try (Connection conn = DatabaseConfig.getConnection()) {
            conn.setAutoCommit(false);
            try {
                long exId;
                try (PreparedStatement ps = conn.prepareStatement(insertEx, Statement.RETURN_GENERATED_KEYS)) {
                    ps.setString(1, ex.getExchangeCode());
                    ps.setString(2, ex.getExchangeType());
                    ps.setString(3, ex.getStatus());
                    ps.setInt(4, ex.getTotalCreditBalance());
                    ps.setBoolean(5, ex.isDemo());
                    ps.executeUpdate();
                    try (ResultSet keys = ps.getGeneratedKeys()) {
                        keys.next();
                        exId = keys.getLong(1);
                    }
                }
                for (ExchangeParticipant p : ex.getParticipants()) {
                    try (PreparedStatement ps = conn.prepareStatement(insertPart)) {
                        ps.setLong(1, exId);
                        ps.setLong(2, p.getStudentId());
                        ps.setLong(3, p.getFromStudentId());
                        ps.setLong(4, p.getGivesBookId());
                        ps.setLong(5, p.getReceivesBookId());
                        ps.setInt(6, p.getCreditAdjustment());
                        ps.setBoolean(7, p.isConfirmed());
                        ps.executeUpdate();
                    }
                }
                conn.commit();
                return findExchangeById(exId).orElseThrow();
            } catch (SQLException e) {
                conn.rollback();
                throw e;
            }
        } catch (SQLException e) {
            throw new IllegalStateException("Error saving exchange cycle", e);
        }
    }

    public void deleteActiveProposals() {
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement ps = conn.prepareStatement("DELETE FROM exchanges WHERE status IN ('PROPOSED', 'PARTIALLY_CONFIRMED')")) {
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new IllegalStateException("Error clearing old proposals", e);
        }
    }

    public List<Exchange> findAllExchanges() {
        List<Exchange> list = new ArrayList<>();
        String sql = "SELECT * FROM exchanges ORDER BY created_at DESC, id DESC";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                Exchange ex = mapExchange(rs);
                ex.setParticipants(findParticipants(conn, ex.getId()));
                list.add(ex);
            }
        } catch (SQLException e) {
            throw new IllegalStateException("Error listing exchanges", e);
        }
        return list;
    }

    public Optional<Exchange> findExchangeById(long id) {
        String sql = "SELECT * FROM exchanges WHERE id = ?";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    Exchange ex = mapExchange(rs);
                    ex.setParticipants(findParticipants(conn, ex.getId()));
                    return Optional.of(ex);
                }
            }
        } catch (SQLException e) {
            throw new IllegalStateException("Error finding exchange", e);
        }
        return Optional.empty();
    }

    public void markParticipantConfirmed(Connection conn, long exchangeId, long studentId) throws SQLException {
        String sql = "UPDATE exchange_participants SET confirmed = TRUE WHERE exchange_id = ? AND student_id = ?";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, exchangeId);
            ps.setLong(2, studentId);
            ps.executeUpdate();
        }
    }

    public void updateExchangeStatus(Connection conn, long exchangeId, String status, boolean completed) throws SQLException {
        String sql = completed
                ? "UPDATE exchanges SET status = ?, completed_at = CURRENT_TIMESTAMP WHERE id = ?"
                : "UPDATE exchanges SET status = ? WHERE id = ?";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, status);
            ps.setLong(2, exchangeId);
            ps.executeUpdate();
        }
    }

    public int countCompletedExchanges() {
        String sql = "SELECT (SELECT COUNT(*) FROM exchanges WHERE status = 'COMPLETED') + (SELECT COUNT(*) FROM exchange_requests WHERE status = 'COMPLETED')";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            if (rs.next()) return rs.getInt(1);
        } catch (SQLException e) {
            throw new IllegalStateException("Error counting completed exchanges", e);
        }
        return 0;
    }

    public int countSmartMatchesFound() {
        String sql = "SELECT COUNT(*) FROM exchanges WHERE status <> 'REJECTED'";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            if (rs.next()) return rs.getInt(1);
        } catch (SQLException e) {
            throw new IllegalStateException("Error counting smart matches", e);
        }
        return 0;
    }

    private List<ExchangeParticipant> findParticipants(Connection conn, long exchangeId) throws SQLException {
        List<ExchangeParticipant> list = new ArrayList<>();
        String sql = """
                SELECT ep.*, u1.full_name AS student_name, s1.department AS student_dept,
                       u2.full_name AS from_name,
                       b1.title AS gives_title, b1.condition_score AS gives_cond,
                       b2.title AS receives_title, b2.condition_score AS receives_cond
                FROM exchange_participants ep
                JOIN users u1 ON ep.student_id = u1.id
                JOIN students s1 ON ep.student_id = s1.user_id
                JOIN users u2 ON ep.from_student_id = u2.id
                JOIN books b1 ON ep.gives_book_id = b1.id
                JOIN books b2 ON ep.receives_book_id = b2.id
                WHERE ep.exchange_id = ?
                ORDER BY ep.id ASC
                """;
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, exchangeId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    ExchangeParticipant p = new ExchangeParticipant();
                    p.setId(rs.getLong("id"));
                    p.setExchangeId(rs.getLong("exchange_id"));
                    p.setStudentId(rs.getLong("student_id"));
                    p.setStudentName(rs.getString("student_name"));
                    p.setStudentDepartment(rs.getString("student_dept"));
                    p.setFromStudentId(rs.getLong("from_student_id"));
                    p.setFromStudentName(rs.getString("from_name"));
                    p.setGivesBookId(rs.getLong("gives_book_id"));
                    p.setGivesBookTitle(rs.getString("gives_title"));
                    p.setGivesCondition(rs.getInt("gives_cond"));
                    p.setReceivesBookId(rs.getLong("receives_book_id"));
                    p.setReceivesBookTitle(rs.getString("receives_title"));
                    p.setReceivesCondition(rs.getInt("receives_cond"));
                    p.setCreditAdjustment(rs.getInt("credit_adjustment"));
                    p.setConfirmed(rs.getBoolean("confirmed"));
                    list.add(p);
                }
            }
        }
        return list;
    }

    private Exchange mapExchange(ResultSet rs) throws SQLException {
        Exchange ex = new Exchange();
        ex.setId(rs.getLong("id"));
        ex.setExchangeCode(rs.getString("exchange_code"));
        ex.setExchangeType(rs.getString("exchange_type"));
        ex.setStatus(rs.getString("status"));
        ex.setTotalCreditBalance(rs.getInt("total_credit_balance"));
        ex.setDemo(rs.getBoolean("is_demo"));
        ex.setCreatedAt(rs.getTimestamp("created_at").toInstant().toString());
        Timestamp comp = rs.getTimestamp("completed_at");
        ex.setCompletedAt(comp == null ? null : comp.toInstant().toString());
        return ex;
    }

    private String baseRequestSelect() {
        return """
               SELECT er.*,
                      u1.full_name AS req_name, s1.department AS req_dept,
                      u2.full_name AS own_name, s2.department AS own_dept,
                      b1.title AS off_title, b1.condition_score AS off_cond,
                      b2.title AS req_title, b2.condition_score AS req_cond
               FROM exchange_requests er
               JOIN users u1 ON er.requester_id = u1.id
               JOIN students s1 ON er.requester_id = s1.user_id
               JOIN users u2 ON er.owner_id = u2.id
               JOIN students s2 ON er.owner_id = s2.user_id
               JOIN books b1 ON er.offered_book_id = b1.id
               JOIN books b2 ON er.requested_book_id = b2.id
               """;
    }

    private ExchangeRequest mapRequest(ResultSet rs) throws SQLException {
        ExchangeRequest er = new ExchangeRequest();
        er.setId(rs.getLong("id"));
        er.setRequesterId(rs.getLong("requester_id"));
        er.setRequesterName(rs.getString("req_name"));
        er.setRequesterDepartment(rs.getString("req_dept"));
        er.setOwnerId(rs.getLong("owner_id"));
        er.setOwnerName(rs.getString("own_name"));
        er.setOwnerDepartment(rs.getString("own_dept"));
        er.setOfferedBookId(rs.getLong("offered_book_id"));
        er.setOfferedBookTitle(rs.getString("off_title"));
        er.setOfferedBookCondition(rs.getInt("off_cond"));
        er.setRequestedBookId(rs.getLong("requested_book_id"));
        er.setRequestedBookTitle(rs.getString("req_title"));
        er.setRequestedBookCondition(rs.getInt("req_cond"));
        er.setCreditDifference(rs.getInt("credit_difference"));
        er.setMessage(rs.getString("message") == null ? "" : rs.getString("message"));
        er.setStatus(rs.getString("status"));
        er.setCreatedAt(rs.getTimestamp("created_at").toInstant().toString());
        er.setUpdatedAt(rs.getTimestamp("updated_at").toInstant().toString());
        return er;
    }
}
