package com.bookloop.model;

import java.util.List;

/**
 * Abstract base domain class representing a BookLoop user.
 * Demonstrates Encapsulation (private fields + getters/setters),
 * Abstraction (abstract polymorphic methods), and base for Inheritance.
 */
public abstract class User {
    private long id;
    private String fullName;
    private String email;
    private String passwordHash;
    private String role;
    private boolean demo;
    private String createdAt;

    public abstract List<String> getRoleCapabilities();

    public abstract String getDisplaySummary();

    public long getId() { return id; }
    public void setId(long id) { this.id = id; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public boolean isDemo() { return demo; }
    public void setDemo(boolean demo) { this.demo = demo; }

    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
}
