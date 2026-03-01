package com.simplewaste.api.repo;

import com.simplewaste.api.domain.TimeEntry;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TimeEntryRepo extends JpaRepository<TimeEntry, Long> {
}
