package com.bookloop.model;

public class ExchangeParticipant {
    private long id;
    private long exchangeId;
    private long studentId;
    private String studentName;
    private String studentDepartment;
    private long fromStudentId;
    private String fromStudentName;
    private long givesBookId;
    private String givesBookTitle;
    private int givesCondition;
    private long receivesBookId;
    private String receivesBookTitle;
    private int receivesCondition;
    private int creditAdjustment;
    private boolean confirmed;

    public long getId() { return id; }
    public void setId(long id) { this.id = id; }

    public long getExchangeId() { return exchangeId; }
    public void setExchangeId(long exchangeId) { this.exchangeId = exchangeId; }

    public long getStudentId() { return studentId; }
    public void setStudentId(long studentId) { this.studentId = studentId; }

    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }

    public String getStudentDepartment() { return studentDepartment; }
    public void setStudentDepartment(String studentDepartment) { this.studentDepartment = studentDepartment; }

    public long getFromStudentId() { return fromStudentId; }
    public void setFromStudentId(long fromStudentId) { this.fromStudentId = fromStudentId; }

    public String getFromStudentName() { return fromStudentName; }
    public void setFromStudentName(String fromStudentName) { this.fromStudentName = fromStudentName; }

    public long getGivesBookId() { return givesBookId; }
    public void setGivesBookId(long givesBookId) { this.givesBookId = givesBookId; }

    public String getGivesBookTitle() { return givesBookTitle; }
    public void setGivesBookTitle(String givesBookTitle) { this.givesBookTitle = givesBookTitle; }

    public int getGivesCondition() { return givesCondition; }
    public void setGivesCondition(int givesCondition) { this.givesCondition = givesCondition; }

    public long getReceivesBookId() { return receivesBookId; }
    public void setReceivesBookId(long receivesBookId) { this.receivesBookId = receivesBookId; }

    public String getReceivesBookTitle() { return receivesBookTitle; }
    public void setReceivesBookTitle(String receivesBookTitle) { this.receivesBookTitle = receivesBookTitle; }

    public int getReceivesCondition() { return receivesCondition; }
    public void setReceivesCondition(int receivesCondition) { this.receivesCondition = receivesCondition; }

    public int getCreditAdjustment() { return creditAdjustment; }
    public void setCreditAdjustment(int creditAdjustment) { this.creditAdjustment = creditAdjustment; }

    public boolean isConfirmed() { return confirmed; }
    public void setConfirmed(boolean confirmed) { this.confirmed = confirmed; }
}
