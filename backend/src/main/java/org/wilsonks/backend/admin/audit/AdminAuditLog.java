package org.wilsonks.backend.admin.audit;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "admin_audit_logs")
@Getter @Setter @NoArgsConstructor
public class AdminAuditLog {
    @Id
    @Column(name = "log_id", nullable = false, updatable = false)
    private UUID logId;
    @Column(name = "admin_email", nullable = false, updatable = false, length = 255)
    private String adminEmail;
    @Column(name = "action", nullable = false, updatable = false, length = 100)
    private String action;
    @Column(name = "entity_type", nullable = false, updatable = false, length = 100)
    private String entityType;
    @Column(name = "entity_id", nullable = false, updatable = false, length = 100)
    private String entityId;
    @Column(name = "occurred_at", nullable = false, updatable = false)
    private OffsetDateTime occurredAt;
    @Column(name = "note", updatable = false, columnDefinition = "TEXT")
    private String note;
    @PrePersist void initialize() {
        if (logId == null) logId = UUID.randomUUID();
        if (occurredAt == null) occurredAt = OffsetDateTime.now();
    }
}
