package com.smartstay.reservationservice.repository;

import com.smartstay.reservationservice.entity.Reservation;
import com.smartstay.reservationservice.entity.ReservationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface ReservationRepository extends JpaRepository<Reservation, Long> {

    List<Reservation> findAllByOrderByCreatedAtDesc();

    List<Reservation> findByGuestEmailIgnoreCaseOrderByCreatedAtDesc(String email);

    boolean existsByRoomIdAndStatusAndCheckInDateLessThanAndCheckOutDateGreaterThan(
            Long roomId,
            ReservationStatus status,
            LocalDate requestedCheckOut,
            LocalDate requestedCheckIn
    );
}