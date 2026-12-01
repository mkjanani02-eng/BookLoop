package com.bookloop.model;

public class Notification {
    private long id;
    private long studentId;
    private String type;
    private String title;
    private String message;
    private boolean read;
    private String relatedLink;
    private String createdAt;

    public long getId() { return id; }
    public void setId(long id) { this.id = id; }

    public long getStudentId() { return studentId; }
    public void setStudentId(long studentId) { this.studentId = studentId; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public boolean isRead() { return read; }
    public void setRead(boolean read) { this.read = read; }

    public String getRelatedLink() { return relatedLink; }
    public void setRelatedLink(String relatedLink) { this.relatedLink = relatedLink; }

    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
}
