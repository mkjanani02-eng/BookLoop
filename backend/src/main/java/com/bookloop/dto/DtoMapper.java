package com.bookloop.dto;

import com.bookloop.model.*;

import java.util.*;

/**
 * Converts domain entities to clean JSON-ready Maps without exposing password hashes.
 */
public final class DtoMapper {
    private DtoMapper() {}

    public static Map<String, Object> toStudentDto(Student s) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", s.getId());
        map.put("fullName", s.getFullName());
        map.put("email", s.getEmail());
        map.put("studentId", s.getStudentId());
        map.put("department", s.getDepartment());
        map.put("yearOfStudy", s.getYearOfStudy());
        map.put("role", s.getRole());
        map.put("creditBalance", s.getCreditBalance());
        map.put("creditsEarned", s.getCreditsEarned());
        map.put("creditsUsed", s.getCreditsUsed());
        map.put("isDemo", s.isDemo());
        map.put("totalBooksListed", s.getTotalBooksListed());
        map.put("completedExchanges", s.getCompletedExchanges());
        map.put("createdAt", s.getCreatedAt());
        return map;
    }

    public static Map<String, Object> toBookDto(Book b) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", b.getId());
        map.put("title", b.getTitle());
        map.put("author", b.getAuthor());
        map.put("isbn", b.getIsbn());
        map.put("subject", b.getSubject());
        map.put("edition", b.getEdition());
        map.put("description", b.getDescription());
        map.put("coverUrl", b.getCoverUrl());
        map.put("conditionScore", b.getConditionScore());
        map.put("conditionLabel", b.getConditionLabel());
        map.put("available", b.isAvailable());
        map.put("ownerId", b.getOwnerId());
        map.put("ownerName", b.getOwnerName());
        map.put("ownerDepartment", b.getOwnerDepartment());
        map.put("ownerStudentId", b.getOwnerStudentId());
        map.put("isDemo", b.isDemo());
        map.put("createdAt", b.getCreatedAt());
        map.put("updatedAt", b.getUpdatedAt());
        return map;
    }

    public static Map<String, Object> toWishlistDto(Wishlist w, List<Book> matchingBooks) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", w.getId());
        map.put("studentId", w.getStudentId());
        map.put("studentName", w.getStudentName());
        map.put("title", w.getTitle());
        map.put("author", w.getAuthor());
        map.put("subject", w.getSubject());
        map.put("isbn", w.getIsbn());
        map.put("preferredCondition", w.getPreferredCondition());
        map.put("matchingBooks", matchingBooks.stream().map(DtoMapper::toBookDto).toList());
        map.put("createdAt", w.getCreatedAt());
        return map;
    }

    public static Map<String, Object> toRequestDto(ExchangeRequest r) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", r.getId());
        map.put("requesterId", r.getRequesterId());
        map.put("requesterName", r.getRequesterName());
        map.put("requesterDepartment", r.getRequesterDepartment());
        map.put("ownerId", r.getOwnerId());
        map.put("ownerName", r.getOwnerName());
        map.put("ownerDepartment", r.getOwnerDepartment());
        map.put("offeredBookId", r.getOfferedBookId());
        map.put("offeredBookTitle", r.getOfferedBookTitle());
        map.put("offeredBookCondition", r.getOfferedBookCondition());
        map.put("requestedBookId", r.getRequestedBookId());
        map.put("requestedBookTitle", r.getRequestedBookTitle());
        map.put("requestedBookCondition", r.getRequestedBookCondition());
        map.put("creditDifference", r.getCreditDifference());
        map.put("message", r.getMessage());
        map.put("status", r.getStatus());
        map.put("createdAt", r.getCreatedAt());
        map.put("updatedAt", r.getUpdatedAt());
        return map;
    }

    public static Map<String, Object> toExchangeDto(Exchange ex) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", ex.getId());
        map.put("exchangeCode", ex.getExchangeCode());
        map.put("exchangeType", ex.getExchangeType());
        map.put("status", ex.getStatus());
        map.put("totalCreditBalance", ex.getTotalCreditBalance());
        map.put("createdAt", ex.getCreatedAt());
        map.put("completedAt", ex.getCompletedAt());
        List<Map<String, Object>> parts = new ArrayList<>();
        for (ExchangeParticipant p : ex.getParticipants()) {
            Map<String, Object> pm = new LinkedHashMap<>();
            pm.put("studentId", p.getStudentId());
            pm.put("studentName", p.getStudentName());
            pm.put("studentDepartment", p.getStudentDepartment());
            pm.put("givesBookId", p.getGivesBookId());
            pm.put("givesBookTitle", p.getGivesBookTitle());
            pm.put("givesCondition", p.getGivesCondition());
            pm.put("receivesBookId", p.getReceivesBookId());
            pm.put("receivesBookTitle", p.getReceivesBookTitle());
            pm.put("receivesCondition", p.getReceivesCondition());
            pm.put("fromStudentId", p.getFromStudentId());
            pm.put("fromStudentName", p.getFromStudentName());
            pm.put("creditAdjustment", p.getCreditAdjustment());
            pm.put("confirmed", p.isConfirmed());
            parts.add(pm);
        }
        map.put("participants", parts);
        return map;
    }

    public static Map<String, Object> toCreditTransactionDto(CreditTransaction ct) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", ct.getId());
        map.put("studentId", ct.getStudentId());
        map.put("studentName", ct.getStudentName());
        map.put("exchangeId", ct.getExchangeId());
        map.put("exchangeCode", ct.getExchangeCode());
        map.put("amount", ct.getAmount());
        map.put("reason", ct.getReason());
        map.put("bookGivenTitle", ct.getBookGivenTitle());
        map.put("bookReceivedTitle", ct.getBookReceivedTitle());
        map.put("createdAt", ct.getCreatedAt());
        return map;
    }

    public static Map<String, Object> toNotificationDto(Notification n) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", n.getId());
        map.put("studentId", n.getStudentId());
        map.put("type", n.getType());
        map.put("title", n.getTitle());
        map.put("message", n.getMessage());
        map.put("read", n.isRead());
        map.put("relatedLink", n.getRelatedLink());
        map.put("createdAt", n.getCreatedAt());
        return map;
    }
}
