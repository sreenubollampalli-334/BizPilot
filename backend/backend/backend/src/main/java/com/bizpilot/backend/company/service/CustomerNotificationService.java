package com.bizpilot.backend.company.service;

import com.bizpilot.backend.Authentication.entity.User;
import com.bizpilot.backend.Authentication.repository.UserRepository;
import com.bizpilot.backend.company.dto.CustomerNotificationResponse;
import com.bizpilot.backend.company.entity.Customer;
import com.bizpilot.backend.company.entity.CustomerNotification;
import com.bizpilot.backend.company.repository.CustomerNotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CustomerNotificationService {

    private final CustomerNotificationRepository
            notificationRepository;

    private final UserRepository userRepository;


    // =========================================================
    // GET CUSTOMER NOTIFICATIONS
    // =========================================================

    @Transactional(readOnly = true)
    public List<CustomerNotificationResponse>
    getMyNotifications(
            String email
    ) {

        Customer customer =
                getCustomer(email);

        return notificationRepository
                .findByCustomerOrderByCreatedAtDesc(
                        customer
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }


    // =========================================================
    // UNREAD COUNT
    // =========================================================

    @Transactional(readOnly = true)
    public long getUnreadCount(
            String email
    ) {

        Customer customer =
                getCustomer(email);

        return notificationRepository
                .countByCustomerAndReadFalse(
                        customer
                );
    }


    // =========================================================
    // MARK ONE AS READ
    // =========================================================

    @Transactional
    public CustomerNotificationResponse
    markAsRead(
            Long notificationId,
            String email
    ) {

        Customer customer =
                getCustomer(email);

        CustomerNotification notification =
                notificationRepository
                        .findById(notificationId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Notification not found"
                                )
                        );

        if (!notification
                .getCustomer()
                .getId()
                .equals(customer.getId())) {

            throw new RuntimeException(
                    "You do not have access to this notification"
            );
        }

        if (!notification.isRead()) {

            notification.setRead(true);

            notification.setReadAt(
                    LocalDateTime.now()
            );

            notification =
                    notificationRepository.save(
                            notification
                    );
        }

        return toResponse(notification);
    }


    // =========================================================
    // MARK ALL AS READ
    // =========================================================

    @Transactional
    public void markAllAsRead(
            String email
    ) {

        Customer customer =
                getCustomer(email);

        List<CustomerNotification> notifications =
                notificationRepository
                        .findByCustomerAndReadFalseOrderByCreatedAtDesc(
                                customer
                        );

        LocalDateTime now =
                LocalDateTime.now();

        for (CustomerNotification notification :
                notifications) {

            notification.setRead(true);
            notification.setReadAt(now);
        }

        notificationRepository.saveAll(
                notifications
        );
    }


    // =========================================================
    // CREATE NOTIFICATION
    // =========================================================

    @Transactional
    public CustomerNotification createNotification(
            Customer customer,
            String type,
            String title,
            String message,
            Long referenceId,
            String referenceType
    ) {

        CustomerNotification notification =
                CustomerNotification.builder()
                        .customer(customer)
                        .type(type)
                        .title(title)
                        .message(message)
                        .referenceId(referenceId)
                        .referenceType(referenceType)
                        .read(false)
                        .build();

        return notificationRepository.save(
                notification
        );
    }


    // =========================================================
    // FIND CUSTOMER FROM LOGGED-IN USER
    // =========================================================

    private Customer getCustomer(
            String email
    ) {

        User user =
                userRepository
                        .findByEmail(email)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Authenticated user not found"
                                )
                        );

        Customer customer =
                user.getCustomer();

        if (customer == null) {

            throw new RuntimeException(
                    "Customer account is not linked"
            );
        }

        return customer;
    }


    // =========================================================
    // RESPONSE
    // =========================================================

    private CustomerNotificationResponse
    toResponse(
            CustomerNotification notification
    ) {

        return CustomerNotificationResponse
                .builder()
                .id(notification.getId())
                .type(notification.getType())
                .title(notification.getTitle())
                .message(notification.getMessage())
                .referenceId(
                        notification.getReferenceId()
                )
                .referenceType(
                        notification.getReferenceType()
                )
                .read(notification.isRead())
                .createdAt(
                        notification.getCreatedAt()
                )
                .readAt(
                        notification.getReadAt()
                )
                .build();
    }
}