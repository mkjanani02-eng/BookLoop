package com.bookloop.service;

import com.bookloop.model.Exchange;
import com.bookloop.model.ExchangeRequest;

public interface ExchangeOperations {
    ExchangeRequest createRequest(long requesterId, long offeredBookId, long requestedBookId, String message);
    ExchangeRequest handleRequestAction(long actorId, long requestId, String action);
    Exchange confirmCycleParticipant(long studentId, long exchangeId);
    Exchange rejectCycle(long studentId, long exchangeId);
}
