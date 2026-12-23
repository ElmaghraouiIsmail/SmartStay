package com.smartstay.notificationservice.repository;

import com.smartstay.notificationservice.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    List<Notification> findAllByOrderByCreatedAtDesc();

    List<Notification> findByGuestEmailIgnoreCaseOrderByCreatedAtDesc(String guestEmail);
}