package com.bizpilot.backend.company.repository;

import com.bizpilot.backend.company.entity.Invoice;
import com.bizpilot.backend.company.entity.InvoiceItem;
import com.bizpilot.backend.company.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InvoiceItemRepository
        extends JpaRepository<InvoiceItem, Long> {

    List<InvoiceItem> findByInvoice(
            Invoice invoice
    );

    List<InvoiceItem> findByProduct(
            Product product
    );

    void deleteByInvoice(
            Invoice invoice
    );
}