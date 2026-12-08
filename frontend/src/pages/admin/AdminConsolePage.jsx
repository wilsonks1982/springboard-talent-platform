import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  AlertIcon,
  Badge,
  Box,
  Button,
  Container,
  Flex,
  FormControl,
  FormLabel,
  Heading,
  HStack,
  Input,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Select,
  SimpleGrid,
  Spacer,
  Spinner,
  Stat,
  StatLabel,
  StatNumber,
  Table,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tr,
  VStack,
  Textarea,
  Divider,
  Grid,
  GridItem,
} from "@chakra-ui/react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import { adminCandidateApi } from "../../api/adminCandidateApi";
import { clearAuth } from "../../store/authSlice";

const formatLabel = (value) =>
  String(value)
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/_/g, " ")
    .replace(/^./, (char) => char.toUpperCase());

const displayValue = (value) => {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) return value.length ? value : "—";
  if (typeof value === "object") return value;
  return String(value);
};

function ProfileData({ data }) {
  if (data === null || data === undefined || data === "") {
    return <Text color="#8B7C7D">—</Text>;
  }

  if (Array.isArray(data)) {
    if (!data.length) return <Text color="#8B7C7D">No records</Text>;
    return (
      <VStack align="stretch" spacing={3}>
        {data.map((item, index) => (
          <Box
            key={item?.id || item?.uuid || index}
            p={3}
            border="1px solid"
            borderColor="cream.400"
            borderRadius="md"
          >
            {typeof item === "object" && item !== null ? (
              <Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={3}>
                {Object.entries(item).map(([key, value]) => (
                  <GridItem key={key}>
                    <Text fontSize="xs" color="#8B7C7D" fontWeight="700">
                      {formatLabel(key)}
                    </Text>
                    <Box fontSize="sm" mt={1}>
                      <ProfileData data={value} />
                    </Box>
                  </GridItem>
                ))}
              </Grid>
            ) : (
              <Text fontSize="sm">{String(item)}</Text>
            )}
          </Box>
        ))}
      </VStack>
    );
  }

  if (typeof data === "object") {
    const entries = Object.entries(data).filter(
      ([, value]) => value !== null && value !== undefined && value !== "",
    );
    if (!entries.length) return <Text color="#8B7C7D">—</Text>;
    return (
      <Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={3}>
        {entries.map(([key, value]) => (
          <GridItem key={key}>
            <Text fontSize="xs" color="#8B7C7D" fontWeight="700">
              {formatLabel(key)}
            </Text>
            <Box fontSize="sm" mt={1}>
              <ProfileData data={value} />
            </Box>
          </GridItem>
        ))}
      </Grid>
    );
  }

  return (
    <Text fontSize="sm" whiteSpace="pre-wrap">
      {String(data)}
    </Text>
  );
}

