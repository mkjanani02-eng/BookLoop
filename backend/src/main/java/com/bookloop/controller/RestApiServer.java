package com.bookloop.controller;

import com.bookloop.config.DemoDataSeeder;
import com.bookloop.config.SecurityUtil;
import com.bookloop.dto.DtoMapper;
import com.bookloop.exception.BookLoopException;
import com.bookloop.exception.NotFoundException;
import com.bookloop.exception.UnauthorizedException;
import com.bookloop.matching.SmartMatchEngine;
import com.bookloop.model.*;
import com.bookloop.repository.*;
import com.bookloop.service.*;
import com.bookloop.util.JsonUtil;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.Executors;

/**
 * REST API Controller layer using Java's built-in HttpServer.
 * Keeps all business logic delegated to com.bookloop.service and com.bookloop.matching.
 */
public class RestApiServer {
    private final UserRepository userRepo;
    private final BookRepository bookRepo;
    private final WishlistRepository wishlistRepo;
    private final ExchangeRepository exchangeRepo;
    private final CreditRepository creditRepo;
    private final NotificationRepository notifRepo;

    private final AuthService authService;
    private final BookService bookService;
    private final WishlistService wishlistService;
    private final ExchangeService exchangeService;

    private HttpServer server;

    public RestApiServer(
            UserRepository userRepo,
            BookRepository bookRepo,
            WishlistRepository wishlistRepo,
            ExchangeRepository exchangeRepo,
            CreditRepository creditRepo,
            NotificationRepository notifRepo) {
        this.userRepo = userRepo;
        this.bookRepo = bookRepo;
        this.wishlistRepo = wishlistRepo;
        this.exchangeRepo = exchangeRepo;
        this.creditRepo = creditRepo;
        this.notifRepo = notifRepo;

        this.authService = new AuthService(userRepo);
        this.bookService = new BookService(bookRepo, wishlistRepo, notifRepo);
        this.wishlistService = new WishlistService(wishlistRepo, bookRepo);
        this.exchangeService = new ExchangeService(
                userRepo, bookRepo, wishlistRepo, exchangeRepo, creditRepo, notifRepo, new SmartMatchEngine()
        );
    }

    public void start(int port) throws IOException {
        server = HttpServer.create(new InetSocketAddress(port), 0);
        server.createContext("/api/", this::handleApi);
        server.setExecutor(Executors.newFixedThreadPool(16));
        server.start();
    }

    public void stop() {
        if (server != null) {
            server.stop(0);
        }
    }

    private void handleApi(HttpExchange exchange) throws IOException {
        addCorsHeaders(exchange);
        if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
            exchange.sendResponseHeaders(204, -1);
            return;
        }

        String path = exchange.getRequestURI().getPath();
        String method = exchange.getRequestMethod().toUpperCase();
        Map<String, String> query = parseQuery(exchange.getRequestURI().getRawQuery());

