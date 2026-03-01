package com.simplewaste.api.graphql;

import com.simplewaste.api.domain.Company;
import com.simplewaste.api.domain.Invoice;
import com.simplewaste.api.domain.Pickup;
import com.simplewaste.api.domain.TimeEntry;
import com.simplewaste.api.repo.CompanyRepo;
import com.simplewaste.api.repo.InvoiceRepo;
import com.simplewaste.api.repo.PickupRepo;
import com.simplewaste.api.repo.TimeEntryRepo;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.graphql.data.method.annotation.MutationMapping;
import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.stereotype.Controller;

@Controller
public class ApiController {
  private final CompanyRepo companyRepo;
  private final PickupRepo pickupRepo;
  private final TimeEntryRepo timeEntryRepo;
  private final InvoiceRepo invoiceRepo;

  public ApiController(CompanyRepo companyRepo, PickupRepo pickupRepo, TimeEntryRepo timeEntryRepo, InvoiceRepo invoiceRepo) {
    this.companyRepo = companyRepo;
    this.pickupRepo = pickupRepo;
    this.timeEntryRepo = timeEntryRepo;
    this.invoiceRepo = invoiceRepo;
  }

  @QueryMapping
  public List<Company> companies() { return companyRepo.findAll(); }

  @QueryMapping
  public List<Pickup> pickups() { return pickupRepo.findAll(); }

  @QueryMapping
  public List<TimeEntry> timeEntries() { return timeEntryRepo.findAll(); }

  @QueryMapping
  public List<Invoice> invoices() { return invoiceRepo.findAll(); }

  @MutationMapping
  public Company addCompany(@Argument AddCompanyInput input) {
    Company c = new Company();
    c.setName(input.name());
    return companyRepo.save(c);
  }

  @MutationMapping
  public Pickup addPickup(@Argument AddPickupInput input) {
    Pickup p = new Pickup();
    p.setCompanyId(input.companyId());
    p.setPickupDate(LocalDate.parse(input.pickupDate()));
    p.setStatus("PLANNED");
    return pickupRepo.save(p);
  }

  @MutationMapping
  public Pickup markPickupDone(@Argument Long pickupId) {
    Pickup p = pickupRepo.findById(pickupId).orElseThrow();
    p.setStatus("DONE");
    return pickupRepo.save(p);
  }

  @MutationMapping
  public TimeEntry clockIn(@Argument ClockInInput input) {
    TimeEntry t = new TimeEntry();
    t.setPickupId(input.pickupId());
    t.setStartTime(OffsetDateTime.parse(input.startTime()));
    return timeEntryRepo.save(t);
  }

  @MutationMapping
  public TimeEntry clockOut(@Argument ClockOutInput input) {
    TimeEntry t = timeEntryRepo.findById(input.timeEntryId()).orElseThrow();
    t.setEndTime(OffsetDateTime.parse(input.endTime()));
    return timeEntryRepo.save(t);
  }

  @MutationMapping
  public Invoice addInvoice(@Argument AddInvoiceInput input) {
    Invoice i = new Invoice();
    i.setCompanyId(input.companyId());
    i.setAmount(BigDecimal.valueOf(input.amount()));
    i.setStatus("OPEN");
    return invoiceRepo.save(i);
  }

  @MutationMapping
  public Invoice markInvoicePaid(@Argument Long invoiceId) {
    Invoice i = invoiceRepo.findById(invoiceId).orElseThrow();
    i.setStatus("PAID");
    return invoiceRepo.save(i);
  }
}
