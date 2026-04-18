package com.bankingsystem.banking_system.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

/**
 * CORS configuration to allow Angular dev server (localhost:4200)
 * to communicate with the Spring Boot backend (localhost:8080).
 *
 * ADD THIS FILE to your Spring Boot project at:
 * src/main/java/com/bankingsystem/banking_system/config/CorsConfig.java
 *
 * ALSO update SecurityConfig.java to add:
 *   http.cors(cors -> cors.configurationSource(corsConfigurationSource()))
 * before the .csrf(...) line, and inject CorsConfigurationSource.
 */
@Configuration
public class CorsConfig {

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();

        // Allow Angular dev server
        config.setAllowedOrigins(List.of(
            "http://localhost:4200",
            "http://localhost:4201"   // fallback port
        ));

        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));

        config.setAllowedHeaders(List.of(
            "Authorization",
            "Content-Type",
            "Accept",
            "X-Requested-With"
        ));

        // Allow the Authorization header to be read by the browser
        config.setExposedHeaders(List.of("Authorization"));

        config.setAllowCredentials(false); // We use JWT in headers, not cookies

        config.setMaxAge(3600L); // Cache preflight response for 1 hour

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}
