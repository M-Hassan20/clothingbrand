package com.ecommerce.application.controller;

import com.ecommerce.application.dto.response.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/health")
@RequiredArgsConstructor
public class HealthController {
    @GetMapping
    public ResponseEntity<ApiResponse<String>> checkHealth(){
        try {
            return ResponseEntity.ok(ApiResponse.success("Application is running"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(ApiResponse.error("Service is temporarily unavailable"));
        }
    }
}
