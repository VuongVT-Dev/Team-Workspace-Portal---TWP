package com.team.portal.config;

import com.team.portal.entity.User;
import com.team.portal.entity.enums.Role;
import com.team.portal.entity.enums.TeamRole;
import com.team.portal.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${APP_ADMIN_USERNAME:}")
    private String adminUsername;

    @Value("${APP_ADMIN_PASSWORD:}")
    private String adminPassword;

    @Value("${APP_ADMIN_FULL_NAME:Admin TWP}")
    private String adminFullName;

    @Value("${APP_ADMIN_EMAIL:admin@twp.local}")
    private String adminEmail;

    @Value("${APP_ADMIN_STUDENT_CODE:ADMIN001}")
    private String adminStudentCode;

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) {
            return;
        }

        if (!StringUtils.hasText(adminUsername) || !StringUtils.hasText(adminPassword)) {
            log.warn(
                    "Database has no users, but APP_ADMIN_USERNAME or APP_ADMIN_PASSWORD is not configured. "
                            + "Set both environment variables to bootstrap the initial Admin account."
            );
            return;
        }

        String normalizedUsername = adminUsername.trim();
        log.info("Initializing clean database with Admin account from environment variables...");

        User admin = User.builder()
                .username(normalizedUsername)
                .passwordHash(passwordEncoder.encode(adminPassword))
                .fullName(StringUtils.hasText(adminFullName) ? adminFullName.trim() : "Admin TWP")
                .email(StringUtils.hasText(adminEmail) ? adminEmail.trim() : "admin@twp.local")
                .studentCode(StringUtils.hasText(adminStudentCode) ? adminStudentCode.trim() : "ADMIN001")
                .avatarUrl("https://api.dicebear.com/7.x/bottts/svg?seed=" + normalizedUsername)
                .role(Role.ADMIN)
                .teamRole(TeamRole.TEAM_LEADER)
                .build();

        userRepository.save(admin);
        log.info("Initial Admin account created successfully.");
    }
}
