package org.wilsonks.backend.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.wilsonks.backend.domain.enums.CandidateIntentOptionType;

import java.util.UUID;

@Entity
@Table(
        name = "candidate_intent_options",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_candidate_intent_option",
                        columnNames = {"candidate_intent_id", "option_type"}
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
public class CandidateIntentOption {

    @Id
    @GeneratedValue
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "candidate_intent_id",
            nullable = false
    )
    private CandidateIntent candidateIntent;

    @Enumerated(EnumType.STRING)
    @Column(name = "option_type", nullable = false, length = 50)
    private CandidateIntentOptionType optionType;
}
