package com.smartstay.reservationservice.service;

import com.smartstay.reservationservice.dto.CreateReservationRequest;
import com.smartstay.reservationservice.dto.RoomResponse;
import com.smartstay.reservationservice.entity.Reservation;
import com.smartstay.reservationservice.entity.ReservationStatus;
import com.smartstay.reservationservice.repository.ReservationRepository;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class ReservationService {

    private final ReservationRepository repository;
    private final RestClient roomRestClient;
    private final ApplicationEventPublisher eventPublisher;

    public ReservationService(
            ReservationRepository repository,
            @Qualifier("roomRestClient") RestClient roomRestClient,
            ApplicationEventPublisher eventPublisher) {
        this.repository = repository;
        this.roomRestClient = roomRestClient;
        this.eventPublisher = eventPublisher;
    }

    @Transactional
    public Reservation createReservation(CreateReservationRequest request) {

        if (!request.checkInDate().isBefore(request.checkOutDate())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Check-in date must be before check-out date");
        }

        RoomResponse room;

        try {
            room = roomRestClient.get()
                    .uri("/api/rooms/{id}", request.roomId())
                    .retrieve()
                    .body(RoomResponse.class);
        } catch (RestClientException exception) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Room does not exist or Room Service is unavailable");
        }

        if (room == null || !room.active()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Room is not available for booking");
        }

        boolean conflict = repository
                .existsByRoomIdAndStatusAndCheckInDateLessThanAndCheckOutDateGreaterThan(
                        request.roomId(),
                        ReservationStatus.CONFIRMED,
                        request.checkOutDate(),
                        request.checkInDate()
                );

        if (conflict) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Room is already reserved for the selected dates");
        }

        long nights = ChronoUnit.DAYS.between(
                request.checkInDate(), request.checkOutDate());

        BigDecimal totalPrice = room.pricePerNight()
                .multiply(BigDecimal.valueOf(nights));

        Reservation reservation = new Reservation();
        reservation.setRoomId(room.id());
        reservation.setGuestName(request.guestName());
        reservation.setGuestEmail(request.guestEmail());
        reservation.setCheckInDate(request.checkInDate());
        reservation.setCheckOutDate(request.checkOutDate());
        reservation.setTotalPrice(totalPrice);
        reservation.setStatus(ReservationStatus.CONFIRMED);

        Reservation savedReservation = repository.save(reservation);

        eventPublisher.publishEvent(new ReservationNotificationEvent(
                savedReservation.getId(),
                savedReservation.getGuestEmail(),
                "Your reservation #" + savedReservation.getId()
                        + " has been confirmed! We look forward to welcoming you.",
                "BOOKING_CONFIRMED"
        ));

        return savedReservation;
    }

    public List<Reservation> getAllReservations() {
        return repository.findAllByOrderByCreatedAtDesc();
    }

    public List<Reservation> getReservationsByEmail(String email) {
        return repository.findByGuestEmailIgnoreCaseOrderByCreatedAtDesc(email);
    }

    public Reservation getReservation(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Reservation not found"));
    }

    @Transactional
    public Reservation cancelReservation(Long id) {
        Reservation reservation = getReservation(id);

        if (reservation.getStatus() == ReservationStatus.CANCELLED) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Reservation is already cancelled");
        }

        reservation.setStatus(ReservationStatus.CANCELLED);
        Reservation savedReservation = repository.save(reservation);

        eventPublisher.publishEvent(new ReservationNotificationEvent(
                savedReservation.getId(),
                savedReservation.getGuestEmail(),
                "Your reservation #" + savedReservation.getId()
                        + " has been cancelled.",
                "BOOKING_CANCELLED"
        ));

        return savedReservation;
    }
}