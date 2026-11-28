package com.ecommerce.application.monitoring;

import io.micrometer.core.instrument.simple.SimpleMeterRegistry;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;

class MonitoringComponentsTest {

    @Test
    void ecommerceMetrics_recordsCountersAndRevenue() {
        SimpleMeterRegistry registry = new SimpleMeterRegistry();
        EcommerceMetrics metrics = new EcommerceMetrics(registry);

        metrics.recordOrderCreated("registered", new BigDecimal("5400.00"));
        metrics.recordRateLimitExceeded("login");
        metrics.recordSafePayWebhook("invalid_signature", "unknown");
        metrics.recordException("RuntimeException", 400);

        assertThat(registry.get("ecommerce_orders_created_total")
                .tag("customer_type", "registered").counter().count()).isEqualTo(1.0);
        assertThat(registry.get("ecommerce_orders_revenue_pkr_total")
                .tag("customer_type", "registered").counter().count()).isEqualTo(5400.0);
        assertThat(registry.get("ecommerce_rate_limit_exceeded_total")
                .tag("action", "login").counter().count()).isEqualTo(1.0);
        assertThat(registry.get("ecommerce_safepay_webhooks_total")
                .tag("outcome", "invalid_signature").counter().count()).isEqualTo(1.0);
        assertThat(registry.get("ecommerce_exceptions_total")
                .tag("status", "400").counter().count()).isEqualTo(1.0);
    }

    @Test
    void requestLoggingFilter_propagatesOrGeneratesRequestId() throws Exception {
        RequestLoggingFilter filter = new RequestLoggingFilter();
        MockHttpServletRequest request = new MockHttpServletRequest("GET", "/api/products");
        MockHttpServletResponse response = new MockHttpServletResponse();

        filter.doFilter(request, response, new MockFilterChain());

        assertThat(response.getHeader(RequestLoggingFilter.REQUEST_ID_HEADER)).isNotBlank();
    }
}
