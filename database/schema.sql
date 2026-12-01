-- BookLoop: Book Exchange Management System for Students
-- Relational Database Schema (Compatible with MySQL 8+ and H2 in MySQL Mode)

CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'STUDENT',
    is_demo BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS students (
    user_id BIGINT PRIMARY KEY,
    student_id VARCHAR(40) NOT NULL UNIQUE,
    department VARCHAR(120) NOT NULL,
    year_of_study VARCHAR(40) NOT NULL,
    completed_exchanges INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_students_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS book_credits (
    student_id BIGINT PRIMARY KEY,
    balance INT NOT NULL DEFAULT 0,
    credits_earned INT NOT NULL DEFAULT 0,
    credits_used INT NOT NULL DEFAULT 0,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_credits_student FOREIGN KEY (student_id) REFERENCES students(user_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS books (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    owner_id BIGINT NOT NULL,
    title VARCHAR(200) NOT NULL,
    author VARCHAR(160) NOT NULL,
    isbn VARCHAR(40),
    subject VARCHAR(120) NOT NULL,
    edition VARCHAR(60),
    description TEXT,
    cover_url VARCHAR(500),
    condition_score INT NOT NULL,
    available BOOLEAN NOT NULL DEFAULT TRUE,
    is_demo BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_books_owner FOREIGN KEY (owner_id) REFERENCES students(user_id) ON DELETE CASCADE,
    CONSTRAINT chk_condition_score CHECK (condition_score BETWEEN 1 AND 5)
);

CREATE TABLE IF NOT EXISTS wishlist (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL,
    title VARCHAR(200) NOT NULL,
    author VARCHAR(160),
    subject VARCHAR(120),
    isbn VARCHAR(40),
    preferred_condition INT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_wishlist_student FOREIGN KEY (student_id) REFERENCES students(user_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS exchange_requests (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    requester_id BIGINT NOT NULL,
    owner_id BIGINT NOT NULL,
    offered_book_id BIGINT NOT NULL,
    requested_book_id BIGINT NOT NULL,
    credit_difference INT NOT NULL DEFAULT 0,
    message VARCHAR(500),
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_req_requester FOREIGN KEY (requester_id) REFERENCES students(user_id) ON DELETE CASCADE,
    CONSTRAINT fk_req_owner FOREIGN KEY (owner_id) REFERENCES students(user_id) ON DELETE CASCADE,
    CONSTRAINT fk_req_offered FOREIGN KEY (offered_book_id) REFERENCES books(id) ON DELETE CASCADE,
    CONSTRAINT fk_req_requested FOREIGN KEY (requested_book_id) REFERENCES books(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS exchanges (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    exchange_code VARCHAR(40) NOT NULL UNIQUE,
    exchange_type VARCHAR(20) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'PROPOSED',
    total_credit_balance INT NOT NULL DEFAULT 0,
    is_demo BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL
);

CREATE TABLE IF NOT EXISTS exchange_participants (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    exchange_id BIGINT NOT NULL,
    student_id BIGINT NOT NULL,
    from_student_id BIGINT NOT NULL,
    gives_book_id BIGINT NOT NULL,
    receives_book_id BIGINT NOT NULL,
    credit_adjustment INT NOT NULL DEFAULT 0,
    confirmed BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT fk_ep_exchange FOREIGN KEY (exchange_id) REFERENCES exchanges(id) ON DELETE CASCADE,
    CONSTRAINT fk_ep_student FOREIGN KEY (student_id) REFERENCES students(user_id) ON DELETE CASCADE,
    CONSTRAINT fk_ep_from_student FOREIGN KEY (from_student_id) REFERENCES students(user_id) ON DELETE CASCADE,
    CONSTRAINT fk_ep_gives_book FOREIGN KEY (gives_book_id) REFERENCES books(id) ON DELETE CASCADE,
    CONSTRAINT fk_ep_receives_book FOREIGN KEY (receives_book_id) REFERENCES books(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS credit_transactions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL,
    exchange_id BIGINT NULL,
    exchange_code VARCHAR(40) NOT NULL,
    amount INT NOT NULL,
    reason VARCHAR(255) NOT NULL,
    book_given_title VARCHAR(200) NOT NULL,
    book_received_title VARCHAR(200) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_ctx_student FOREIGN KEY (student_id) REFERENCES students(user_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL,
    type VARCHAR(40) NOT NULL,
    title VARCHAR(160) NOT NULL,
    message VARCHAR(500) NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    related_link VARCHAR(200),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notif_student FOREIGN KEY (student_id) REFERENCES students(user_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_books_title ON books(title);
CREATE INDEX IF NOT EXISTS idx_books_isbn ON books(isbn);
CREATE INDEX IF NOT EXISTS idx_wishlist_student ON wishlist(student_id);
CREATE INDEX IF NOT EXISTS idx_notifications_student ON notifications(student_id);
