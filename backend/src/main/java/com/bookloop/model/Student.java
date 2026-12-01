package com.bookloop.model;

import java.util.List;

/**
 * Student entity extending User (OOP Inheritance + Polymorphism).
 */
public class Student extends User {
    private String studentId;
    private String department;
    private String yearOfStudy;
    private int creditBalance;
    private int creditsEarned;
    private int creditsUsed;
    private int totalBooksListed;
    private int completedExchanges;

    public Student() {
        setRole("STUDENT");
    }

    @Override
    public List<String> getRoleCapabilities() {
        return List.of("LIST_BOOKS", "MANAGE_WISHLIST", "EXCHANGE_BOOKS", "RUN_SMART_MATCH");
    }

    @Override
    public String getDisplaySummary() {
        return getFullName() + " (" + studentId + " - " + department + ")";
    }

    public String getStudentId() { return studentId; }
    public void setStudentId(String studentId) { this.studentId = studentId; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }

    public String getYearOfStudy() { return yearOfStudy; }
    public void setYearOfStudy(String yearOfStudy) { this.yearOfStudy = yearOfStudy; }

    public int getCreditBalance() { return creditBalance; }
    public void setCreditBalance(int creditBalance) { this.creditBalance = creditBalance; }

    public int getCreditsEarned() { return creditsEarned; }
    public void setCreditsEarned(int creditsEarned) { this.creditsEarned = creditsEarned; }

    public int getCreditsUsed() { return creditsUsed; }
    public void setCreditsUsed(int creditsUsed) { this.creditsUsed = creditsUsed; }

    public int getTotalBooksListed() { return totalBooksListed; }
    public void setTotalBooksListed(int totalBooksListed) { this.totalBooksListed = totalBooksListed; }

    public int getCompletedExchanges() { return completedExchanges; }
    public void setCompletedExchanges(int completedExchanges) { this.completedExchanges = completedExchanges; }
}
