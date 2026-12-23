package com.smartstay.reservationservice.controller;

import com.smartstay.reservationservice.dto.CreateReservationRequest;
import com.smartstay.reservationservice.entity.Reservation;
import com.smartstay.reservationservice.service.ReservationService;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reservations")
public class ReservationController {

    private final ReservationService service;

    public ReservationController(ReservationService service) {
        this.service = service;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Reservation createReservation(
            @Valid @RequestBody CreateReservationRequest request) {
        return service.createReservation(request);
    }

    @GetMapping
    public List<Reservation> getReservations(
            @RequestParam(required = false) String email) {
        if (email != null && !email.isBlank()) {
            return service.getReservationsByEmail(email);
        }
        return service.getAllReservations();
    }

    @GetMapping("/{id}")
    public Reservation getReservation(@PathVariable Long id) {
        return service.getReservation(id);
    }

    @PatchMapping("/{id}/cancel")
    public Reservation cancelReservation(@PathVariable Long id) {
        return service.cancelReservation(id);
    }
}