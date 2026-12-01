package com.bookloop.exception;

public class NotFoundException extends BookLoopException {
    public NotFoundException(String message) {
        super(message, 404);
    }
}
