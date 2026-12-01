package com.bookloop.model;

public class CreditTransaction {
    private long id;
    private long studentId;
    private String studentName;
    private Long exchangeId;
    private String exchangeCode;
    private int amount;
    private String reason;
    private String bookGivenTitle;
    private String bookReceivedTitle;
    private String createdAt;

    public long getId() { return id; }
    public void setId(long id) { this.id = id; }

    public long getStudentId() { return studentId; }
    public void setStudentId(long studentId) { this.studentId = studentId; }

    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }

    public Long getExchangeId() { return exchangeId; }
    public void setExchangeId(Long exchangeId) { this.exchangeId = exchangeId; }

    public String getExchangeCode() { return exchangeCode; }
    public void setExchangeCode(String exchangeCode) { this.exchangeCode = exchangeCode; }

    public int getAmount() { return amount; }
    public void setAmount(int amount) { this.amount = amount; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }

    public String getBookGivenTitle() { return bookGivenTitle; }
    public void setBookGivenTitle(String bookGivenTitle) { this.bookGivenTitle = bookGivenTitle; }

    public String getBookReceivedTitle() { return bookReceivedTitle; }
    public void setBookReceivedTitle(String bookReceivedTitle) { this.bookReceivedTitle = bookReceivedTitle; }

    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
}
