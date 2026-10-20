package org.wilsonks.backend.service;

import com.azure.storage.blob.BlobClient;
import com.azure.storage.blob.BlobContainerClient;
import com.azure.storage.blob.models.BlobHttpHeaders;
import org.springframework.context.annotation.Profile;
import org.springframework.core.io.InputStreamResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Locale;

@Service
@Profile("azure")
public class AzureBlobDocumentStorageService
        implements DocumentStorageService {

    private final BlobContainerClient containerClient;

    public AzureBlobDocumentStorageService(
            BlobContainerClient containerClient) {
        this.containerClient = containerClient;
    }

    @Override
    public String store(
            String candidateEmail,
            String documentName,
            MultipartFile file) throws IOException {

        String emailDirectory =
                candidateEmail.trim().toLowerCase(Locale.ROOT);

        String storageKey = "candidates/"
                + emailDirectory + "/"
                + documentName + ".pdf";

        validateStorageKey(storageKey);

        BlobClient blobClient =
                containerClient.getBlobClient(storageKey);

        BlobHttpHeaders headers = new BlobHttpHeaders()
                .setContentType(
                        file.getContentType() != null
                                ? file.getContentType()
                                : "application/pdf");

        try (var inputStream = file.getInputStream()) {
            blobClient.upload(inputStream, file.getSize(), true);
        }

        blobClient.setHttpHeaders(headers);

        return storageKey;
    }

    @Override
    public void delete(String storageKey) throws IOException {
        validateStorageKey(storageKey);

        containerClient
                .getBlobClient(storageKey)
                .deleteIfExists();
    }

    @Override
    public Resource load(String storageKey) throws IOException {
        validateStorageKey(storageKey);

        BlobClient blobClient =
                containerClient.getBlobClient(storageKey);

        if (!blobClient.exists()) {
            throw new java.io.FileNotFoundException(
                    "Document not found");
        }

        return new InputStreamResource(
                blobClient.openInputStream());
    }

    private void validateStorageKey(String storageKey) {
        if (storageKey == null
                || storageKey.isBlank()
                || storageKey.startsWith("/")
                || storageKey.contains("\\")
                || storageKey.contains("..")) {
            throw new IllegalArgumentException(
                    "Invalid document storage key");
        }
    }
}