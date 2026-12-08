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
} from "@chakra-ui/react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import { adminCandidateApi } from "../../api/adminCandidateApi";
import { clearAuth } from "../../store/authSlice";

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
    <Box minH="100vh" bg="cream.100" color="charcoal.800">
      {/* Header */}
      <Box bg="white" borderBottom="1px solid" borderColor="cream.400">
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
                <Text fontSize="11px" color="taupe.500">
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

      <Container maxW="1440px" py={8} px={{ base: 5, md: 8 }}>
        <VStack align="stretch" spacing={7}>
          <Box>
            <Heading size="md" color="brand.500">
              Dashboard Overview
            </Heading>
            <Text mt={2} fontSize="14px" color="taupe.600">
              Manage candidate profiles and publication status.
            </Text>
          </Box>

          {/* Summary cards */}
          <SimpleGrid columns={{ base: 1, md: 3 }} spacing={5}>
            <Stat
              bg="white"
              p={6}
              border="1px solid"
              borderColor="cream.400"
              borderRadius="8px"
            >
              <StatLabel color="taupe.500">Total Candidates</StatLabel>
              <StatNumber color="brand.500">{candidates.length}</StatNumber>
            </Stat>

            <Stat
              bg="white"
              p={6}
              border="1px solid"
              borderColor="cream.400"
              borderRadius="8px"
            >
              <StatLabel color="taupe.500">Published Profiles</StatLabel>
              <StatNumber color="green.600">{publishedCount}</StatNumber>
            </Stat>

            <Stat
              bg="white"
              p={6}
              border="1px solid"
              borderColor="cream.400"
              borderRadius="8px"
            >
              <StatLabel color="taupe.500">Draft Profiles</StatLabel>
              <StatNumber color="orange.500">{draftCount}</StatNumber>
            </Stat>
          </SimpleGrid>

          {/* Candidate management */}
          <Box
            bg="white"
            border="1px solid"
            borderColor="cream.400"
            borderRadius="8px"
            overflow="hidden"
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
                <Text mt={1} fontSize="12px" color="taupe.500">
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
                  <Thead bg="cream.100">
                    <Tr>
                      <Th>Candidate</Th>
                      <Th>Email</Th>
                      <Th>Publication</Th>
                      <Th>Published At</Th>
                      <Th textAlign="right">Action</Th>
                    </Tr>
                  </Thead>

                  <Tbody>
                    {filteredCandidates.map((candidate) => (
                      <Tr key={candidate.candidateId}>
                        <Td>
                          <Text fontWeight="700">{candidate.fullName}</Text>
                          <Text fontSize="10px" color="taupe.500">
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
                          {candidate.publicationStatus === "PUBLISHED" ? (
                            <Button
                              size="xs"
                              colorScheme="red"
                              variant="outline"
                              onClick={() => setSelectedCandidate(candidate)}
                            >
                              Unpublish
                            </Button>
                          ) : (
                            <Text fontSize="12px" color="taupe.500">
                              Draft
                            </Text>
                          )}
                        </Td>
                      </Tr>
                    ))}

                    {filteredCandidates.length === 0 && (
                      <Tr>
                        <Td colSpan={5}>
                          <Text py={8} textAlign="center" color="taupe.500">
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
      </Container>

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
            <Text fontSize="13px" color="taupe.600" mb={5}>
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
                <Text fontSize="11px" color="taupe.500" textAlign="right">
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
