
package org.wilsonks.backend.admin;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/v1/admin/employers")
@RequiredArgsConstructor
public class AdminEmployerDirectoryController {

    private final AdminEmployerDirectoryService directoryService;

    @GetMapping("/directory")
    public Page<AdminEmployerDirectoryResponse> searchDirectory(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String engagementStatus,
            @RequestParam(required = false) String engagementType,
            @RequestParam(required = false) String leadSource,

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate registeredFrom,

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate registeredTo,

            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "25") int size
    ) {
        AdminEmployerDirectoryFilter filter =
                new AdminEmployerDirectoryFilter(
                        q,
                        engagementStatus,
                        engagementType,
                        leadSource,
                        registeredFrom,
                        registeredTo
                );

        return directoryService.searchDirectory(filter, page, size);
    }
}
