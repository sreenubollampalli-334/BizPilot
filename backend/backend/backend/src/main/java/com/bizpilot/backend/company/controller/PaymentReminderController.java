package com.bizpilot.backend.company.controller;

import com.bizpilot.backend.company.dto.PaymentReminderResponse;
import com.bizpilot.backend.company.service.PaymentReminderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping(
        "/api/companies/{companyId}/payment-reminders"
)
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class PaymentReminderController {

    private final PaymentReminderService
            paymentReminderService;


    // =========================================================
    // GET PAYMENT REMINDERS
    // =========================================================

    @Operation(
            summary = "Get payment reminders"
    )
    @GetMapping
    public ResponseEntity<List<PaymentReminderResponse>>
    getReminders(
            @PathVariable Long companyId,
            Authentication authentication
    ) {

        return ResponseEntity.ok(
                paymentReminderService.getReminders(
                        companyId,
                        authentication.getName()
                )
        );
    }
}