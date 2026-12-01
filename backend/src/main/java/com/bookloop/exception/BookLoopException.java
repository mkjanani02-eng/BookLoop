package com.bookloop.exception;

public class BookLoopException extends RuntimeException {
    private final int statusCode;

    public BookLoopException(String message, int statusCode) {
        super(message);
        this.statusCode = statusCode;
    }

    public int getStatusCode() {
        return statusCode;
    }
}
