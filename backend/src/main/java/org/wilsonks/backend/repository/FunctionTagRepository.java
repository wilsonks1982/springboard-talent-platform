package org.wilsonks.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.wilsonks.backend.domain.FunctionTag;

import java.util.UUID;

public interface FunctionTagRepository extends JpaRepository<FunctionTag, UUID> {
}