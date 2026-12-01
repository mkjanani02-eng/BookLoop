package com.bookloop.exception;

public class ValidationException extends BookLoopException {
    public ValidationException(String message) {
        super(message, 400);
    }
}
