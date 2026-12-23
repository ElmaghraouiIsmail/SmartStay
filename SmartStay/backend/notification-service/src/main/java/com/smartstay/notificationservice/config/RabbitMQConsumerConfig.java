package com.smartstay.notificationservice.config;

import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.core.QueueBuilder;
import org.springframework.amqp.core.TopicExchange;
import org.springframework.amqp.support.converter.JacksonJsonMessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class RabbitMQConsumerConfig {

    public static final String EXCHANGE = "smartstay.events";
    public static final String QUEUE = "notification.events";

    public static final String BOOKING_CONFIRMED =
            "reservation.confirmed";

    public static final String BOOKING_CANCELLED =
            "reservation.cancelled";

    @Bean
    public TopicExchange smartStayEventsExchange() {
        return new TopicExchange(EXCHANGE, true, false);
    }

    @Bean
    public Queue notificationQueue() {
        return QueueBuilder.durable(QUEUE).build();
    }

    @Bean
    public Binding bookingConfirmedBinding(
            Queue notificationQueue,
            TopicExchange smartStayEventsExchange) {
        return BindingBuilder.bind(notificationQueue)
                .to(smartStayEventsExchange)
                .with(BOOKING_CONFIRMED);
    }

    @Bean
    public Binding bookingCancelledBinding(
            Queue notificationQueue,
            TopicExchange smartStayEventsExchange) {
        return BindingBuilder.bind(notificationQueue)
                .to(smartStayEventsExchange)
                .with(BOOKING_CANCELLED);
    }

    @Bean
    public JacksonJsonMessageConverter jacksonJsonMessageConverter() {
        return new JacksonJsonMessageConverter();
    }
}