export default function AdminConsolePage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [note, setNote] = useState("");
  const [section, setSection] = useState("");
  const [saving, setSaving] = useState(false);

  const [profileCandidate, setProfileCandidate] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [resumeLoading, setResumeLoading] = useState(false);
  const [resumeViewLoading, setResumeViewLoading] = useState(false);

  const [activeSection, setActiveSection] = useState("dashboard");
  const [pendingVerifications, setPendingVerifications] = useState([]);
  const [verificationLoading, setVerificationLoading] = useState(false);
  const [verificationError, setVerificationError] = useState("");
  const [selectedVerification, setSelectedVerification] = useState(null);
  const [verificationDetailLoading, setVerificationDetailLoading] =
    useState(false);
  const [verificationActionLoading, setVerificationActionLoading] =
    useState(false);
  const [verificationNotice, setVerificationNotice] = useState("");

  const loadPendingVerifications = async () => {
    try {
      setVerificationLoading(true);
      setVerificationError("");
      const response = await adminCandidateApi.getPendingVerifications();
      setPendingVerifications(response.data || []);
    } catch (e) {
      setVerificationError(
        e.response?.data?.message || "Unable to load pending verifications.",
      );
    } finally {
      setVerificationLoading(false);
    }
  };

  const openVerification = async (candidate) => {
    setSelectedVerification({ candidate });
    setVerificationDetailLoading(true);
    setVerificationError("");
    try {
      const response = await adminCandidateApi.getEmploymentVerification(
        candidate.candidateId,
      );
      setSelectedVerification({ candidate, detail: response.data });
    } catch (e) {
      setVerificationError(
        e.response?.data?.message || "Unable to load verification details.",
      );
    } finally {
      setVerificationDetailLoading(false);
    }
  };

  const viewVerificationDocument = async (candidateId, documentType) => {
    try {
      const response =
        await adminCandidateApi.getEmploymentVerificationDocument(
          candidateId,
          documentType,
        );
      const url = window.URL.createObjectURL(
        new Blob([response.data], { type: "application/pdf" }),
      );
      window.open(url, "_blank", "noopener,noreferrer");
      window.setTimeout(() => window.URL.revokeObjectURL(url), 60000);
    } catch (e) {
      setVerificationError(
        e.response?.data?.message || "Unable to open verification document.",
      );
    }
  };

  const handleMarkVerified = async () => {
    const candidateId = selectedVerification?.candidate?.candidateId;
    if (!candidateId) return;
    try {
      setVerificationActionLoading(true);
      await adminCandidateApi.markEmploymentVerified(candidateId);
      setSelectedVerification(null);
      setVerificationNotice(
        "Candidate employment verification marked as VERIFIED.",
      );
      await loadPendingVerifications();
    } catch (e) {
      setVerificationError(
        e.response?.data?.message ||
          "Unable to approve employment verification.",
      );
    } finally {
      setVerificationActionLoading(false);
    }
  };

  const loadCandidates = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await adminCandidateApi.getAll();
      setCandidates(response.data || []);
    } catch (e) {
      setError(e.response?.data?.message || "Unable to load candidates.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCandidates();
  }, []);

  const filteredCandidates = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return candidates;

    return candidates.filter((candidate) =>
      `${candidate.fullName || ""} ${candidate.email || ""}`
        .toLowerCase()
        .includes(query),
    );
  }, [candidates, search]);

  const publishedCount = candidates.filter(
    (c) => c.publicationStatus === "PUBLISHED",
  ).length;

  const draftCount = candidates.filter(
    (c) => c.publicationStatus === "DRAFT",
  ).length;

  const closeUnpublish = () => {
    setSelectedCandidate(null);
    setNote("");
    setSection("");
  };

  const handleUnpublish = async () => {
    if (!selectedCandidate || !note.trim() || !section.trim()) {
      return;
    }

    try {
      setSaving(true);

      await adminCandidateApi.unpublish(selectedCandidate.candidateId, {
        note: note.trim(),
        section: section.trim(),
      });

      closeUnpublish();
      await loadCandidates();
    } catch (e) {
      setError(e.response?.data?.message || "Unable to unpublish candidate.");
    } finally {
      setSaving(false);
    }
  };

  const openCandidateProfile = async (candidate) => {
    setProfileCandidate({ candidate });
    setProfileLoading(true);
    setProfileError("");
    try {
      const response = await adminCandidateApi.getProfile(
        candidate.candidateId,
      );
      setProfileCandidate({ candidate, profile: response.data });
    } catch (e) {
      setProfileError(
        e.response?.data?.message || "Unable to load candidate profile.",
      );
    } finally {
      setProfileLoading(false);
    }
  };

  const closeCandidateProfile = () => {
    setProfileCandidate(null);
    setProfileError("");
  };

  const handleResumeDownload = async () => {
    const candidateId = profileCandidate?.candidate?.candidateId;
    if (!candidateId) return;

    try {
      setResumeLoading(true);
      const response = await adminCandidateApi.getResume(candidateId);
      const blob = new Blob([response.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "Resume.pdf";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.URL.revokeObjectURL(url);
    } catch (e) {
      setProfileError(
        e.response?.data?.message || "Unable to download candidate resume.",
      );
    } finally {
      setResumeLoading(false);
    }
  };

  const handleResumeView = async () => {
    const candidateId = profileCandidate?.candidate?.candidateId;
    if (!candidateId) return;

    try {
      setResumeViewLoading(true);

      const response = await adminCandidateApi.getResume(candidateId);

      const blob = new Blob([response.data], {
        type: "application/pdf",
      });

      const url = window.URL.createObjectURL(blob);

      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";

      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();

      window.setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 60000);
    } catch (e) {
      setProfileError(
        e.response?.data?.message || "Unable to view candidate resume.",
      );
    } finally {
      setResumeViewLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await import("../../api/authApi").then(({ authApi }) => authApi.logout());
    } catch {
      // Clear the local session even if the logout request fails.
    } finally {
      dispatch(clearAuth());
      navigate("/login", { replace: true });
    }
  };

  return (
    <Box minH="100vh" bg="#F7F5F2" color="#30262B">
      {/* Header */}
      <Box
        bg="#FFFFFF"
        borderBottom="1px solid"
        borderColor="#EAE3DC"
        boxShadow="0 2px 12px rgba(44, 25, 32, 0.035)"
      >
        <Container maxW="1440px" py={4} px={{ base: 5, md: 8 }}>
          <Flex justify="space-between" align="center" gap={4} wrap="wrap">
            <Box>
              <Text
                fontSize="11px"
                fontWeight="800"
                letterSpacing="0.14em"
                color="accent.600"
                textTransform="uppercase"
              >
                Springboard
              </Text>

              <Heading size="lg" mt={1} color="brand.500">
                Admin Console
              </Heading>
            </Box>

            <HStack spacing={4}>
              <Box textAlign="right">
                <Text fontSize="13px" fontWeight="700">
                  {user?.fullName || "Administrator"}
                </Text>
                <Text fontSize="11px" color="#8B7C7D">
                  Platform Administrator
                </Text>
              </Box>

              <Button variant="outlineGold" size="sm" onClick={handleLogout}>
                Logout
              </Button>
            </HStack>
          </Flex>
        </Container>
      </Box>

      <Container
        maxW="1680px"
        py={{ base: 4, lg: 7 }}
        px={{ base: 3, md: 6, xl: 8 }}
      >
        <Flex align="stretch" gap={6} direction={{ base: "column", lg: "row" }}>
          {/* Refined sticky navigation */}
          <Box
            width={{ base: "100%", lg: "276px" }}
            minW={{ lg: "276px" }}
            height={{ base: "auto", lg: "calc(100vh - 112px)" }}
            minH={{ base: "auto", lg: "560px" }}
            position={{ base: "static", lg: "sticky" }}
            top={{ lg: "20px" }}
            alignSelf="flex-start"
            bg="#FFFFFF"
            color="#3D2630"
            border="1px solid #E9E1DA"
            borderRadius="18px"
            overflow="hidden"
            boxShadow="0 8px 28px rgba(54, 27, 39, 0.07)"
          >
            <Flex direction="column" height="100%" minH={{ lg: "560px" }} p={4}>
              <HStack spacing={3} px={2} py={3}>
                <Flex
                  width="44px"
                  height="44px"
                  flexShrink={0}
                  bg="#F0D59B"
                  color="#4A1830"
                  borderRadius="13px"
                  align="center"
                  justify="center"
                  fontWeight="900"
                  fontSize="xl"
                >
                  S
                </Flex>
                <Box>
                  <Text
                    fontWeight="900"
                    letterSpacing="0.13em"
                    fontSize="sm"
                    color="#4A1830"
                  >
                    SPRINGBOARD
                  </Text>
                  <Text
                    fontSize="10px"
                    color="#927E82"
                    letterSpacing="0.09em"
                    fontWeight="700"
                  >
                    ADMIN WORKSPACE
                  </Text>
                </Box>
              </HStack>

              <Divider borderColor="#EEE7E1" my={3} />
              <Box>
                <Text
                  px={3}
                  mb={2}
                  fontSize="10px"
                  fontWeight="800"
                  letterSpacing="0.15em"
                  color="#A18F8B"
                >
                  WORKSPACE
                </Text>
                <Button
                  width="100%"
                  height="44px"
                  mb={1}
                  justifyContent="flex-start"
                  variant="ghost"
                  borderRadius="10px"
                  color={activeSection === "dashboard" ? "#FFFFFF" : "#55434A"}
                  bg={activeSection === "dashboard" ? "#5B1D38" : "transparent"}
                  fontWeight={activeSection === "dashboard" ? "700" : "600"}
                  _hover={{
                    bg: activeSection === "dashboard" ? "#6D2945" : "#F8F3F0",
                  }}
                  onClick={() => setActiveSection("dashboard")}
                >
                  <Text
                    mr={3}
                    fontSize="lg"
                    color={
                      activeSection === "dashboard" ? "#F0D59B" : "#9B7C84"
                    }
                  >
                    ▦
                  </Text>
                  Candidate Management
                </Button>
                <Button
                  width="100%"
                  height="44px"
                  mb={1}
                  justifyContent="flex-start"
                  variant="ghost"
                  borderRadius="10px"
                  color={
                    activeSection === "verifications" ? "#FFFFFF" : "#55434A"
                  }
                  bg={
                    activeSection === "verifications"
                      ? "#5B1D38"
                      : "transparent"
                  }
                  fontWeight={activeSection === "verifications" ? "700" : "600"}
                  _hover={{
                    bg:
                      activeSection === "verifications" ? "#6D2945" : "#F8F3F0",
                  }}
                  onClick={() => {
                    setActiveSection("verifications");
                    loadPendingVerifications();
                    setVerificationNotice("");
                  }}
                >
                  <Text
                    mr={3}
                    fontSize="lg"
                    color={
                      activeSection === "verifications" ? "#F0D59B" : "#9B7C84"
                    }
                  >
                    ✓
                  </Text>
                  <Text>Pending Verifications</Text>
                  <Spacer />
                  {pendingVerifications.length > 0 && (
                    <Badge
                      bg="#F0D59B"
                      color="#4A1830"
                      borderRadius="full"
                      px={2}
                    >
                      {pendingVerifications.length}
                    </Badge>
                  )}
                </Button>
              </Box>

              <Divider borderColor="#EEE7E1" my={4} />
              <Box>
                <Text
                  px={3}
                  mb={2}
                  fontSize="10px"
                  fontWeight="800"
                  letterSpacing="0.15em"
                  color="#A18F8B"
                >
                  TALENT SERVICES
                </Text>
                {[
                  ["▣", "Find Jobs"],
                  ["◇", "Interview Preparation"],
                  ["✦", "Career Coaching"],
                  ["♧", "Mentoring"],
                ].map(([symbol, label]) => (
                  <Button
                    key={label}
                    width="100%"
                    height="42px"
                    mb={1}
                    justifyContent="flex-start"
                    variant="ghost"
                    borderRadius="10px"
                    color="#74636A"
                    fontWeight="600"
                    isDisabled
                    opacity={1}
                    _disabled={{
                      opacity: 1,
                      color: "#74636A",
                      cursor: "not-allowed",
                    }}
                    _hover={{ bg: "#F8F3F0" }}
                  >
                    <Text mr={3} fontSize="lg" color="#A78A91">
                      {symbol}
                    </Text>
                    <Text>{label}</Text>
                    <Spacer />
                    <Badge
                      fontSize="9px"
                      letterSpacing="0.04em"
                      bg="#F2EAF0"
                      color="#80556B"
                      borderRadius="full"
                      px={2}
                    >
                      SOON
                    </Badge>
                  </Button>
                ))}
              </Box>
              <Spacer />
              <Divider borderColor="#EEE7E1" my={3} />
              <HStack px={3} py={1} spacing={2}>
                <Box
                  width="7px"
                  height="7px"
                  borderRadius="full"
                  bg="#68A985"
                />
                <Text fontSize="xs" color="#9A898D">
                  Springboard Admin Portal
                </Text>
              </HStack>
            </Flex>
          </Box>

          <Box flex="1" minW={0} width="100%">
            {" "}
            <Box display={activeSection === "dashboard" ? "block" : "none"}>
              <VStack align="stretch" spacing={6}>
                <Box>
                  <Heading size="md" color="brand.500">
                    Dashboard Overview
                  </Heading>
                  <Text mt={2} fontSize="14px" color="#786B6D">
                    Manage candidate profiles and publication status.
                  </Text>
                </Box>

                <SimpleGrid columns={{ base: 1, md: 3 }} spacing={5}>
                  <Stat
                    bg="#FFFFFF"
                    p={6}
                    border="1px solid"
                    borderColor="#EAE3DC"
                    borderRadius="14px"
                    boxShadow="0 4px 16px rgba(54, 27, 39, 0.035)"
                  >
                    <StatLabel color="#8B7C7D">Total Candidates</StatLabel>
                    <StatNumber color="brand.500">
                      {candidates.length}
                    </StatNumber>
                  </Stat>
                  <Stat
                    bg="#FFFFFF"
                    p={6}
                    border="1px solid"
                    borderColor="#EAE3DC"
                    borderRadius="14px"
                    boxShadow="0 4px 16px rgba(54, 27, 39, 0.035)"
                  >
                    <StatLabel color="#8B7C7D">Published Profiles</StatLabel>
                    <StatNumber color="green.600">{publishedCount}</StatNumber>
                  </Stat>
                  <Stat
                    bg="#FFFFFF"
                    p={6}
                    border="1px solid"
                    borderColor="#EAE3DC"
                    borderRadius="14px"
                    boxShadow="0 4px 16px rgba(54, 27, 39, 0.035)"
                  >
                    <StatLabel color="#8B7C7D">Draft Profiles</StatLabel>
                    <StatNumber color="orange.500">{draftCount}</StatNumber>
                  </Stat>
                </SimpleGrid>

                <Box
                  bg="#FFFFFF"
                  border="1px solid"
                  borderColor="#EAE3DC"
                  borderRadius="14px"
                  overflow="hidden"
                  boxShadow="0 4px 18px rgba(54, 27, 39, 0.04)"
                >
                  <Flex
                    p={5}
                    justify="space-between"
                    align={{ base: "stretch", md: "center" }}
                    direction={{ base: "column", md: "row" }}
                    gap={4}
                  >
                    <Box>
                      <Heading size="md" color="brand.500">
                        Candidate Management
                      </Heading>
                      <Text mt={1} fontSize="12px" color="#8B7C7D">
                        Review and manage candidate publication.
                      </Text>
                    </Box>
                    <HStack>
                      <Input
                        maxW={{ base: "100%", md: "280px" }}
                        placeholder="Search name or email"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                      />
                      <Button
                        variant="outlineGold"
                        onClick={loadCandidates}
                        isLoading={loading}
                      >
                        Refresh
                      </Button>
                    </HStack>
                  </Flex>

                  {error && (
                    <Alert status="error" mx={5} mb={4} width="auto">
                      <AlertIcon />
                      {error}
                    </Alert>
                  )}

                  {loading ? (
                    <Flex justify="center" py={12}>
                      <Spinner size="lg" color="accent.500" />
                    </Flex>
                  ) : (
                    <Box overflowX="auto">
                      <Table variant="simple" size="sm">
                        <Thead bg="#FAF7F4">
                          <Tr>
                            <Th
                              color="#88777A"
                              fontSize="10px"
                              letterSpacing="0.08em"
                            >
                              Candidate
                            </Th>
                            <Th
                              color="#88777A"
                              fontSize="10px"
                              letterSpacing="0.08em"
                            >
                              Email
                            </Th>
                            <Th
                              color="#88777A"
                              fontSize="10px"
                              letterSpacing="0.08em"
                            >
                              Publication
                            </Th>
                            <Th
                              color="#88777A"
                              fontSize="10px"
                              letterSpacing="0.08em"
                            >
                              Published At
                            </Th>
                            <Th
                              textAlign="right"
                              color="#88777A"
                              fontSize="10px"
                              letterSpacing="0.08em"
                            >
                              Action
                            </Th>
                          </Tr>
                        </Thead>
                        <Tbody>
                          {filteredCandidates.map((candidate) => (
                            <Tr key={candidate.candidateId}>
                              <Td>
                                <Text fontWeight="700">
                                  {candidate.fullName}
                                </Text>
                                <Text fontSize="10px" color="#8B7C7D">
                                  {candidate.phone}
                                </Text>
                              </Td>
                              <Td>{candidate.email}</Td>
                              <Td>
                                <Badge
                                  colorScheme={
                                    candidate.publicationStatus === "PUBLISHED"
                                      ? "green"
                                      : "orange"
                                  }
                                >
                                  {candidate.publicationStatus}
                                </Badge>
                              </Td>
                              <Td>
                                {candidate.publishedAt
                                  ? new Date(
                                      candidate.publishedAt,
                                    ).toLocaleDateString()
                                  : "—"}
                              </Td>
                              <Td textAlign="right">
                                <HStack justify="flex-end" spacing={2}>
                                  <Button
                                    size="xs"
                                    variant="outlineGold"
                                    onClick={() =>
                                      openCandidateProfile(candidate)
                                    }
                                  >
                                    View Profile
                                  </Button>
                                  {candidate.publicationStatus ===
                                  "PUBLISHED" ? (
                                    <Button
                                      size="xs"
                                      colorScheme="red"
                                      variant="outline"
                                      onClick={() =>
                                        setSelectedCandidate(candidate)
                                      }
                                    >
                                      Unpublish
                                    </Button>
                                  ) : (
                                    <Text fontSize="12px" color="#8B7C7D">
                                      Draft
                                    </Text>
                                  )}
                                </HStack>
                              </Td>
                            </Tr>
                          ))}
                          {filteredCandidates.length === 0 && (
                            <Tr>
                              <Td colSpan={5}>
                                <Text py={8} textAlign="center" color="#8B7C7D">
                                  No candidates found.
                                </Text>
                              </Td>
                            </Tr>
                          )}
                        </Tbody>
                      </Table>
                    </Box>
                  )}
                </Box>
              </VStack>
            </Box>
            {activeSection === "verifications" && (
              <VStack align="stretch" spacing={5}>
                <Box>
                  <Heading size="md" color="brand.500">
                    Pending Verifications
                  </Heading>
                  <Text mt={2} fontSize="sm" color="#786B6D">
                    Review submitted employment documents and approve eligible
                    candidates.
                  </Text>
                </Box>

                {verificationNotice && (
                  <Alert status="success" borderRadius="md">
                    <AlertIcon />
                    {verificationNotice}
                  </Alert>
                )}
                {verificationError && (
                  <Alert status="error" borderRadius="md">
                    <AlertIcon />
                    {verificationError}
                  </Alert>
                )}

                <Flex justify="flex-end">
                  <Button
                    variant="outlineGold"
                    onClick={loadPendingVerifications}
                    isLoading={verificationLoading}
                  >
                    Refresh
                  </Button>
                </Flex>

                <Box
                  bg="white"
                  border="1px solid"
                  borderColor="cream.400"
                  borderRadius="lg"
                  overflowX="auto"
                >
                  {verificationLoading ? (
                    <Flex justify="center" py={12}>
                      <Spinner size="lg" color="accent.500" />
                    </Flex>
                  ) : (
                    <Table size="sm">
                      <Thead bg="#FAF7F4">
                        <Tr>
                          <Th
                            color="#88777A"
                            fontSize="10px"
                            letterSpacing="0.08em"
                          >
                            Candidate
                          </Th>
                          <Th
                            color="#88777A"
                            fontSize="10px"
                            letterSpacing="0.08em"
                          >
                            Email
                          </Th>
                          <Th>Employment Situation</Th>
                          <Th>Submitted</Th>
                          <Th>Documents</Th>
                          <Th
                            textAlign="right"
                            color="#88777A"
                            fontSize="10px"
                            letterSpacing="0.08em"
                          >
                            Action
                          </Th>
                        </Tr>
                      </Thead>
                      <Tbody>
                        {pendingVerifications.map((item) => (
                          <Tr key={item.candidateId}>
                            <Td>
                              <Text fontWeight="700">
                                {item.fullName || "—"}
                              </Text>
                              <Text fontSize="xs" color="#8B7C7D">
                                {item.city || ""}
                              </Text>
                            </Td>
                            <Td>{item.email || "—"}</Td>
                            <Td>
                              {formatLabel(item.employmentSituation || "—")}
                            </Td>
                            <Td>
                              {item.verificationTriggeredAt
                                ? new Date(
                                    item.verificationTriggeredAt,
                                  ).toLocaleString()
                                : "—"}
                            </Td>
                            <Td>
                              <Text fontSize="xs">
                                Increment:{" "}
                                {item.lastIncrementLetter
                                  ? "Uploaded"
                                  : "Missing"}
                              </Text>
                              <Text fontSize="xs">
                                Variable pay:{" "}
                                {item.variablePayLetter
                                  ? "Uploaded"
                                  : "Missing"}
                              </Text>
                              <Text fontSize="xs">
                                Relieving:{" "}
                                {item.relievingLetter ? "Uploaded" : "—"}
                              </Text>
                            </Td>
                            <Td textAlign="right">
                              <Button
                                size="xs"
                                variant="outlineGold"
                                onClick={() => openVerification(item)}
                              >
                                Review
                              </Button>
                            </Td>
                          </Tr>
                        ))}
                        {pendingVerifications.length === 0 && (
                          <Tr>
                            <Td colSpan={6}>
                              <Text py={8} textAlign="center" color="#8B7C7D">
                                No pending employment verifications.
                              </Text>
                            </Td>
                          </Tr>
                        )}
                      </Tbody>
                    </Table>
                  )}
                </Box>
              </VStack>
            )}
          </Box>
        </Flex>
      </Container>

      {/* Employment verification review */}
      <Modal
        isOpen={Boolean(selectedVerification)}
        onClose={() => setSelectedVerification(null)}
        size="3xl"
        scrollBehavior="inside"
      >
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Employment Verification Review</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            {verificationDetailLoading ? (
              <Flex justify="center" py={10}>
                <Spinner size="lg" />
              </Flex>
            ) : selectedVerification?.detail ? (
              <VStack align="stretch" spacing={4}>
                <Box>
                  <Heading size="sm">
                    {selectedVerification.detail.fullName}
                  </Heading>
                  <Text fontSize="sm" color="#786B6D">
                    {selectedVerification.detail.email}
                  </Text>
                  <Text fontSize="sm" color="#786B6D">
                    {formatLabel(
                      selectedVerification.detail.employmentSituation || "—",
                    )}
                  </Text>
                  <Badge colorScheme="orange" mt={2}>
                    {selectedVerification.detail.employmentVerificationStatus}
                  </Badge>
                </Box>
                <Divider />
                <Heading size="sm">Supporting Documents</Heading>
                {[
                  [
                    "LAST_INCREMENT_LETTER",
                    "Last Increment Letter",
                    selectedVerification.detail.lastIncrementLetter,
                  ],
                  [
                    "VARIABLE_PAY_LETTER",
                    "Variable Pay Letter",
                    selectedVerification.detail.variablePayLetter,
                  ],
                  [
                    "RELIEVING_LETTER",
                    "Relieving Letter",
                    selectedVerification.detail.relievingLetter,
                  ],
                ].map(([type, label, document]) => (
                  <Flex
                    key={type}
                    justify="space-between"
                    align="center"
                    border="1px solid"
                    borderColor="cream.400"
                    borderRadius="md"
                    p={3}
                    gap={3}
                  >
                    <Box>
                      <Text fontWeight="700" fontSize="sm">
                        {label}
                      </Text>
                      <Text fontSize="xs" color="#8B7C7D">
                        {document?.originalFileName || "Not uploaded"}
                      </Text>
                    </Box>
                    <Button
                      size="sm"
                      variant="outlineGold"
                      isDisabled={!document}
                      onClick={() =>
                        viewVerificationDocument(
                          selectedVerification.candidate.candidateId,
                          type,
                        )
                      }
                    >
                      View PDF
                    </Button>
                  </Flex>
                ))}{" "}
                <Divider />
                <Heading size="sm">Verification Contacts (Internal)</Heading>
                <Text fontSize="sm">
                  Reporting Manager:{" "}
                  {selectedVerification.detail.reportingManagerName || "—"}
                </Text>
                <Text fontSize="sm">
                  Manager Phone:{" "}
                  {selectedVerification.detail.reportingManagerPhone || "—"}
                </Text>
                <Text fontSize="sm">
                  Manager Email:{" "}
                  {selectedVerification.detail.reportingManagerEmail || "—"}
                </Text>
                <Text fontSize="sm">
                  HR Contact: {selectedVerification.detail.hrContactName || "—"}
                </Text>
                <Text fontSize="sm">
                  HR Phone: {selectedVerification.detail.hrContactPhone || "—"}
                </Text>
                <Text fontSize="sm">
                  HR Email: {selectedVerification.detail.hrContactEmail || "—"}
                </Text>
                <Text fontSize="xs" color="#8B7C7D">
                  Disclosure acknowledged:{" "}
                  {selectedVerification.detail.hrContactBdDisclosureAcknowledged
                    ? "Yes"
                    : "No"}
                </Text>
              </VStack>
            ) : (
              <Text color="#8B7C7D">Verification details are unavailable.</Text>
            )}
          </ModalBody>
          <ModalFooter gap={3}>
            <Button
              variant="ghost"
              onClick={() => setSelectedVerification(null)}
            >
              Close
            </Button>
            <Button
              colorScheme="green"
              onClick={handleMarkVerified}
              isLoading={verificationActionLoading}
              isDisabled={
                !selectedVerification?.detail || verificationDetailLoading
              }
            >
              Mark as Verified
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Candidate profile review */}
      <Modal
        isOpen={Boolean(profileCandidate)}
        onClose={closeCandidateProfile}
        size="6xl"
        scrollBehavior="inside"
      >
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>
            Candidate Profile Review
            {profileCandidate?.candidate?.fullName
              ? ` — ${profileCandidate.candidate.fullName}`
              : ""}
          </ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            {profileError && (
              <Alert status="error" mb={4}>
                <AlertIcon />
                {profileError}
              </Alert>
            )}

            {profileLoading ? (
              <Flex justify="center" py={12}>
                <Spinner size="lg" color="accent.500" />
              </Flex>
            ) : profileCandidate?.profile ? (
              <VStack align="stretch" spacing={5}>
                {(() => {
                  const profile = profileCandidate.profile;
                  const listFields = [
                    ["experiences", "Experience"],
                    ["education", "Education"],
                    ["certifications", "Certifications"],
                    ["achievements", "Achievements"],
                    ["references", "References"],
                  ];
                  const excluded = new Set([
                    "experiences",
                    "education",
                    "certifications",
                    "achievements",
                    "references",
                    "resume",
                  ]);
                  return (
                    <>
                      <Box>
                        <HStack justify="space-between" wrap="wrap">
                          <Heading size="sm" color="brand.500">
                            Publication Status
                          </Heading>
                          <Badge
                            colorScheme={
                              profile.publicationStatus === "PUBLISHED"
                                ? "green"
                                : "orange"
                            }
                          >
                            {profile.publicationStatus || "DRAFT"}
                          </Badge>
                        </HStack>
                        <Grid
                          mt={3}
                          templateColumns={{ base: "1fr", md: "1fr 1fr" }}
                          gap={3}
                        >
                          <GridItem>
                            <Text
                              fontSize="xs"
                              color="#8B7C7D"
                              fontWeight="700"
                            >
                              Published At
                            </Text>
                            <Text fontSize="sm">
                              {profile.publishedAt
                                ? new Date(profile.publishedAt).toLocaleString()
                                : "—"}
                            </Text>
                          </GridItem>
                          <GridItem>
                            <Text
                              fontSize="xs"
                              color="#8B7C7D"
                              fontWeight="700"
                            >
                              Unpublished At
                            </Text>
                            <Text fontSize="sm">
                              {profile.unpublishedAt
                                ? new Date(
                                    profile.unpublishedAt,
                                  ).toLocaleString()
                                : "—"}
                            </Text>
                          </GridItem>
                        </Grid>
                        {(profile.unpublishNote ||
                          profile.unpublishSection) && (
                          <Alert status="warning" mt={3} borderRadius="md">
                            <AlertIcon />
                            <Box>
                              <Text fontWeight="700">
                                Admin correction requested
                              </Text>
                              {profile.unpublishSection && (
                                <Text fontSize="sm">
                                  Section: {profile.unpublishSection}
                                </Text>
                              )}
                              {profile.unpublishNote && (
                                <Text fontSize="sm">
                                  {profile.unpublishNote}
                                </Text>
                              )}
                            </Box>
                          </Alert>
                        )}
                      </Box>

                      <Divider />
                      <Box>
                        <Heading size="sm" color="brand.500" mb={3}>
                          Candidate Information
                        </Heading>
                        <ProfileData data={profile.user} />
                      </Box>

                      <Divider />
                      <Box>
                        <Heading size="sm" color="brand.500" mb={3}>
                          Professional Profile and Career Preferences
                        </Heading>
                        <ProfileData
                          data={Object.fromEntries(
                            Object.entries(profile).filter(
                              ([key, value]) =>
                                !excluded.has(key) &&
                                key !== "user" &&
                                value !== null &&
                                value !== undefined &&
                                value !== "",
                            ),
                          )}
                        />
                      </Box>

                      {listFields.map(([key, label]) => (
                        <React.Fragment key={key}>
                          <Divider />
                          <Box>
                            <Heading size="sm" color="brand.500" mb={3}>
                              {label}
                            </Heading>
                            <ProfileData data={profile[key]} />
                          </Box>
                        </React.Fragment>
                      ))}

                      <Divider />
                      <Box>
                        <Flex
                          justify="space-between"
                          align="center"
                          wrap="wrap"
                          gap={3}
                        >
                          <Box>
                            <Heading size="sm" color="brand.500">
                              Resume
                            </Heading>
                            <Text fontSize="sm" color="#786B6D" mt={1}>
                              {profile.resume?.originalFileName ||
                                "No resume uploaded"}
                            </Text>
                            {profile.resume?.uploadedAt && (
                              <Text fontSize="xs" color="#8B7C7D">
                                Uploaded:{" "}
                                {new Date(
                                  profile.resume.uploadedAt,
                                ).toLocaleString()}
                              </Text>
                            )}
                          </Box>
                          <HStack spacing={2}>
                            <Button
                              size="sm"
                              variant="outlineGold"
                              onClick={handleResumeView}
                              isLoading={resumeViewLoading}
                              isDisabled={!profile.resume}
                            >
                              View Resume
                            </Button>
                            <Button
                              size="sm"
                              variant="outlineGold"
                              onClick={handleResumeDownload}
                              isLoading={resumeLoading}
                              isDisabled={!profile.resume}
                            >
                              Download Resume
                            </Button>
                          </HStack>
                        </Flex>
                      </Box>
                    </>
                  );
                })()}
              </VStack>
            ) : (
              !profileError && (
                <Text color="#8B7C7D">Candidate profile is unavailable.</Text>
              )
            )}
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" onClick={closeCandidateProfile}>
              Close
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Unpublish dialog */}
      <Modal
        isOpen={Boolean(selectedCandidate)}
        onClose={closeUnpublish}
        isCentered
      >
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Unpublish Candidate Profile</ModalHeader>
          <ModalCloseButton />

          <ModalBody>
            <Text fontSize="13px" color="#786B6D" mb={5}>
              {selectedCandidate?.fullName} will be moved to Draft. The
              candidate can correct the specified section and republish.
            </Text>

            <VStack spacing={4} align="stretch">
              <FormControl isRequired>
                <FormLabel>Section requiring correction</FormLabel>
                <Select
                  placeholder="Select section"
                  value={section}
                  onChange={(e) => setSection(e.target.value)}
                >
                  <option value="Basic Information">Basic Information</option>
                  <option value="Professional Snapshot">
                    Professional Snapshot
                  </option>
                  <option value="Experience">Experience</option>
                  <option value="Education">Education</option>
                  <option value="Resume">Resume</option>
                  <option value="Career Preferences">Career Preferences</option>
                  <option value="Other">Other</option>
                </Select>
              </FormControl>

              <FormControl isRequired>
                <FormLabel>Admin note</FormLabel>
                <Textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Explain what the candidate needs to correct..."
                  maxLength={1000}
                  rows={4}
                />
                <Text fontSize="11px" color="#8B7C7D" textAlign="right">
                  {note.length}/1000
                </Text>
              </FormControl>
            </VStack>
          </ModalBody>

          <ModalFooter gap={3}>
            <Button variant="ghost" onClick={closeUnpublish}>
              Cancel
            </Button>
            <Button
              colorScheme="red"
              onClick={handleUnpublish}
              isLoading={saving}
              isDisabled={!note.trim() || !section.trim()}
            >
              Confirm Unpublish
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
}
