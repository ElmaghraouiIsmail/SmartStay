package com.smartstay.reservationservice.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.time.LocalDate;

public record CreateReservationRequest(
        @NotNull @Positive Long roomId,
        @NotBlank String guestName,
        @NotBlank @Email String guestEmail,
        @NotNull LocalDate checkInDate,
        @NotNull LocalDate checkOutDate
) {}