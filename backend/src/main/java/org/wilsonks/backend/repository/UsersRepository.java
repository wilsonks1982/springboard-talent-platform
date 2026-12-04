package org.wilsonks.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Lock;
import jakarta.persistence.LockModeType;
import org.wilsonks.backend.domain.User;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface UsersRepository extends JpaRepository<User, UUID>{
    Optional<User> findByEmailIgnoreCase(String email);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @org.springframework.data.jpa.repository.Query("select u from User u where u.userId = :userId")
    Optional<User> findByIdForUpdate(@org.springframework.data.repository.query.Param("userId") UUID userId);
    boolean existsByEmailIgnoreCase(String email);
    boolean existsByPhone(String phone);
}
