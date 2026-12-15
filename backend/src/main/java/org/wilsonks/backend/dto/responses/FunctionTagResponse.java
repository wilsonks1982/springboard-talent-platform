package org.wilsonks.backend.dto.responses;

import org.wilsonks.backend.domain.FunctionTag;

import java.util.UUID;

public record FunctionTagResponse(
        UUID id,
        String name,
        String code
) {

    public static FunctionTagResponse of(FunctionTag tag) {
        return new FunctionTagResponse(
                tag.getId(),
                tag.getName(),
                tag.getCode()
        );
    }
}
