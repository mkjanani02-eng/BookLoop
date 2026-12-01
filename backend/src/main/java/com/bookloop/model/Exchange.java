package com.bookloop.model;

import java.util.ArrayList;
import java.util.List;

public class Exchange {
    private long id;
    private String exchangeCode;
    private String exchangeType;
    private String status;
    private int totalCreditBalance;
    private boolean demo;
    private String createdAt;
    private String completedAt;
    private List<ExchangeParticipant> participants = new ArrayList<>();

    public long getId() { return id; }
    public void setId(long id) { this.id = id; }

    public String getExchangeCode() { return exchangeCode; }
    public void setExchangeCode(String exchangeCode) { this.exchangeCode = exchangeCode; }

    public String getExchangeType() { return exchangeType; }
    public void setExchangeType(String exchangeType) { this.exchangeType = exchangeType; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public int getTotalCreditBalance() { return totalCreditBalance; }
    public void setTotalCreditBalance(int totalCreditBalance) { this.totalCreditBalance = totalCreditBalance; }

    public boolean isDemo() { return demo; }
    public void setDemo(boolean demo) { this.demo = demo; }

    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }

    public String getCompletedAt() { return completedAt; }
    public void setCompletedAt(String completedAt) { this.completedAt = completedAt; }

    public List<ExchangeParticipant> getParticipants() { return participants; }
    public void setParticipants(List<ExchangeParticipant> participants) { this.participants = participants; }
}
