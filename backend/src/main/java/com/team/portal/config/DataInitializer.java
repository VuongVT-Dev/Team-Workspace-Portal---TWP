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

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${APP_ADMIN_USERNAME:Admin_TWP}")
    private String adminUsername;

    @Value("${APP_ADMIN_PASSWORD:83Ge@03621}")
    private String adminPassword;

    @Value("${APP_ADMIN_FULL_NAME:Admin TWP}")
    private String adminFullName;

    @Value("${APP_ADMIN_EMAIL:admin@twp.local}")
    private String adminEmail;

    @Value("${APP_ADMIN_STUDENT_CODE:ADMIN001}")
    private String adminStudentCode;

    @Override
    public void run(String... args) {
        if (userRepository.count() == 0) {
            log.info("Initializing clean database with default Admin account: {}", adminUsername);
            User admin = User.builder()
                    .username(adminUsername)
                    .passwordHash(passwordEncoder.encode(adminPassword))
                    .fullName(adminFullName)
                    .email(adminEmail)
                    .studentCode(adminStudentCode)
                    .avatarUrl("https://api.dicebear.com/7.x/bottts/svg?seed=" + adminUsername)
                    .role(Role.ADMIN)
                    .teamRole(TeamRole.TEAM_LEADER)
                    .build();

            userRepository.save(admin);
            log.info("Default Admin account '{}' created successfully.", adminUsername);
        }
    }
}
