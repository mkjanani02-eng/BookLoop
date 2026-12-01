package com.bookloop.service;

import com.bookloop.config.SecurityUtil;
import com.bookloop.exception.UnauthorizedException;
import com.bookloop.exception.ValidationException;
import com.bookloop.model.Student;
import com.bookloop.repository.UserRepository;

import java.util.LinkedHashMap;
import java.util.Map;

public class AuthService {
    private final UserRepository userRepo;

    public AuthService(UserRepository userRepo) {
        this.userRepo = userRepo;
    }

    public Map<String, Object> register(
            String fullName,
            String email,
            String studentId,
            String department,
            String yearOfStudy,
            String password) {
        if (fullName == null || fullName.isBlank()) throw new ValidationException("Full name is required.");
        if (email == null || !email.contains("@") || !email.contains(".")) {
            throw new ValidationException("Please enter a valid college email address.");
        }
        if (studentId == null || studentId.isBlank()) throw new ValidationException("Student ID is required.");
        if (password == null || password.length() < 6) {
            throw new ValidationException("Password must be at least 6 characters long.");
        }
        if (userRepo.existsByEmailOrStudentId(email.trim(), studentId.trim())) {
            throw new ValidationException("An account with this college email or Student ID already exists.");
        }

        Student student = new Student();
        student.setFullName(fullName.trim());
        student.setEmail(email.trim().toLowerCase());
        student.setStudentId(studentId.trim().toUpperCase());
        student.setDepartment(department == null || department.isBlank() ? "Information Technology" : department.trim());
        student.setYearOfStudy(yearOfStudy == null || yearOfStudy.isBlank() ? "2nd Year" : yearOfStudy.trim());
        student.setPasswordHash(SecurityUtil.hashPassword(password));
        student.setRole("STUDENT");
        student.setDemo(false);

        Student saved = userRepo.createStudent(student);
        String token = SecurityUtil.generateToken(saved.getId(), saved.getEmail(), saved.getRole());

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("token", token);
        res.put("user", saved);
        return res;
    }

    public Map<String, Object> login(String email, String password) {
        if (email == null || email.isBlank() || password == null || password.isBlank()) {
            throw new ValidationException("College email and password are required.");
        }
        Student student = userRepo.findByEmail(email.trim())
                .orElseThrow(() -> new UnauthorizedException("Invalid college email or password."));

        if (!SecurityUtil.verifyPassword(password, student.getPasswordHash())) {
            throw new UnauthorizedException("Invalid college email or password.");
        }

        String token = SecurityUtil.generateToken(student.getId(), student.getEmail(), student.getRole());
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("token", token);
        res.put("user", student);
        return res;
    }

    public Map<String, Object> demoLogin(String email) {
        String target = (email == null || email.isBlank()) ? "harshita@msec.edu.in" : email.trim();
        Student student = userRepo.findByEmail(target)
                .orElseThrow(() -> new UnauthorizedException("Demo account not found: " + target));
        if (!student.isDemo()) {
            throw new UnauthorizedException("Quick demo login is only permitted for seeded demo accounts.");
        }
        String token = SecurityUtil.generateToken(student.getId(), student.getEmail(), student.getRole());
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("token", token);
        res.put("user", student);
        return res;
    }
}
