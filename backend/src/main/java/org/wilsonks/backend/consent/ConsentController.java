package org.wilsonks.backend.consent;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.util.*;

@RestController
@RequestMapping("/api/v1/consents")
public class ConsentController {
    private final ConsentService service;
    private final AgreementService agreementService;

    public ConsentController(
            ConsentService s,
            AgreementService agreementService
    ) {
        this.service = s;
        this.agreementService = agreementService;
    }

    @GetMapping("/version")
    public String getVersion() {
        return "1.0";
    }

    @GetMapping("/current")
    public List<ConsentDocument> current(){
        return service.current();
    }

    @PostMapping
    public Map<String,Object> accept(Authentication a, @Valid @RequestBody ConsentRequest r, HttpServletRequest req){
        service.accept((UUID)a.getPrincipal(), r, clientIp(req));

        return Map.of("accepted",true);
    }

    private String clientIp(HttpServletRequest r){
        String f=r.getHeader("X-Forwarded-For");
        return f==null?r.getRemoteAddr():f.split(",")[0].trim();
    }

    @GetMapping("/agreements/{type}")
    public AgreementResponse getAgreement(
            @PathVariable ConsentType type
    ) {
        try {
            return agreementService.getCurrentAgreement(type);
        } catch (IllegalStateException ex) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    ex.getMessage()
            );
        }
    }

    @GetMapping("/agreements/{type}/history")
    public List<AgreementResponse> getAgreementHistory(
            @PathVariable ConsentType type
    ) {
        return agreementService.getAgreementHistory(type);
    }


    @PostMapping("/admin/agreements")
    public ResponseEntity<AgreementResponse> publishAgreement(
            @Valid @RequestBody AgreementPublishRequest request
    ) {

        AgreementResponse response =
                agreementService.publishAgreement(
                        request.agreementType(),
                        request.version(),
                        request.title(),
                        request.summary(),
                        request.fullText()
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

}

