package com.bookloop.model;

public class ExchangeRequest {
    private long id;
    private long requesterId;
    private String requesterName;
    private String requesterDepartment;
    private long ownerId;
    private String ownerName;
    private String ownerDepartment;
    private long offeredBookId;
    private String offeredBookTitle;
    private int offeredBookCondition;
    private long requestedBookId;
    private String requestedBookTitle;
    private int requestedBookCondition;
    private int creditDifference;
    private String message;
    private String status;
    private String createdAt;
    private String updatedAt;

    public long getId() { return id; }
    public void setId(long id) { this.id = id; }

    public long getRequesterId() { return requesterId; }
    public void setRequesterId(long requesterId) { this.requesterId = requesterId; }

    public String getRequesterName() { return requesterName; }
    public void setRequesterName(String requesterName) { this.requesterName = requesterName; }

    public String getRequesterDepartment() { return requesterDepartment; }
    public void setRequesterDepartment(String requesterDepartment) { this.requesterDepartment = requesterDepartment; }

    public long getOwnerId() { return ownerId; }
    public void setOwnerId(long ownerId) { this.ownerId = ownerId; }

    public String getOwnerName() { return ownerName; }
    public void setOwnerName(String ownerName) { this.ownerName = ownerName; }

    public String getOwnerDepartment() { return ownerDepartment; }
    public void setOwnerDepartment(String ownerDepartment) { this.ownerDepartment = ownerDepartment; }

    public long getOfferedBookId() { return offeredBookId; }
    public void setOfferedBookId(long offeredBookId) { this.offeredBookId = offeredBookId; }

    public String getOfferedBookTitle() { return offeredBookTitle; }
    public void setOfferedBookTitle(String offeredBookTitle) { this.offeredBookTitle = offeredBookTitle; }

    public int getOfferedBookCondition() { return offeredBookCondition; }
    public void setOfferedBookCondition(int offeredBookCondition) { this.offeredBookCondition = offeredBookCondition; }

    public long getRequestedBookId() { return requestedBookId; }
    public void setRequestedBookId(long requestedBookId) { this.requestedBookId = requestedBookId; }

    public String getRequestedBookTitle() { return requestedBookTitle; }
    public void setRequestedBookTitle(String requestedBookTitle) { this.requestedBookTitle = requestedBookTitle; }

    public int getRequestedBookCondition() { return requestedBookCondition; }
    public void setRequestedBookCondition(int requestedBookCondition) { this.requestedBookCondition = requestedBookCondition; }

    public int getCreditDifference() { return creditDifference; }
    public void setCreditDifference(int creditDifference) { this.creditDifference = creditDifference; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }

    public String getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(String updatedAt) { this.updatedAt = updatedAt; }
}
