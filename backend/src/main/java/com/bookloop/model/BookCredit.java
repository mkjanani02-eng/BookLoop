package com.bookloop.model;

public class BookCredit {
    private long studentId;
    private int balance;
    private int creditsEarned;
    private int creditsUsed;

    public static int calculateCreditAdjustment(int givenCondition, int receivedCondition) {
        return givenCondition - receivedCondition;
    }

    public long getStudentId() { return studentId; }
    public void setStudentId(long studentId) { this.studentId = studentId; }

    public int getBalance() { return balance; }
    public void setBalance(int balance) { this.balance = balance; }

    public int getCreditsEarned() { return creditsEarned; }
    public void setCreditsEarned(int creditsEarned) { this.creditsEarned = creditsEarned; }

    public int getCreditsUsed() { return creditsUsed; }
    public void setCreditsUsed(int creditsUsed) { this.creditsUsed = creditsUsed; }
}
