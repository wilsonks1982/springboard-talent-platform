import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  AlertIcon,
  Box,
  Button,
  Container,
  Heading,
  HStack,
  Spinner,
  Stack,
  Text,
  VStack,
} from "@chakra-ui/react";
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  Clock3,
  LogOut,
  Plus,
  RefreshCw,
  UsersRound,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import BrandMark from "../../components/brand/BrandMark";
import BrandWordmark from "../../components/brand/BrandWordmark";

import { authApi } from "../../api/authApi";
import { employerEngagementApi } from "../../api/employerEngagementApi";
import { clearAuth } from "../../store/authSlice";

const ENGAGEMENT_DETAILS = {
  HIRING_TALENT_SEARCH: {
    title: "Hiring & Talent Search",
    description:
      "Find qualified professionals and build your recruitment pipeline.",
    Icon: BriefcaseBusiness,
  },
  OUTPLACEMENT_SUPPORT: {
    title: "Outplacement Support",
    description:
      "Support employees through career transition and new opportunities.",
    Icon: UsersRound,
  },
};

function getStatus(engagement) {
  return engagement?.engagementStatus ?? "PENDING_VERIFICATION";
}

function formatStatus(status) {
  const labels = {
    PENDING_VERIFICATION: "Pending Verification",
    ACTIVE: "Active",
    SUSPENDED: "Suspended",
  };

  if (typeof status !== "string" || !status.trim()) {
    return "Status Unavailable";
  }

  return labels[status] || status.replaceAll("_", " ");
}

function StatusIndicator({ status }) {
  const active = status === "ACTIVE";
  const suspended = status === "SUSPENDED";
  const pending = status === "PENDING_VERIFICATION";

  const color = active
    ? "green.700"
    : suspended
      ? "red.700"
      : pending
        ? "accent.700"
        : "gray.700";

  const background = active
    ? "green.50"
    : suspended
      ? "red.50"
      : pending
        ? "warning.50"
        : "gray.100";

  const borderColor = active
    ? "green.200"
    : suspended
      ? "red.200"
      : pending
        ? "accent.200"
        : "gray.200";

  const Icon = active ? CheckCircle2 : Clock3;

  return (
    <HStack
      spacing={2}
      align="center"
      px={3}
      py={2}
      bg={background}
      color={color}
      border="1px solid"
      borderColor={borderColor}
      borderRadius="3px"
      width="fit-content"
    >
      <Icon size={15} />

      <Text fontSize="xs" fontWeight="700">
        {formatStatus(status)}
      </Text>
    </HStack>
  );
}

