package com.smartstay.reservationservice.service;

import com.smartstay.messaging.ReservationNotificationMessage;
import com.smartstay.reservationservice.config.RabbitMQProducerConfig;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.AmqpException;
import org.springframework.amqp.core.MessageDeliveryMode;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
public class ReservationNotificationPublisher {

    private static final Logger logger =
            LoggerFactory.getLogger(ReservationNotificationPublisher.class);

    private final RabbitTemplate rabbitTemplate;

    public ReservationNotificationPublisher(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void publishReservationNotification(ReservationNotificationEvent event) {

        String routingKey = switch (event.type()) {
            case "BOOKING_CONFIRMED" -> "reservation.confirmed";
            case "BOOKING_CANCELLED" -> "reservation.cancelled";
            default -> null;
        };

        if (routingKey == null) {
            logger.warn(
                    "Unknown notification type '{}' for reservation {}",
                    event.type(),
                    event.reservationId()
            );
            return;
        }

        ReservationNotificationMessage message =
                new ReservationNotificationMessage(
                        event.reservationId(),
                        event.guestEmail(),
                        event.message(),
                        event.type()
                );

        try {
            rabbitTemplate.convertAndSend(
                    RabbitMQProducerConfig.EXCHANGE,
                    routingKey,
                    message,
                    rabbitMessage -> {
                        rabbitMessage.getMessageProperties()
                                .setDeliveryMode(MessageDeliveryMode.PERSISTENT);
                        return rabbitMessage;
                    }
            );

            logger.info(
                    "Published {} event for reservation {}",
                    event.type(),
                    event.reservationId()
            );

        } catch (AmqpException exception) {
            logger.error(
                    "Could not publish notification for reservation {}. "
                            + "The reservation remains saved.",
                    event.reservationId(),
                    exception
            );
        }
    }
}