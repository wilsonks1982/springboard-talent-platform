import React from "react";
import { Alert, AlertIcon, Stack, Text } from "@chakra-ui/react";
import LegalPageLayout from "./LegalPageLayout";

export default function TermsOfUsePage() {
  return (
    <LegalPageLayout eyebrow="Legal" title="Terms of Use">
      <Stack spacing={5}>
        <Alert status="info" borderRadius="4px" alignItems="flex-start">
          <AlertIcon mt={1} />
          <Text fontSize="sm">
            Placeholder page: the final Terms of Use are pending and will be
            added after the approved legal copy is provided.
          </Text>
        </Alert>

        <Text color="taupe.600" lineHeight="1.8">
          These Terms of Use will describe the conditions for accessing and
          using the Springboard Talent Partners platform, including account
          responsibilities, acceptable use, platform services, and the rights
          and responsibilities of users.
        </Text>

        <Text color="taupe.600" lineHeight="1.8">
          Please refer to the final approved Terms of Use before relying on this
          page as a statement of Springboard's legal terms. This placeholder is
          not the final legal agreement.
        </Text>
      </Stack>
    </LegalPageLayout>
  );
}