export default function EmployerLandingPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const user = useSelector((state) => state.auth.user);

  const [engagements, setEngagements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  const loadEngagements = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await employerEngagementApi.getMine();

      setEngagements(Array.isArray(result) ? result : []);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          "We couldn't load your engagements. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEngagements();
  }, [loadEngagements]);

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await authApi.logout();
    } catch {
      // Always clear the local session, even if the API call fails.
    } finally {
      dispatch(clearAuth());
      navigate("/employer/login", { replace: true });
    }
  };

  const companyName =
    user?.companyName || user?.company?.name || "Your company";

  const existingEngagementTypes = new Set(
    engagements.map((engagement) => engagement.engagementType),
  );

  const hasAllEngagementTypes = Object.keys(ENGAGEMENT_DETAILS).every((type) =>
    existingEngagementTypes.has(type),
  );

  const hasActiveEngagement = engagements.some(
    (engagement) => getStatus(engagement) === "ACTIVE",
  );

  return (
    <Box minH="100vh" bg="cream.100" color="charcoal.800">
      {/* Header */}
      <Box
        borderBottom="1px solid"
        borderColor="cream.300"
        bg="rgba(254,253,252,0.96)"
      >
        <Container maxW="1280px" px={{ base: 5, md: 8 }} py={4}>
          <HStack justify="space-between" spacing={3}>
            <HStack spacing={3} flexShrink={0}>
              <BrandMark />
              <BrandWordmark />
            </HStack>

            <HStack spacing={2}>
              <Text
                display={{ base: "none", lg: "block" }}
                fontSize="sm"
                color="taupe.600"
                mr={2}
              >
                Employer Workspace
              </Text>

              {!hasAllEngagementTypes && (
                <Button
                  size="sm"
                  variant="outline"
                  borderRadius="4px"
                  leftIcon={<Plus size={15} />}
                  onClick={() => navigate("/employer/setup/engagement")}
                >
                  Add engagement
                </Button>
              )}

              <Button
                size="sm"
                variant="outline"
                borderRadius="4px"
                leftIcon={<LogOut size={15} />}
                onClick={handleLogout}
                isLoading={loggingOut}
                loadingText="Logging out"
                aria-label="Log out of employer workspace"
              >
                Log out
              </Button>
            </HStack>
          </HStack>
        </Container>
      </Box>

      {/* Main workspace */}
      <Container maxW="1180px" px={{ base: 5, md: 8 }} py={{ base: 9, md: 14 }}>
        <Stack spacing={10}>
          {/* Welcome section */}
          <Box>
            <Text textStyle="overline" color="accent.600" mb={4}>
              EMPLOYER WORKSPACE
            </Text>

            <Heading
              fontSize={{ base: "3xl", md: "5xl" }}
              fontWeight="500"
              fontStyle="italic"
              lineHeight="1.1"
              letterSpacing="-0.04em"
              color="brand.500"
            >
              Welcome to Springboard.
            </Heading>

            <Text mt={4} color="taupe.600" fontSize={{ base: "md", md: "lg" }}>
              {companyName} — your engagements and their current status, all in
              one place.
            </Text>

            <Box mt={6} w="58px" h="3px" bg="accent.500" />
          </Box>

          {/* API error */}
          {error && (
            <Alert
              status="error"
              bg="error.50"
              border="1px solid"
              borderColor="error.200"
              borderRadius="5px"
            >
              <AlertIcon />

              <Box flex="1">{error}</Box>

              <Button
                size="sm"
                variant="outline"
                leftIcon={<RefreshCw size={14} />}
                onClick={loadEngagements}
                isLoading={loading}
              >
                Retry
              </Button>
            </Alert>
          )}

          {/* Engagements card */}
          <Box
            bg="white"
            border="1px solid"
            borderColor="cream.300"
            borderRadius="6px"
            p={{ base: 5, md: 8 }}
          >
            <HStack justify="space-between" align="start" mb={6}>
              <Box>
                <Heading size="md" fontWeight="500" color="brand.500">
                  Your engagements
                </Heading>

                <Text mt={2} color="taupe.600" fontSize="sm">
                  Each engagement is reviewed independently by Springboard.
                </Text>
              </Box>

              <Building2 size={22} color="var(--chakra-colors-accent-600)" />
            </HStack>

            {loading ? (
              <VStack py={12} spacing={4}>
                <Spinner size="lg" color="brand.500" />

                <Text color="taupe.600" fontSize="sm">
                  Loading your engagements…
                </Text>
              </VStack>
            ) : error ? (
              <Text color="taupe.600" fontSize="sm">
                Your engagement information is temporarily unavailable.
              </Text>
            ) : engagements.length === 0 ? (
              <VStack align="start" spacing={4} py={5}>
                <Text color="taupe.600">
                  You haven't added an engagement yet. Choose the service that
                  best fits your company's needs to get started.
                </Text>

                <Button
                  rightIcon={<ArrowRight size={16} />}
                  onClick={() => navigate("/employer/setup/engagement")}
                >
                  Choose an engagement
                </Button>
              </VStack>
            ) : (
              <Stack spacing={4}>
                {engagements.map((engagement, index) => {
                  const type = engagement.engagementType;
                  const details = ENGAGEMENT_DETAILS[type];
                  const status = getStatus(engagement);
                  const active = status === "ACTIVE";
                  const suspended = status === "SUSPENDED";
                  const Icon = details?.Icon || Building2;

                  return (
                    <Box
                      key={engagement.engagementId || `${type}-${index}`}
                      border="1px solid"
                      borderColor="cream.300"
                      borderRadius="5px"
                      p={{ base: 4, md: 6 }}
                    >
                      <Stack
                        direction={{ base: "column", md: "row" }}
                        justify="space-between"
                        align={{ base: "stretch", md: "center" }}
                        spacing={5}
                      >
                        <HStack align="start" spacing={4}>
                          <Box
                            p={3}
                            border="1px solid"
                            borderColor="cream.300"
                            borderRadius="4px"
                            color="accent.600"
                            flexShrink={0}
                          >
                            <Icon size={22} />
                          </Box>

                          <Box>
                            <Heading
                              size="sm"
                              fontWeight="600"
                              color="brand.500"
                            >
                              {details?.title || type || "Employer engagement"}
                            </Heading>

                            <Text
                              mt={2}
                              fontSize="sm"
                              color="taupe.600"
                              lineHeight="1.7"
                            >
                              {details?.description ||
                                "Your Springboard engagement."}
                            </Text>

                            {engagement.context && (
                              <Text mt={2} fontSize="sm" color="charcoal.700">
                                {engagement.context}
                              </Text>
                            )}
                          </Box>
                        </HStack>

                        <Box flexShrink={0}>
                          <StatusIndicator status={status} />
                        </Box>
                      </Stack>

                      {!active && (
                        <Box
                          mt={5}
                          pt={4}
                          borderTop="1px solid"
                          borderColor="cream.200"
                        >
                          <Text
                            fontSize="sm"
                            color="taupe.600"
                            lineHeight="1.7"
                          >
                            {suspended
                              ? "This engagement is currently suspended. Contact Springboard for assistance."
                              : status === "PENDING_VERIFICATION"
                                ? "Springboard is reviewing your company and engagement details. Features for this engagement will be available after approval."
                                : "The current status of this engagement requires attention. Please contact Springboard for assistance."}
                          </Text>
                        </Box>
                      )}

                      {active && (
                        <Box
                          mt={5}
                          pt={4}
                          borderTop="1px solid"
                          borderColor="cream.200"
                        >
                          <Text fontSize="sm" color="taupe.600">
                            This engagement is active. Its service features can
                            be accessed as they become available in your
                            workspace.
                          </Text>
                        </Box>
                      )}
                    </Box>
                  );
                })}
              </Stack>
            )}
          </Box>

          {/* Workspace footer */}
          <Box borderTop="1px solid" borderColor="cream.300" pt={6}>
            <Text color="taupe.600" fontSize="sm" lineHeight="1.8">
              {hasActiveEngagement
                ? "Your active engagements are ready for their available workflows."
                : "Your company account remains available while your engagement is under review."}
            </Text>
          </Box>
        </Stack>
      </Container>
    </Box>
  );
}
