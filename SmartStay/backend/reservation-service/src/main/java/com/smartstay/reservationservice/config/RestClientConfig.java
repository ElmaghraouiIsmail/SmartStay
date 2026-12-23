package com.smartstay.reservationservice.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;

@Configuration
public class RestClientConfig {

    @Bean("roomRestClient")
    public RestClient roomRestClient(
            @Value("${room.service.url}") String roomServiceUrl) {
        return RestClient.builder()
                .baseUrl(roomServiceUrl)
                .build();
    }
}