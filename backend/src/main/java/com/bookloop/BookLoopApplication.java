package com.bookloop;

import com.bookloop.config.DatabaseConfig;
import com.bookloop.config.DemoDataSeeder;
import com.bookloop.controller.RestApiServer;
import com.bookloop.repository.*;

public class BookLoopApplication {
    public static void main(String[] args) throws Exception {
        int port = Integer.parseInt(System.getenv().getOrDefault("PORT", "8080"));

        System.out.println("[BookLoop] Initializing relational database schema...");
        DatabaseConfig.initializeSchema();

        UserRepository userRepo = new UserRepository();
        BookRepository bookRepo = new BookRepository();
        WishlistRepository wishlistRepo = new WishlistRepository();
        ExchangeRepository exchangeRepo = new ExchangeRepository();
        CreditRepository creditRepo = new CreditRepository();
        NotificationRepository notifRepo = new NotificationRepository();

        DemoDataSeeder.seedIfEmpty(
                userRepo, bookRepo, wishlistRepo, exchangeRepo, creditRepo, notifRepo
        );

        RestApiServer server = new RestApiServer(
                userRepo, bookRepo, wishlistRepo, exchangeRepo, creditRepo, notifRepo
        );
        server.start(port);
        System.out.println("[BookLoop] Java REST API server running at http://localhost:" + port);
    }
}
