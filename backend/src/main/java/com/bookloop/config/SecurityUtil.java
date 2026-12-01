package com.bookloop.config;

import com.bookloop.exception.UnauthorizedException;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;

/**
 * Security utilities: salted SHA-256 password hashing and HMAC-SHA256 signed JWT-style tokens.
 */
public final class SecurityUtil {
    private static final String TOKEN_SECRET =
            System.getenv().getOrDefault("BOOKLOOP_JWT_SECRET", "bookloop-msec-team20-oop-java-secret-2026");
    private static final SecureRandom RANDOM = new SecureRandom();

    private SecurityUtil() {}

    public static String hashPassword(String rawPassword) {
        byte[] salt = new byte[16];
        RANDOM.nextBytes(salt);
        String saltB64 = Base64.getEncoder().encodeToString(salt);
        String digest = sha256Hex(saltB64 + ":" + rawPassword);
        return saltB64 + "$" + digest;
    }

    public static boolean verifyPassword(String rawPassword, String storedHash) {
        if (storedHash == null || !storedHash.contains("$")) return false;
        String[] parts = storedHash.split("\\$", 2);
        String expected = sha256Hex(parts[0] + ":" + rawPassword);
        return MessageDigest.isEqual(
                expected.getBytes(StandardCharsets.UTF_8),
                parts[1].getBytes(StandardCharsets.UTF_8)
        );
    }

    public static String generateToken(long userId, String email, String role) {
        long exp = Instant.now().getEpochSecond() + 86400 * 7;
        String header = base64Url("{\"alg\":\"HS256\",\"typ\":\"JWT\"}");
        String payload = base64Url(
                "{\"sub\":" + userId + ",\"email\":\"" + email + "\",\"role\":\"" + role + "\",\"exp\":" + exp + "}"
        );
        String sig = hmacSha256(header + "." + payload);
        return header + "." + payload + "." + sig;
    }

    public static TokenClaims verifyToken(String token) {
        if (token == null || token.isBlank()) {
            throw new UnauthorizedException("Missing authentication token.");
        }
        String[] parts = token.split("\\.");
        if (parts.length != 3) {
            throw new UnauthorizedException("Invalid authentication token.");
        }
        String expectedSig = hmacSha256(parts[0] + "." + parts[1]);
        if (!MessageDigest.isEqual(
                expectedSig.getBytes(StandardCharsets.UTF_8),
                parts[2].getBytes(StandardCharsets.UTF_8))) {
            throw new UnauthorizedException("Invalid token signature.");
        }
        String payloadJson = new String(Base64.getUrlDecoder().decode(parts[1]), StandardCharsets.UTF_8);
        var map = com.bookloop.util.JsonUtil.parseObject(payloadJson);
        long exp = ((Number) map.get("exp")).longValue();
        if (Instant.now().getEpochSecond() > exp) {
            throw new UnauthorizedException("Session expired. Please sign in again.");
        }
        long userId = ((Number) map.get("sub")).longValue();
        String email = String.valueOf(map.get("email"));
        String role = String.valueOf(map.get("role"));
        return new TokenClaims(userId, email, role);
    }

    private static String sha256Hex(String input) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] bytes = md.digest(input.getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder();
            for (byte b : bytes) sb.append(String.format("%02x", b));
            return sb.toString();
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }

    private static String hmacSha256(String data) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(TOKEN_SECRET.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            return Base64.getUrlEncoder().withoutPadding()
                    .encodeToString(mac.doFinal(data.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }

    private static String base64Url(String raw) {
        return Base64.getUrlEncoder().withoutPadding()
                .encodeToString(raw.getBytes(StandardCharsets.UTF_8));
    }

    public record TokenClaims(long userId, String email, String role) {}
}
