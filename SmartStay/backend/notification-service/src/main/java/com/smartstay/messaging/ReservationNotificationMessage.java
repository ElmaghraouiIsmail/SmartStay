package com.smartstay.messaging;

public record ReservationNotificationMessage(
        Long reservationId,
        String guestEmail,
        String message,
        String type
) {
}