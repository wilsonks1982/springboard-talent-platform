package org.wilsonks.backend.config;

import com.azure.identity.DefaultAzureCredentialBuilder;
import com.azure.storage.blob.BlobContainerClient;
import com.azure.storage.blob.BlobServiceClientBuilder;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

@Configuration
@Profile("azure")
public class BlobStorageConfig {

    @Bean
    public BlobContainerClient blobContainerClient(
            @Value("${app.storage.blob.endpoint}") String endpoint,
            @Value("${app.storage.blob.container}") String container,
            @Value("${AZURE_CLIENT_ID}") String clientId) {

        var credential = new DefaultAzureCredentialBuilder()
                .managedIdentityClientId(clientId)
                .build();

        return new BlobServiceClientBuilder()
                .endpoint(endpoint)
                .credential(credential)
                .buildClient()
                .getBlobContainerClient(container);
    }
}