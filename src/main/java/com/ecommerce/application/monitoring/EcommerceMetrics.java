package com.ecommerce.application.monitoring;

import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.MeterRegistry;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
public class EcommerceMetrics {

    private final MeterRegistry meterRegistry;

    public EcommerceMetrics(MeterRegistry meterRegistry) {
        this.meterRegistry = meterRegistry;
    }

    public void recordOrderCreated(String customerType, BigDecimal totalAmountPkr) {
        Counter.builder("ecommerce_orders_created_total")
                .description("Total number of e-commerce orders created")
                .tag("customer_type", sanitize(customerType))
                .register(meterRegistry)
                .increment();

        if (totalAmountPkr != null && totalAmountPkr.compareTo(BigDecimal.ZERO) > 0) {
            Counter.builder("ecommerce_orders_revenue_pkr_total")
                    .description("Cumulative order value in PKR")
                    .tag("customer_type", sanitize(customerType))
                    .register(meterRegistry)
                    .increment(totalAmountPkr.doubleValue());
        }
    }

    public void recordOrderStatusTransition(String fromStatus, String toStatus) {
        Counter.builder("ecommerce_orders_status_transitions_total")
                .description("Order status transitions")
                .tag("from", sanitize(fromStatus))
                .tag("to", sanitize(toStatus))
                .register(meterRegistry)
                .increment();
    }

    public void recordInsufficientStock() {
        Counter.builder("ecommerce_orders_insufficient_stock_total")
                .description("Checkout attempts rejected due to insufficient stock")
                .register(meterRegistry)
                .increment();
    }

    public void recordReturnRequested(String resolution) {
        Counter.builder("ecommerce_returns_requested_total")
                .description("Customer return or exchange requests submitted")
                .tag("resolution", sanitize(resolution))
                .register(meterRegistry)
                .increment();
    }

    public void recordAuthEvent(String action, String outcome) {
        Counter.builder("ecommerce_auth_events_total")
                .description("Authentication and account lifecycle events")
                .tag("action", sanitize(action))
                .tag("outcome", sanitize(outcome))
                .register(meterRegistry)
                .increment();
    }

    public void recordRateLimitExceeded(String action) {
        Counter.builder("ecommerce_rate_limit_exceeded_total")
                .description("Requests rejected by Redis rate limiter (HTTP 429)")
                .tag("action", sanitize(action))
                .register(meterRegistry)
                .increment();
    }

    public void recordSafePayWebhook(String outcome, String eventType) {
        Counter.builder("ecommerce_safepay_webhooks_total")
                .description("SafePay payment webhook events processed")
                .tag("outcome", sanitize(outcome))
                .tag("event_type", sanitize(eventType))
                .register(meterRegistry)
                .increment();
    }

    public void recordEmailEvent(String emailType, String outcome) {
        Counter.builder("ecommerce_emails_total")
                .description("Transactional emails sent or failed")
                .tag("type", sanitize(emailType))
                .tag("outcome", sanitize(outcome))
                .register(meterRegistry)
                .increment();
    }

    public void recordExternalError(String integration) {
        Counter.builder("ecommerce_external_errors_total")
                .description("Errors from external third-party integrations")
                .tag("integration", sanitize(integration))
                .register(meterRegistry)
                .increment();
    }

    public void recordException(String exceptionType, int httpStatus) {
        Counter.builder("ecommerce_exceptions_total")
                .description("Application exceptions handled by GlobalExceptionHandler")
                .tag("exception", sanitize(exceptionType))
                .tag("status", String.valueOf(httpStatus))
                .register(meterRegistry)
                .increment();
    }

    private String sanitize(String value) {
        return (value == null || value.isBlank()) ? "unknown" : value.trim().toLowerCase();
    }
}
