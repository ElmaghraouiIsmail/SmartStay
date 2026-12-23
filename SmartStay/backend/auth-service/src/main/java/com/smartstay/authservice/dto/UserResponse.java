package com.smartstay.authservice.dto;

import com.smartstay.authservice.entity.Role;
import java.time.LocalDateTime;

public record UserResponse(
        Long id,
        String fullName,
        String email,
        Role role,
        LocalDateTime createdAt
) {
}