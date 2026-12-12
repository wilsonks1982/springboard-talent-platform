package org.wilsonks.backend.service;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.io.InputStream;

/**
 * Extracts selectable text from PDF documents.
 * OCR is intentionally not included in this first milestone.
 */
@Service
public class PdfTextExtractionService {

    private static final int MAX_EXTRACTED_CHARACTERS = 1_000_000;

    public String extractText(InputStream inputStream) throws IOException {
        if (inputStream == null) {
            throw new IllegalArgumentException("PDF input stream is required.");
        }

        byte[] pdfBytes = inputStream.readAllBytes();

        try (PDDocument document = Loader.loadPDF(pdfBytes)) {
            PDFTextStripper stripper = new PDFTextStripper();
            String text = stripper.getText(document);

            if (text == null) {
                return "";
            }


            String normalized = text
                    .replace(String.valueOf((char) 0), "")
                    .replace('\r', '\n')
                    .replaceAll("[\\t\\x0B\\f ]+", " ")
                    .replaceAll("\\n{3,}", "\n\n")
                    .trim();

            return normalized.length() > MAX_EXTRACTED_CHARACTERS
                    ? normalized.substring(0, MAX_EXTRACTED_CHARACTERS)
                    : normalized;
        }
    }
}
