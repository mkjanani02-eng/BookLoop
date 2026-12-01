package com.bookloop.config;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.sql.Statement;

/**
 * Relational database connection & schema initializer.
 * Uses H2 embedded persistence in MySQL compatibility mode by default,
 * while remaining directly configurable for MySQL via BOOKLOOP_DB_URL.
 */
public final class DatabaseConfig {
    private static final String DEFAULT_H2_URL =
            "jdbc:h2:file:./data/bookloop_db;MODE=MySQL;DATABASE_TO_LOWER=TRUE;DB_CLOSE_DELAY=-1";
    private static final String DB_URL =
            System.getenv().getOrDefault("BOOKLOOP_DB_URL", DEFAULT_H2_URL);
    private static final String DB_USER =
            System.getenv().getOrDefault("BOOKLOOP_DB_USER", "sa");
    private static final String DB_PASSWORD =
            System.getenv().getOrDefault("BOOKLOOP_DB_PASSWORD", "");

    private DatabaseConfig() {}

    public static Connection getConnection() throws SQLException {
        return DriverManager.getConnection(DB_URL, DB_USER, DB_PASSWORD);
    }

    public static void initializeSchema() {
        Path schemaPath = Path.of("..", "database", "schema.sql");
        if (!Files.exists(schemaPath)) {
            schemaPath = Path.of("database", "schema.sql");
        }
        try {
            String sql = Files.readString(schemaPath);
            try (Connection conn = getConnection(); Statement stmt = conn.createStatement()) {
                for (String raw : sql.split(";")) {
                    String trimmed = raw.trim();
                    if (!trimmed.isEmpty()) {
                        stmt.execute(trimmed);
                    }
                }
            }
        } catch (IOException | SQLException e) {
            throw new IllegalStateException("Failed to initialize database schema: " + e.getMessage(), e);
        }
    }
}
