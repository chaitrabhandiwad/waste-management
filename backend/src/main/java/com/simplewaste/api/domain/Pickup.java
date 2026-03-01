package com.simplewaste.api.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import java.time.LocalDate;

@Entity
public class Pickup {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;
  private Long companyId;
  private LocalDate pickupDate;
  private String status;

  public Long getId() { return id; }
  public Long getCompanyId() { return companyId; }
  public void setCompanyId(Long companyId) { this.companyId = companyId; }
  public LocalDate getPickupDate() { return pickupDate; }
  public void setPickupDate(LocalDate pickupDate) { this.pickupDate = pickupDate; }
  public String getStatus() { return status; }
  public void setStatus(String status) { this.status = status; }
}
