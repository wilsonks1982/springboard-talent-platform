package org.wilsonks.backend.domain;


import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(
        name = "candidate_intents",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_candidate_intent_candidate",
                        columnNames = "candidate_user_id"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
public class CandidateIntent {

    @Id
    @GeneratedValue
    private UUID id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "candidate_user_id",
            nullable = false,
            unique = true
    )
    private Candidate candidate;

    @OneToMany(
            mappedBy = "candidateIntent",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    private List<CandidateIntentOption> options = new ArrayList<>();

    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt;

    @PrePersist
    void create() {
        OffsetDateTime now = OffsetDateTime.now();
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    void update() {
        updatedAt = OffsetDateTime.now();
    }
}
