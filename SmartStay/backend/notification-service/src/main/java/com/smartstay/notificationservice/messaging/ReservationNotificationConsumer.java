package com.smartstay.notificationservice.messaging;

import com.smartstay.messaging.ReservationNotificationMessage;
import com.smartstay.notificationservice.config.RabbitMQConsumerConfig;
import com.smartstay.notificationservice.dto.CreateNotificationRequest;
import com.smartstay.notificationservice.entity.NotificationType;
import com.smartstay.notificationservice.service.NotificationService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.AmqpRejectAndDontRequeueException;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class ReservationNotificationConsumer {

    private static final Logger logger =
            LoggerFactory.getLogger(ReservationNotificationConsumer.class);

    private final NotificationService notificationService;

    public ReservationNotificationConsumer(
            NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @RabbitListener(queues = RabbitMQConsumerConfig.QUEUE)
    public void consume(ReservationNotificationMessage message) {

        NotificationType type;

        try {
            type = NotificationType.valueOf(message.type());
        } catch (IllegalArgumentException | NullPointerException exception) {
            throw new AmqpRejectAndDontRequeueException(
                    "Unsupported notification type: " + message.type(),
                    exception
            );
        }

        CreateNotificationRequest request = new CreateNotificationRequest(
                message.reservationId(),
                message.guestEmail(),
                message.message(),
                type
        );

        notificationService.create(request);

        logger.info(
                "Notification {} processed for reservation {}",
                type,
                message.reservationId()
        );
    }
}