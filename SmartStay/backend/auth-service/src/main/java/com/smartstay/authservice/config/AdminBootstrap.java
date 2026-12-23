package com.smartstay.authservice.config;

import com.smartstay.authservice.entity.Role;
import com.smartstay.authservice.entity.User;
import com.smartstay.authservice.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.util.Locale;

@Component
public class AdminBootstrap implements ApplicationRunner {

    private static final Logger logger =
            LoggerFactory.getLogger(AdminBootstrap.class);

    private final UserRepository repository;
    private final PasswordEncoder passwordEncoder;
    private final String email;
    private final String password;

    public AdminBootstrap(
            UserRepository repository,
            PasswordEncoder passwordEncoder,
            @Value("${app.admin.email:}") String email,
            @Value("${app.admin.password:}") String password) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
        this.email = email;
        this.password = password;
    }

    @Override
    public void run(ApplicationArguments args) {

        if (email.isBlank() || password.isBlank()) {
            logger.info("Admin bootstrap skipped: credentials not configured.");
            return;
        }

        if (password.getBytes(StandardCharsets.UTF_8).length < 12 ||
                password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new IllegalStateException(
                    "Admin password must contain between 12 and 72 UTF-8 bytes."
            );
        }

        String normalizedEmail = email.trim().toLowerCase(Locale.ROOT);

        if (repository.existsByEmailIgnoreCase(normalizedEmail)) {
            logger.info("Admin bootstrap skipped: account already exists.");
            return;
        }

        User admin = new User(
                "SmartStay Administrator",
                normalizedEmail,
                passwordEncoder.encode(password),
                Role.ADMIN
        );

        repository.save(admin);

        logger.info("Initial administrator account created successfully.");
    }
}