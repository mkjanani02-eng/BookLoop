package com.bookloop.model;

import java.util.List;

/**
 * AdminUser extending Student/User to demonstrate polymorphic role capabilities.
 */
public class AdminUser extends Student {
    public AdminUser() {
        setRole("ADMIN");
    }

    @Override
    public List<String> getRoleCapabilities() {
        return List.of("VIEW_ALL_USERS", "MODERATE_LISTINGS", "VIEW_MATCH_STATS", "MANAGE_PLATFORM");
    }

    @Override
    public String getDisplaySummary() {
        return "[ADMIN] " + getFullName() + " (" + getDepartment() + ")";
    }
}
