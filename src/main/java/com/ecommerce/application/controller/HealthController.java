package com.ecommerce.application.controller;

import com.ecommerce.application.dto.response.ApiResponse;
import lombok.RequiredArgsConstructor;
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
            return ResponseEntity.ok(ApiResponse.success("200 Ok", "Application is running"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error("Application is down, due to some error, we are working to fix the issues, please bear with us"));
        }
    }
}
