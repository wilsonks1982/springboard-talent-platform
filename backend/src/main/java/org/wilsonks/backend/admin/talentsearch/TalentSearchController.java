package org.wilsonks.backend.admin.talentsearch;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import org.springframework.data.domain.Page;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin/talent-search")
@Validated
public class TalentSearchController {

    private final TalentSearchService talentSearchService;

    public TalentSearchController(TalentSearchService talentSearchService) {
        this.talentSearchService = talentSearchService;
    }

    @GetMapping
    public Page<TalentSearchResult> search(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) String desiredTitle,
            @RequestParam(required = false) @Min(0) Integer noticePeriodMax,
            @RequestParam(defaultValue = "NEWEST") TalentSearchSort sort,
            @RequestParam(defaultValue = "PROFILE") TalentSearchScope searchIn,
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "25") @Min(1) @Max(100) int size
    ) {
        return talentSearchService.search(
                q, location, desiredTitle, noticePeriodMax, sort, searchIn, page, size
        );
    }
}
