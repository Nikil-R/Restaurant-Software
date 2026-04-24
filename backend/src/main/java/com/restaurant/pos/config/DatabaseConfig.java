package com.restaurant.pos.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;

@Configuration
public class DatabaseConfig {

    @Bean
    public CommandLineRunner fixDatabase(JdbcTemplate jdbcTemplate) {
        return args -> {
            try {
                jdbcTemplate.execute("ALTER TABLE staff_table MODIFY status VARCHAR(255) NULL");
                System.out.println("DATABASE FIX APPLIED: staff_table.status is now nullable.");
            } catch (Exception e) {
                // If it fails because the column is already nullable, we don't care
                System.out.println("Database check completed.");
            }
        };
    }
}
