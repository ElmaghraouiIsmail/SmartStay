package com.smartstay.notificationservice.dto;

import com.smartstay.notificationservice.entity.NotificationType;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record CreateNotificationRequest(
        @NotNull @Positive Long reservationId,
        @NotBlank @Email String guestEmail,
        @NotBlank String message,
        @NotNull NotificationType type
) {
}