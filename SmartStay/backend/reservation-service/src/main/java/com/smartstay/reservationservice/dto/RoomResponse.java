package com.smartstay.reservationservice.dto;

import java.math.BigDecimal;

public record RoomResponse(
        Long id,
        String roomNumber,
        String type,
        String description,
        BigDecimal pricePerNight,
        int capacity,
        boolean active
) {}