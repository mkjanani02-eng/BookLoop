package com.bookloop.exception;

public class UnauthorizedException extends BookLoopException {
    public UnauthorizedException(String message) {
        super(message, 401);
    }
}
