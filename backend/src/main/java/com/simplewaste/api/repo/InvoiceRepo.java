package com.simplewaste.api.repo;

import com.simplewaste.api.domain.Invoice;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InvoiceRepo extends JpaRepository<Invoice, Long> {
}
