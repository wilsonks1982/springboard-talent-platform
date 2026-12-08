import React from "react";
import {
  Badge,
  Box,
  Button,
  Card,
  CardBody,
  CardHeader,
  Flex,
  Heading,
  Stack,
  Text,
} from "@chakra-ui/react";
import { FiLock, FiShield } from "react-icons/fi";

const STATUS_CONFIG = {
  NOT_VERIFIED: { label: "Not verified", colorScheme: "gray" },
  PENDING: { label: "Verification pending", colorScheme: "orange" },
  VERIFIED: { label: "Verified", colorScheme: "green" },
  DISCREPANCY_FOUND: { label: "Review required", colorScheme: "red" },
};

export default function EmploymentVerificationCard({ verification, onEdit }) {
  const status =
    STATUS_CONFIG[verification?.employmentVerificationStatus || "NOT_VERIFIED"];
  const isVerified = verification?.employmentVerificationStatus === "VERIFIED";

  return (
    <Card borderWidth="1px" borderColor="cream.300" borderRadius="5px">
      <CardHeader pb={2}>
        <Flex align="center" justify="space-between" gap={3}>
          <Flex align="center" gap={2}>
            <FiShield />
            <Heading size="sm" color="brand.500">
              {isVerified ? "Your Verified badge" : "Get your Verified badge"}
            </Heading>
          </Flex>
          <Badge colorScheme={status.colorScheme} whiteSpace="nowrap">
            {status.label}
          </Badge>
        </Flex>
      </CardHeader>
      <CardBody pt={2}>
        <Stack spacing={3}>
          <Text fontSize="sm" color="taupe.600">
            Your experience matters. The Verified badge helps demonstrate that
            your employment details have been reviewed by Springboard.
          </Text>
          <Text fontSize="sm" color="taupe.600">
            Share the required supporting documents and provide the relevant
            verification details. Our team can review the information and update
            your verification status.
          </Text>
          <Box
            p={3}
            bg="cream.100"
            border="1px solid"
            borderColor="cream.300"
            borderRadius="5px"
          >
            <Flex align="flex-start" gap={2}>
              <Box pt="2px">
                <FiLock />
              </Box>
              <Text fontSize="xs" color="taupe.600">
                Your employment documents are confidential. They are used only
                for employment verification and are never shown to employers.
              </Text>
            </Flex>
          </Box>
          <Button
            size="sm"
            colorScheme="teal"
            onClick={onEdit}
            alignSelf="flex-start"
          >
            {isVerified ? "View verification" : "Verify my employment"}
          </Button>
        </Stack>
      </CardBody>
    </Card>
  );
}