        try {
            Object result = route(method, path, query, exchange);
            if (result == null && "DELETE".equals(method)) {
                exchange.sendResponseHeaders(204, -1);
            } else {
                sendJson(exchange, 200, result);
            }
        } catch (BookLoopException e) {
            sendJson(exchange, e.getStatusCode(), Map.of("message", e.getMessage()));
        } catch (Exception e) {
            e.printStackTrace();
            sendJson(exchange, 500, Map.of("message", "Internal server error: " + e.getMessage()));
        }
    }

    private Object route(String method, String path, Map<String, String> query, HttpExchange exchange) throws IOException {
        // Public Endpoints
        if ("GET".equals(method) && "/api/public/stats".equals(path)) {
            return buildPublicStats();
        }
        if ("GET".equals(method) && "/api/health".equals(path)) {
            return Map.of("status", "UP", "service", "BookLoop Java Backend");
        }

        // Auth Endpoints
        if ("POST".equals(method) && "/api/auth/register".equals(path)) {
            Map<String, Object> body = readJsonBody(exchange);
            Map<String, Object> res = authService.register(
                    JsonUtil.getString(body, "fullName", ""),
                    JsonUtil.getString(body, "email", ""),
                    JsonUtil.getString(body, "studentId", ""),
                    JsonUtil.getString(body, "department", ""),
                    JsonUtil.getString(body, "yearOfStudy", ""),
                    JsonUtil.getString(body, "password", "")
            );
            return Map.of(
                    "token", res.get("token"),
                    "user", DtoMapper.toStudentDto((Student) res.get("user"))
            );
        }

        if ("POST".equals(method) && "/api/auth/login".equals(path)) {
            Map<String, Object> body = readJsonBody(exchange);
            Map<String, Object> res = authService.login(
                    JsonUtil.getString(body, "email", ""),
                    JsonUtil.getString(body, "password", "")
            );
            return Map.of(
                    "token", res.get("token"),
                    "user", DtoMapper.toStudentDto((Student) res.get("user"))
            );
        }

        if ("POST".equals(method) && "/api/auth/demo".equals(path)) {
            Map<String, Object> body = readJsonBody(exchange);
            Map<String, Object> res = authService.demoLogin(JsonUtil.getString(body, "email", ""));
            return Map.of(
                    "token", res.get("token"),
                    "user", DtoMapper.toStudentDto((Student) res.get("user"))
            );
        }

        // Publicly browseable books catalog (GET /api/books and /api/books/{id})
        if ("GET".equals(method) && "/api/books".equals(path)) {
            int minCond = parseIntSafe(query.get("minCondition"), 1);
            boolean availOnly = "true".equalsIgnoreCase(query.get("availableOnly"));
            List<Book> list = bookService.filterAndSort(
                    query.get("q"),
                    query.get("subject"),
                    query.get("department"),
                    minCond,
                    availOnly,
                    query.get("sort")
            );
            return list.stream().map(DtoMapper::toBookDto).toList();
        }

        // Protected Routes require valid Bearer Token
        SecurityUtil.TokenClaims claims = authenticate(exchange);
        long userId = claims.userId();
        boolean isAdmin = "ADMIN".equalsIgnoreCase(claims.role());

        if ("GET".equals(method) && "/api/auth/me".equals(path)) {
            Student me = userRepo.findById(userId).orElseThrow(() -> new NotFoundException("User not found."));
            return DtoMapper.toStudentDto(me);
        }

        if ("PUT".equals(method) && "/api/students/me".equals(path)) {
            Map<String, Object> body = readJsonBody(exchange);
            Student updated = userRepo.updateProfile(
                    userId,
                    JsonUtil.getString(body, "fullName", ""),
                    JsonUtil.getString(body, "department", ""),
                    JsonUtil.getString(body, "yearOfStudy", "")
            );
            return DtoMapper.toStudentDto(updated);
        }

        if ("GET".equals(method) && path.matches("/api/students/\\d+")) {
            long targetId = extractId(path, "/api/students/");
            Student s = userRepo.findById(targetId).orElseThrow(() -> new NotFoundException("Student not found."));
            return DtoMapper.toStudentDto(s);
        }

        // Books (Authenticated)
        if ("GET".equals(method) && "/api/books/my".equals(path)) {
            return bookRepo.findByOwnerId(userId).stream().map(DtoMapper::toBookDto).toList();
        }
        if ("GET".equals(method) && path.matches("/api/books/\\d+")) {
            long bookId = extractId(path, "/api/books/");
            Book b = bookRepo.findById(bookId).orElseThrow(() -> new NotFoundException("Book not found."));
            return DtoMapper.toBookDto(b);
        }
        if ("POST".equals(method) && "/api/books".equals(path)) {
            Book b = parseBook(readJsonBody(exchange));
            return DtoMapper.toBookDto(bookService.addBook(userId, b));
        }
        if ("PUT".equals(method) && path.matches("/api/books/\\d+")) {
            long bookId = extractId(path, "/api/books/");
            Book b = parseBook(readJsonBody(exchange));
            return DtoMapper.toBookDto(bookService.updateBook(userId, bookId, b));
        }
        if ("PATCH".equals(method) && path.matches("/api/books/\\d+/availability")) {
            long bookId = extractId(path, "/api/books/", "/availability");
            boolean avail = JsonUtil.getBoolean(readJsonBody(exchange), "available", true);
            return DtoMapper.toBookDto(bookService.toggleAvailability(userId, bookId, avail));
        }
        if ("DELETE".equals(method) && path.matches("/api/books/\\d+")) {
            long bookId = extractId(path, "/api/books/");
            bookService.deleteBook(userId, isAdmin, bookId);
            return null;
        }

        // Wishlist
        if ("GET".equals(method) && "/api/wishlist/my".equals(path)) {
            List<Wishlist> mine = wishlistService.getMyWishlist(userId);
            List<Book> avail = bookRepo.findAll().stream().filter(Book::isAvailable).toList();
            return mine.stream()
                    .map(w -> DtoMapper.toWishlistDto(w, wishlistService.findMatchingBooks(w, avail)))
                    .toList();
        }
        if ("POST".equals(method) && "/api/wishlist".equals(path)) {
            Wishlist w = parseWishlist(readJsonBody(exchange));
            Wishlist saved = wishlistService.addItem(userId, w);
            List<Book> avail = bookRepo.findAll().stream().filter(Book::isAvailable).toList();
            return DtoMapper.toWishlistDto(saved, wishlistService.findMatchingBooks(saved, avail));
        }
        if ("PUT".equals(method) && path.matches("/api/wishlist/\\d+")) {
            long wid = extractId(path, "/api/wishlist/");
            Wishlist w = parseWishlist(readJsonBody(exchange));
            Wishlist saved = wishlistService.updateItem(userId, wid, w);
            List<Book> avail = bookRepo.findAll().stream().filter(Book::isAvailable).toList();
            return DtoMapper.toWishlistDto(saved, wishlistService.findMatchingBooks(saved, avail));
        }
        if ("DELETE".equals(method) && path.matches("/api/wishlist/\\d+")) {
            long wid = extractId(path, "/api/wishlist/");
            wishlistService.deleteItem(userId, wid);
            return null;
        }

        // Direct Exchange Requests
        if ("GET".equals(method) && "/api/requests/my".equals(path)) {
            List<ExchangeRequest> all = exchangeRepo.findRequestsForUser(userId);
            List<Map<String, Object>> incoming = all.stream()
                    .filter(r -> r.getOwnerId() == userId)
                    .map(DtoMapper::toRequestDto).toList();
            List<Map<String, Object>> outgoing = all.stream()
                    .filter(r -> r.getRequesterId() == userId)
                    .map(DtoMapper::toRequestDto).toList();
            return Map.of("incoming", incoming, "outgoing", outgoing);
        }
        if ("POST".equals(method) && "/api/requests".equals(path)) {
            Map<String, Object> body = readJsonBody(exchange);
            Long offeredId = JsonUtil.getLong(body, "offeredBookId");
            Long requestedId = JsonUtil.getLong(body, "requestedBookId");
            if (offeredId == null || requestedId == null) {
                throw new com.bookloop.exception.ValidationException("Both offeredBookId and requestedBookId are required.");
            }
            ExchangeRequest created = exchangeService.createRequest(
                    userId, offeredId, requestedId, JsonUtil.getString(body, "message", "")
            );
            return DtoMapper.toRequestDto(created);
        }
        if ("POST".equals(method) && path.matches("/api/requests/\\d+/(accept|reject|cancel|complete)")) {
            String[] segs = path.split("/");
            long reqId = Long.parseLong(segs[3]);
            String action = segs[4];
            return DtoMapper.toRequestDto(exchangeService.handleRequestAction(userId, reqId, action));
        }

        // Smart Match Engine
        if ("POST".equals(method) && "/api/smart-match/run".equals(path)) {
            boolean demoOnly = "true".equalsIgnoreCase(query.get("demoOnly"));
            return formatSmartMatchReport(exchangeService.runSmartMatch(demoOnly), "Smart Match Engine completed.");
        }
        if ("GET".equals(method) && "/api/smart-match".equals(path)) {
            return formatSmartMatchReport(exchangeService.getCurrentSmartMatchView(), "Loaded Smart Match results.");
        }
        if ("POST".equals(method) && path.matches("/api/smart-match/\\d+/confirm")) {
            long exId = extractId(path, "/api/smart-match/", "/confirm");
            return DtoMapper.toExchangeDto(exchangeService.confirmCycleParticipant(userId, exId));
        }
        if ("POST".equals(method) && path.matches("/api/smart-match/\\d+/reject")) {
            long exId = extractId(path, "/api/smart-match/", "/reject");
            return DtoMapper.toExchangeDto(exchangeService.rejectCycle(userId, exId));
        }
        if ("POST".equals(method) && "/api/smart-match/reset-demo".equals(path)) {
            DemoDataSeeder.resetDemoData(userRepo, bookRepo, wishlistRepo, exchangeRepo, creditRepo, notifRepo);
            return Map.of("message", "Demo scenario restored cleanly.");
        }

        // Credits & History
        if ("GET".equals(method) && "/api/credits/my".equals(path)) {
            BookCredit bc = creditRepo.findByStudentId(userId);
            List<CreditTransaction> txs = creditRepo.findTransactionsByStudentId(userId);
            return Map.of(
                    "balance", bc.getBalance(),
                    "earned", bc.getCreditsEarned(),
                    "used", bc.getCreditsUsed(),
                    "transactions", txs.stream().map(DtoMapper::toCreditTransactionDto).toList()
            );
        }
        if ("GET".equals(method) && "/api/exchanges/history".equals(path)) {
            List<Exchange> cycles = exchangeRepo.findAllExchanges().stream()
                    .filter(ex -> isAdmin || ex.getParticipants().stream().anyMatch(p -> p.getStudentId() == userId))
                    .toList();
            List<ExchangeRequest> directs = isAdmin
                    ? exchangeRepo.findAllRequests()
                    : exchangeRepo.findRequestsForUser(userId);
            return Map.of(
                    "cycles", cycles.stream().map(DtoMapper::toExchangeDto).toList(),
                    "directRequests", directs.stream().map(DtoMapper::toRequestDto).toList()
            );
        }

        // Notifications
        if ("GET".equals(method) && "/api/notifications".equals(path)) {
            return notifRepo.findByStudentId(userId).stream().map(DtoMapper::toNotificationDto).toList();
        }
        if ("POST".equals(method) && path.matches("/api/notifications/\\d+/read")) {
            long nid = extractId(path, "/api/notifications/", "/read");
            notifRepo.markRead(nid, userId);
            return Map.of("ok", true);
        }
        if ("POST".equals(method) && "/api/notifications/read-all".equals(path)) {
            notifRepo.markAllRead(userId);
            return Map.of("ok", true);
        }

        // Admin
        if ("/api/admin/overview".equals(path) && "GET".equals(method)) {
            if (!isAdmin) throw new UnauthorizedException("Admin role required.");
            return Map.of(
                    "students", userRepo.findAllStudents().stream().map(DtoMapper::toStudentDto).toList(),
                    "books", bookRepo.findAll().stream().map(DtoMapper::toBookDto).toList(),
                    "requests", exchangeRepo.findAllRequests().stream().map(DtoMapper::toRequestDto).toList(),
                    "exchanges", exchangeRepo.findAllExchanges().stream().map(DtoMapper::toExchangeDto).toList(),
                    "stats", buildPublicStats()
            );
        }
        if ("DELETE".equals(method) && path.matches("/api/admin/books/\\d+")) {
            if (!isAdmin) throw new UnauthorizedException("Admin role required.");
            long bookId = extractId(path, "/api/admin/books/");
            bookService.deleteBook(userId, true, bookId);
            return null;
        }

        throw new NotFoundException("Endpoint not found: " + method + " " + path);
    }

    private Map<String, Object> buildPublicStats() {
        return Map.of(
                "totalBooksListed", bookRepo.countAll(),
                "activeStudents", userRepo.countActiveStudents(),
                "successfulExchanges", exchangeRepo.countCompletedExchanges(),
                "smartMatchesFound", exchangeRepo.countSmartMatchesFound()
        );
    }

    private Map<String, Object> formatSmartMatchReport(SmartMatchEngine.MatchReport report, String message) {
        long twoWay = report.discoveredExchanges().stream()
                .filter(e -> "TWO_WAY".equals(e.getExchangeType()) && !"REJECTED".equals(e.getStatus()))
                .count();
        long threeWay = report.discoveredExchanges().stream()
                .filter(e -> "THREE_WAY".equals(e.getExchangeType()) && !"REJECTED".equals(e.getStatus()))
                .count();
        List<Map<String, Object>> unmatched = report.unmatchedRequests().stream().map(u -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("studentId", u.studentId());
            m.put("studentName", u.studentName());
            m.put("wantedTitle", u.wantedTitle());
            m.put("wantedAuthor", u.wantedAuthor());
            m.put("wantedSubject", u.wantedSubject());
            m.put("statusMessage", u.statusMessage());
            return m;
        }).toList();

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("twoWayCount", twoWay);
        res.put("threeWayCount", threeWay);
        res.put("unmatchedCount", unmatched.size());
        res.put("proposals", report.discoveredExchanges().stream().map(DtoMapper::toExchangeDto).toList());
        res.put("unmatchedRequests", unmatched);
        res.put("message", message);
        return res;
    }

    private SecurityUtil.TokenClaims authenticate(HttpExchange exchange) {
        String auth = exchange.getRequestHeaders().getFirst("Authorization");
        if (auth == null || !auth.startsWith("Bearer ")) {
            throw new UnauthorizedException("Authentication required.");
        }
        return SecurityUtil.verifyToken(auth.substring(7).trim());
    }

    private Book parseBook(Map<String, Object> body) {
        Book b = new Book();
        b.setTitle(JsonUtil.getString(body, "title", ""));
        b.setAuthor(JsonUtil.getString(body, "author", ""));
        b.setIsbn(JsonUtil.getString(body, "isbn", ""));
        b.setSubject(JsonUtil.getString(body, "subject", ""));
        b.setEdition(JsonUtil.getString(body, "edition", ""));
        b.setDescription(JsonUtil.getString(body, "description", ""));
        b.setCoverUrl(JsonUtil.getString(body, "coverUrl", ""));
        b.setConditionScore(JsonUtil.getInt(body, "conditionScore", 3));
        b.setAvailable(JsonUtil.getBoolean(body, "available", true));
        b.setDemo(false);
        return b;
    }

    private Wishlist parseWishlist(Map<String, Object> body) {
        Wishlist w = new Wishlist();
        w.setTitle(JsonUtil.getString(body, "title", ""));
        w.setAuthor(JsonUtil.getString(body, "author", ""));
        w.setSubject(JsonUtil.getString(body, "subject", ""));
        w.setIsbn(JsonUtil.getString(body, "isbn", ""));
        Long pref = JsonUtil.getLong(body, "preferredCondition");
        w.setPreferredCondition(pref == null ? null : pref.intValue());
        return w;
    }

    private Map<String, Object> readJsonBody(HttpExchange exchange) throws IOException {
        try (InputStream is = exchange.getRequestBody()) {
            String raw = new String(is.readAllBytes(), StandardCharsets.UTF_8);
            return JsonUtil.parseObject(raw);
        }
    }

    private void sendJson(HttpExchange exchange, int status, Object payload) throws IOException {
        byte[] bytes = JsonUtil.toJson(payload).getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().set("Content-Type", "application/json; charset=UTF-8");
        exchange.sendResponseHeaders(status, bytes.length);
        try (OutputStream os = exchange.getResponseBody()) {
            os.write(bytes);
        }
    }

    private void addCorsHeaders(HttpExchange exchange) {
        exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
        exchange.getResponseHeaders().set("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
        exchange.getResponseHeaders().set("Access-Control-Allow-Headers", "Content-Type, Authorization");
    }

    private Map<String, String> parseQuery(String raw) {
        Map<String, String> map = new HashMap<>();
        if (raw == null || raw.isBlank()) return map;
        for (String pair : raw.split("&")) {
            int idx = pair.indexOf('=');
            if (idx > 0) {
                String k = URLDecoder.decode(pair.substring(0, idx), StandardCharsets.UTF_8);
                String v = URLDecoder.decode(pair.substring(idx + 1), StandardCharsets.UTF_8);
                map.put(k, v);
            }
        }
        return map;
    }

    private long extractId(String path, String prefix) {
        return Long.parseLong(path.substring(prefix.length()));
    }

    private long extractId(String path, String prefix, String suffix) {
        return Long.parseLong(path.substring(prefix.length(), path.length() - suffix.length()));
    }

    private int parseIntSafe(String val, int fallback) {
        if (val == null) return fallback;
        try { return Integer.parseInt(val); } catch (NumberFormatException e) { return fallback; }
    }
}
