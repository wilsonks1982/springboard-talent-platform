import React from "react";
import { Alert, AlertIcon, Stack, Text } from "@chakra-ui/react";
import LegalPageLayout from "./LegalPageLayout";

export default function PrivacyNoticePage() {
  return (
    <LegalPageLayout eyebrow="Legal" title="Privacy Notice">
      <Stack spacing={5}>
        <Alert status="info" borderRadius="4px" alignItems="flex-start">
          <AlertIcon mt={1} />
          <Text fontSize="sm">
            Placeholder page: the final Privacy Notice is pending and will be
            added after the approved legal copy is provided.
          </Text>
        </Alert>

        <Text color="taupe.600" lineHeight="1.8">
          Springboard Talent Partners is committed to handling candidate and
          employer information responsibly. This page will explain what
          information is collected, why it is used, how it is protected, when
          information may be shared, and the choices available to individuals.
        </Text>

        <Text color="taupe.600" lineHeight="1.8">
          Please refer to the final approved Privacy Notice before relying on
          this page as a statement of Springboard's legal terms or data
          practices. This placeholder is not the final legal notice.
        </Text>
      </Stack>
    </LegalPageLayout>
  );
}
