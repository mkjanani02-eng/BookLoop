# BookLoop — Book Exchange Management System for Students
**Smart Match Engine – Cyclic Multi-Way Exchange and Book Credits**

- **College:** Meenakshi Sundararajan Engineering College, Chennai
- **Department:** Information Technology
- **Subject:** U24CS303 – Object Oriented Programming System (Java)
- **Team 20:** Harshita C, Loyen Sylvia P, Janani MK

---

## 1. Project Overview

BookLoop is a full-stack campus book exchange platform designed to help students list, discover, wishlist, and exchange used academic textbooks. Beyond direct 1-to-1 swaps, BookLoop introduces:

1. **Smart Match Engine:** Discovers **two-way** (`A ↔ B`) and **three-way cyclic** (`A → B → C → A`) book exchanges using graph cycle traversal.
2. **Book Credit System:** Balances unequal swaps fairly using condition scores (`1–5`) with zero-sum credit accounting (`Condition(Given) - Condition(Received)`).
3. **Wishlist Alerts:** Keeps unmatched requests active and automatically notifies students when a desired book is listed.

Supports UN **SDG 4** (Quality Education), **SDG 12** (Responsible Consumption and Production), and **SDG 13** (Climate Action).

---

## 2. Technology Stack

- **Frontend (`frontend/`):** React 18, TypeScript, Tailwind CSS, React Router, Lucide React, Framer Motion, Vite.
- **Backend (`backend/`):** Java 21 (`com.bookloop`), REST API server (`com.sun.net.httpserver.HttpServer`), JDBC DAO repositories, salted SHA-256 password hashing, HMAC-SHA256 signed JWT tokens.
- **Database (`database/schema.sql`):** Relational SQL schema (10 tables) running on embedded **H2** (MySQL compatibility mode) by default, ready for **MySQL 8+** via environment variables.

---

## 3. Java OOP Concepts & Data Structures

| Concept / Structure | Implementation Location |
|---|---|
| **Encapsulation** | Private fields with getters/setters in `User`, `Student`, `Book`, `Wishlist`, `ExchangeRequest`, `Exchange`, `BookCredit`, `Notification`. |
| **Inheritance** | `Student extends User` and `AdminUser extends Student` (`backend/src/main/java/com/bookloop/model/`). |
| **Abstraction** | Service interfaces `BookCatalogOperations`, `ExchangeOperations`, and `MatchStrategy` (`backend/src/main/java/com/bookloop/service/`). |
| **Polymorphism** | Overloaded `searchBooks(...)` methods in `BookService` and overridden `getRoleCapabilities()` / `getDisplaySummary()` in `Student` and `AdminUser`. |
| **ArrayList** | Manages student lists, offered books, wishlist edges, and discovered exchange cycles (`SmartMatchEngine`). |
| **HashMap** | Indexes normalized offered book titles and ISBNs to available owner listings for fast cycle lookup (`SmartMatchEngine`). |
| **HashSet** | Tracks matched student IDs and book IDs so no student participates in overlapping proposals (`SmartMatchEngine`). |
| **Exception Handling** | Custom exception hierarchy (`BookLoopException`, `ValidationException`, `UnauthorizedException`, `NotFoundException`). |

---

## 4. Demonstration Scenario (Pre-Seeded)

Demo password for manual login: `demo123` (or use one-click Demo Mode buttons on `/auth`).

- **Harshita** (`harshita@msec.edu.in`) offers *Java Complete Ref* (Cond 4) → wants *DBMS Concepts*
- **Loyen** (`loyen@msec.edu.in`) offers *DBMS Concepts* (Cond 3) → wants *Data Structures*
- **Janani** (`janani@msec.edu.in`) offers *Data Structures* (Cond 5) → wants *Java Complete Ref*
  - **3-Way Cycle:** Harshita `+1`, Loyen `-2`, Janani `+1` (**Total = 0**)
- **Arun** (`arun@msec.edu.in`) offers *Engineering Mathematics* (Cond 4) → wants *Physics Vol 1*
- **Divya** (`divya@msec.edu.in`) offers *Physics Vol 1* (Cond 4) → wants *Engineering Mathematics*
  - **2-Way Swap:** Arun `0`, Divya `0` (**Total = 0**)
- **Karthik** (`karthik@msec.edu.in`) wants *AI Basics* → **Unmatched** (Wishlist Alert active)

---

## 5. How to Run Locally

### Prerequisites
- Java JDK 21 (`C:\Program Files\Java\jdk-21.0.11`)
- Node.js 20+ & npm

### Step 1: Compile & Start Java Backend (Port 8080)
```powershell
New-Item -ItemType Directory -Force -Path "backend\out" | Out-Null
$files = Get-ChildItem -Recurse -Filter *.java "backend\src" | ForEach-Object { $_.FullName }
& "C:\Program Files\Java\jdk-21.0.11\bin\javac.exe" -cp "backend\lib\h2-2.2.224.jar" -d "backend\out" $files
& "C:\Program Files\Java\jdk-21.0.11\bin\java.exe" -cp "backend\out;backend\lib\h2-2.2.224.jar" com.bookloop.BookLoopApplication
```

### Step 2: Start React Frontend (Port 5173)
```powershell
Set-Location frontend
npm.cmd install
npm.cmd run dev
```
Open `http://localhost:5173` in your browser.

### Optional: Use MySQL Instead of H2
Create a `bookloop` database using `database/schema.sql`, include `mysql-connector-j.jar` on the Java classpath, and set:
```powershell
$env:BOOKLOOP_DB_URL = "jdbc:mysql://localhost:3306/bookloop?useSSL=false&serverTimezone=UTC"
$env:BOOKLOOP_DB_USER = "root"
$env:BOOKLOOP_DB_PASSWORD = "your_password"
```

### Run Verification Suite
```powershell
& "C:\Program Files\Java\jdk-21.0.11\bin\java.exe" -cp "backend\out;backend\lib\h2-2.2.224.jar" com.bookloop.BookLoopTestSuite
```
