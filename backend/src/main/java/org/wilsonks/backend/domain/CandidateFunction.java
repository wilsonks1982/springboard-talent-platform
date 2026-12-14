
package org.wilsonks.backend.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(
        name = "candidate_functions",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_candidate_function",
                        columnNames = {
                                "candidate_user_id",
                                "function_tag_id"
                        }
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
public class CandidateFunction {

    @Id
    @GeneratedValue
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "candidate_user_id",
            nullable = false
    )
    private Candidate candidate;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "function_tag_id",
            nullable = false
    )
    private FunctionTag functionTag;
}
