package com.smartstay.reservationservice.service;

public record ReservationNotificationEvent(
        Long reservationId,
        String guestEmail,
        String message,
        String type
) {
}