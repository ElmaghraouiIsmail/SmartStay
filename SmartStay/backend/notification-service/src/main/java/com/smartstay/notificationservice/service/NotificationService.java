package com.smartstay.notificationservice.service;

import com.smartstay.notificationservice.dto.CreateNotificationRequest;
import com.smartstay.notificationservice.entity.Notification;
import com.smartstay.notificationservice.repository.NotificationRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository repository;

    public NotificationService(NotificationRepository repository) {
        this.repository = repository;
    }

    public Notification create(CreateNotificationRequest request) {
        Notification notification = new Notification();
        notification.setReservationId(request.reservationId());
        notification.setGuestEmail(request.guestEmail());
        notification.setMessage(request.message());
        notification.setType(request.type());
        notification.setCreatedAt(LocalDateTime.now());
        notification.setRead(false);

        return repository.save(notification);
    }

    public List<Notification> findAll(String email) {
        if (email == null || email.isBlank()) {
            return repository.findAllByOrderByCreatedAtDesc();
        }
        return repository.findByGuestEmailIgnoreCaseOrderByCreatedAtDesc(email);
    }

    public Notification findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Notification not found"));
    }
}