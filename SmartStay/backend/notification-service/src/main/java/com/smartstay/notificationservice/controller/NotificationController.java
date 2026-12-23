package com.smartstay.notificationservice.controller;

import com.smartstay.notificationservice.dto.CreateNotificationRequest;
import com.smartstay.notificationservice.entity.Notification;
import com.smartstay.notificationservice.service.NotificationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService service;

    public NotificationController(NotificationService service) {
        this.service = service;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Notification create(@Valid @RequestBody CreateNotificationRequest request) {
        return service.create(request);
    }

    @GetMapping
    public List<Notification> findAll(@RequestParam(required = false) String email) {
        return service.findAll(email);
    }

    @GetMapping("/{id}")
    public Notification findById(@PathVariable Long id) {
        return service.findById(id);
    }
}