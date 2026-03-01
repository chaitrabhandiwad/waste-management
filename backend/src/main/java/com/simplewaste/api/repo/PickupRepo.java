package com.simplewaste.api.repo;

import com.simplewaste.api.domain.Pickup;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PickupRepo extends JpaRepository<Pickup, Long> {
}
