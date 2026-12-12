import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  AlertIcon,
  Badge,
  Box,
  Button,
  ButtonGroup,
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
import { adminEmployerApi } from "../../api/adminEmployerApi";
import { clearAuth } from "../../store/authSlice";

const formatLabel = (value) =>
  String(value)
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/_/g, " ")
    .replace(/^./, (char) => char.toUpperCase());

const escapeRegExp = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const highlightMatchedTerms = (value, terms = []) => {
  const textValue = String(value ?? "");
  const safeTerms = [...new Set((terms || []).filter(Boolean).map(String))];
  if (!textValue || safeTerms.length === 0) return textValue;

  const pattern = new RegExp(
    `(${safeTerms.map(escapeRegExp).join("|")})`,
    "ig",
  );
  return textValue.split(pattern).map((part, index) => {
    const isMatch = safeTerms.some(
      (term) => term.toLocaleLowerCase() === part.toLocaleLowerCase(),
    );
    return isMatch ? (
      <Box
        as="mark"
        key={`match-${index}`}
        bg="yellow.200"
        color="inherit"
        px="1px"
        borderRadius="2px"
      >
        {part}
      </Box>
    ) : (
      part
    );
  });
};

const displayValue = (value) => {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) return value.length ? value : "—";
  if (typeof value === "object") return value;
  return String(value);
};

function ProfileData({ data }) {
  if (data === null || data === undefined || data === "") {
    return <Text color="taupe.500">—</Text>;
  }

  if (Array.isArray(data)) {
    if (!data.length) return <Text color="taupe.500">No records</Text>;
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
                    <Text fontSize="xs" color="taupe.500" fontWeight="700">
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
    if (!entries.length) return <Text color="taupe.500">—</Text>;
    return (
      <Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={3}>
        {entries.map(([key, value]) => (
          <GridItem key={key}>
            <Text fontSize="xs" color="taupe.500" fontWeight="700">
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
  const [directoryTab, setDirectoryTab] = useState("candidates");
  const [directorySearch, setDirectorySearch] = useState("");
  const [directoryRows, setDirectoryRows] = useState([]);
  const [directoryLoading, setDirectoryLoading] = useState(false);
  const [directoryError, setDirectoryError] = useState("");
  const [directoryPage, setDirectoryPage] = useState(0);
  const [directoryTotalPages, setDirectoryTotalPages] = useState(0);
  const [directoryTotalElements, setDirectoryTotalElements] = useState(0);
  const DIRECTORY_PAGE_SIZE = 25;
  const [directoryFilters, setDirectoryFilters] = useState({
    profileStatus: "",
    source: "",
    referringPartner: "",
    employmentVerificationStatus: "",
    profileVisibility: "",
    registeredFrom: "",
    registeredTo: "",
  });

  const [employerSearch, setEmployerSearch] = useState("");
  const [employerRows, setEmployerRows] = useState([]);
  const [employerLoading, setEmployerLoading] = useState(false);
  const [employerError, setEmployerError] = useState("");
  const [employerPage, setEmployerPage] = useState(0);
  const [employerTotalPages, setEmployerTotalPages] = useState(0);
  const [employerTotalElements, setEmployerTotalElements] = useState(0);
  const EMPLOYER_PAGE_SIZE = 25;
  const [employerFilters, setEmployerFilters] = useState({
    engagementStatus: "",
    engagementType: "",
    leadSource: "",
    registeredFrom: "",
    registeredTo: "",
  });

  // Employer verification queue is loaded from the backend.
  const [employerVerificationRows, setEmployerVerificationRows] = useState([]);
  const [employerVerificationLoading, setEmployerVerificationLoading] =
    useState(false);
  const [employerVerificationError, setEmployerVerificationError] =
    useState("");
  const [employerVerificationCount, setEmployerVerificationCount] = useState(0);
  const [employerActiveCount, setEmployerActiveCount] = useState(0);
  const [employerSuspendedCount, setEmployerSuspendedCount] = useState(0);
  const [employerVerificationView, setEmployerVerificationView] =
    useState("PENDING");
  const [employerVerificationSearch, setEmployerVerificationSearch] =
    useState("");
  const [selectedEmployerVerification, setSelectedEmployerVerification] =
    useState(null);
  const [employerVerificationDetails, setEmployerVerificationDetails] =
    useState(null);
  const [
    employerVerificationDetailsLoading,
    setEmployerVerificationDetailsLoading,
  ] = useState(false);
  const [
    employerVerificationDetailsError,
    setEmployerVerificationDetailsError,
  ] = useState("");
  const [
    employerVerificationActionLoading,
    setEmployerVerificationActionLoading,
  ] = useState(false);
  const [employerVerificationActionError, setEmployerVerificationActionError] =
    useState("");
  const [employerVerificationNotice, setEmployerVerificationNotice] =
    useState("");
  const [employerApprovalNote, setEmployerApprovalNote] = useState("");
  const [employerTrialEndDate, setEmployerTrialEndDate] = useState("");
  const [employerSuspensionReason, setEmployerSuspensionReason] = useState("");
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [note, setNote] = useState("");
  const [section, setSection] = useState("");
  const [saving, setSaving] = useState(false);

  const [profileCandidate, setProfileCandidate] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [resumeLoading, setResumeLoading] = useState(false);
  const [resumeViewLoading, setResumeViewLoading] = useState(false);

  const [activeSection, setActiveSection] = useState("home");

  // Talent Search (profile, resume, or combined keyword search).
  const [talentSearch, setTalentSearch] = useState("");
  const [talentLocation, setTalentLocation] = useState("");
  const [talentDesiredTitle, setTalentDesiredTitle] = useState("");
  const [talentNoticePeriodMax, setTalentNoticePeriodMax] = useState("");
  const [talentSort, setTalentSort] = useState("NEWEST");
  const [talentSearchIn, setTalentSearchIn] = useState("PROFILE");
  const [talentRows, setTalentRows] = useState([]);
  const [talentPage, setTalentPage] = useState(0);
  const [talentTotalPages, setTalentTotalPages] = useState(0);
  const [talentTotalElements, setTalentTotalElements] = useState(0);
  const [talentLoading, setTalentLoading] = useState(false);
  const [talentError, setTalentError] = useState("");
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

  const runTalentSearch = async (requestedPage = 0, overrides = {}) => {
    const values = {
      q: overrides.q ?? talentSearch,
      location: overrides.location ?? talentLocation,
      desiredTitle: overrides.desiredTitle ?? talentDesiredTitle,
      noticePeriodMax: overrides.noticePeriodMax ?? talentNoticePeriodMax,
      sort: overrides.sort ?? talentSort,
      searchIn: overrides.searchIn ?? talentSearchIn,
    };

    try {
      setTalentLoading(true);
      setTalentError("");

      const params = {
        page: requestedPage,
        size: 25,
        sort: values.sort,
        searchIn: values.searchIn,
      };
      if (values.q.trim()) params.q = values.q.trim();
      if (values.location.trim()) params.location = values.location.trim();
      if (values.desiredTitle.trim()) {
        params.desiredTitle = values.desiredTitle.trim();
      }
      if (
        values.noticePeriodMax !== "" &&
        values.noticePeriodMax !== null &&
        values.noticePeriodMax !== undefined
      ) {
        params.noticePeriodMax = values.noticePeriodMax;
      }

      const response = await adminCandidateApi.searchTalent(params);
      const pageData = response.data || {};
      setTalentRows(Array.isArray(pageData.content) ? pageData.content : []);
      setTalentPage(
        Number.isInteger(pageData.number) ? pageData.number : requestedPage,
      );
      setTalentTotalPages(
        Number.isInteger(pageData.totalPages) ? pageData.totalPages : 0,
      );
      setTalentTotalElements(
        Number.isInteger(pageData.totalElements) ? pageData.totalElements : 0,
      );
    } catch (e) {
      setTalentRows([]);
      setTalentTotalPages(0);
      setTalentTotalElements(0);
      setTalentError(
        e.response?.data?.message || "Unable to search candidate profiles.",
      );
    } finally {
      setTalentLoading(false);
    }
  };

  const clearTalentSearch = () => {
    const empty = {
      q: "",
      location: "",
      desiredTitle: "",
      noticePeriodMax: "",
      sort: "NEWEST",
      searchIn: "PROFILE",
    };
    setTalentSearch(empty.q);
    setTalentLocation(empty.location);
    setTalentDesiredTitle(empty.desiredTitle);
    setTalentNoticePeriodMax(empty.noticePeriodMax);
    setTalentSort(empty.sort);
    setTalentSearchIn(empty.searchIn);
    setTalentPage(0);
    runTalentSearch(0, empty);
  };

  const loadDirectory = async (
    requestedPage = directoryPage,
    overrides = {},
  ) => {
    try {
      setDirectoryLoading(true);
      setDirectoryError("");

      const params = {
        page: requestedPage,
        size: DIRECTORY_PAGE_SIZE,
      };
      const activeSearch = overrides.search ?? directorySearch;
      const activeFilters = overrides.filters ?? directoryFilters;
      if (activeSearch.trim()) params.q = activeSearch.trim();
      if (activeFilters.profileStatus) {
        params.publicationStatus = activeFilters.profileStatus;
      }
      if (activeFilters.employmentVerificationStatus) {
        params.employmentVerificationStatus =
          activeFilters.employmentVerificationStatus;
      }
      if (activeFilters.profileVisibility) {
        params.profileVisibility = activeFilters.profileVisibility;
      }
      if (activeFilters.source) params.source = activeFilters.source.trim();
      if (activeFilters.referringPartner) {
        params.referringPartner = activeFilters.referringPartner.trim();
      }
      if (activeFilters.registeredFrom) {
        params.registeredFrom = activeFilters.registeredFrom;
      }
      if (activeFilters.registeredTo) {
        params.registeredTo = activeFilters.registeredTo;
      }

      const response = await adminCandidateApi.getDirectory(params);
      const pageData = response.data || {};
      setDirectoryRows(Array.isArray(pageData.content) ? pageData.content : []);
      setDirectoryPage(
        Number.isInteger(pageData.number) ? pageData.number : requestedPage,
      );
      setDirectoryTotalPages(
        Number.isInteger(pageData.totalPages) ? pageData.totalPages : 0,
      );
      setDirectoryTotalElements(
        Number.isInteger(pageData.totalElements) ? pageData.totalElements : 0,
      );
    } catch (e) {
      setDirectoryRows([]);
      setDirectoryError(
        e.response?.data?.message || "Unable to load the candidate directory.",
      );
    } finally {
      setDirectoryLoading(false);
    }
  };

  const loadEmployerDirectory = async (
    requestedPage = employerPage,
    overrides = {},
  ) => {
    try {
      setEmployerLoading(true);
      setEmployerError("");

      const params = {
        page: requestedPage,
        size: EMPLOYER_PAGE_SIZE,
      };
      const activeSearch = overrides.search ?? employerSearch;
      const activeFilters = overrides.filters ?? employerFilters;

      if (activeSearch.trim()) params.q = activeSearch.trim();
      if (activeFilters.engagementStatus) {
        params.engagementStatus = activeFilters.engagementStatus;
      }
      if (activeFilters.engagementType) {
        params.engagementType = activeFilters.engagementType;
      }
      if (activeFilters.leadSource) {
        params.leadSource = activeFilters.leadSource;
      }
      if (activeFilters.registeredFrom) {
        params.registeredFrom = activeFilters.registeredFrom;
      }
      if (activeFilters.registeredTo) {
        params.registeredTo = activeFilters.registeredTo;
      }

      const response = await adminEmployerApi.getDirectory(params);
      const pageData = response.data || {};
      setEmployerRows(Array.isArray(pageData.content) ? pageData.content : []);
      setEmployerPage(
        Number.isInteger(pageData.number) ? pageData.number : requestedPage,
      );
      setEmployerTotalPages(
        Number.isInteger(pageData.totalPages) ? pageData.totalPages : 0,
      );
      setEmployerTotalElements(
        Number.isInteger(pageData.totalElements) ? pageData.totalElements : 0,
      );
    } catch (e) {
      setEmployerRows([]);
      setEmployerError(
        e.response?.data?.message || "Unable to load the employer directory.",
      );
    } finally {
      setEmployerLoading(false);
    }
  };

  const updateEmployerFilter = (key, value) => {
    setEmployerFilters((current) => ({ ...current, [key]: value }));
  };

  const refreshEmployerVerificationCounts = async () => {
    const [pending, active, suspended] = await Promise.allSettled([
      adminEmployerApi.getPendingVerificationCount(),
      adminEmployerApi.getActiveEngagementCount(),
      adminEmployerApi.getSuspendedEngagementCount(),
    ]);
    if (pending.status === "fulfilled")
      setEmployerVerificationCount(Number(pending.value.data) || 0);
    if (active.status === "fulfilled")
      setEmployerActiveCount(Number(active.value.data) || 0);
    if (suspended.status === "fulfilled")
      setEmployerSuspendedCount(Number(suspended.value.data) || 0);
  };

  const loadEmployerVerificationView = async (
    view = employerVerificationView,
  ) => {
    const listMethods = {
      PENDING: adminEmployerApi.getPendingVerifications,
      ACTIVE: adminEmployerApi.getActiveEngagements,
      SUSPENDED: adminEmployerApi.getSuspendedEngagements,
    };
    const countMethods = {
      PENDING: adminEmployerApi.getPendingVerificationCount,
      ACTIVE: adminEmployerApi.getActiveEngagementCount,
      SUSPENDED: adminEmployerApi.getSuspendedEngagementCount,
    };

    try {
      setEmployerVerificationLoading(true);
      setEmployerVerificationError("");
      const [queueResult, countResult] = await Promise.all([
        listMethods[view](),
        countMethods[view](),
      ]);
      const rows = Array.isArray(queueResult.data) ? queueResult.data : [];
      setEmployerVerificationRows(rows);
      const count = Number(countResult.data);
      const safeCount = Number.isFinite(count) ? count : rows.length;

      if (view === "PENDING") setEmployerVerificationCount(safeCount);
      if (view === "ACTIVE") setEmployerActiveCount(safeCount);
      if (view === "SUSPENDED") setEmployerSuspendedCount(safeCount);
    } catch (e) {
      setEmployerVerificationRows([]);
      setEmployerVerificationError(
        e.response?.data?.message ||
          `Unable to load ${view.toLowerCase()} employer engagements.`,
      );
    } finally {
      setEmployerVerificationLoading(false);
    }
  };

  const loadEmployerPendingVerifications = () =>
    loadEmployerVerificationView("PENDING");

  const changeEmployerVerificationView = (view) => {
    setEmployerVerificationView(view);
    setEmployerVerificationSearch("");
    loadEmployerVerificationView(view);
  };

  const openEmployerVerification = async (engagement) => {
    setSelectedEmployerVerification(engagement);
    setEmployerVerificationDetails(null);
    setEmployerVerificationDetailsError("");
    setEmployerVerificationActionError("");
    setEmployerApprovalNote("");

    const defaultTrialEnd = new Date();
    defaultTrialEnd.setMonth(defaultTrialEnd.getMonth() + 3);
    const localTrialDate = [
      defaultTrialEnd.getFullYear(),
      String(defaultTrialEnd.getMonth() + 1).padStart(2, "0"),
      String(defaultTrialEnd.getDate()).padStart(2, "0"),
    ].join("-");
    setEmployerTrialEndDate(
      engagement.engagementType === "HIRING_TALENT_SEARCH"
        ? localTrialDate
        : "",
    );

    try {
      setEmployerVerificationDetailsLoading(true);
      const response = await adminEmployerApi.getVerificationDetails(
        engagement.engagementId,
      );
      setEmployerVerificationDetails(response.data || null);
    } catch (e) {
      setEmployerVerificationDetailsError(
        e.response?.data?.message ||
          "Unable to load employer engagement details.",
      );
    } finally {
      setEmployerVerificationDetailsLoading(false);
    }
  };

  const closeEmployerVerification = () => {
    if (employerVerificationActionLoading) return;
    setSelectedEmployerVerification(null);
    setEmployerVerificationDetails(null);
    setEmployerVerificationDetailsError("");
    setEmployerVerificationDetailsLoading(false);
    setEmployerVerificationActionError("");
    setEmployerApprovalNote("");
    setEmployerTrialEndDate("");
    setEmployerSuspensionReason("");
  };

  const handleApproveEmployerEngagement = async () => {
    const engagementId = selectedEmployerVerification?.engagementId;
    if (
      !engagementId ||
      employerVerificationDetails?.engagementStatus !== "PENDING_VERIFICATION"
    ) {
      return;
    }

    try {
      setEmployerVerificationActionLoading(true);
      setEmployerVerificationActionError("");

      await adminEmployerApi.approveVerification(engagementId, {
        internalNote: employerApprovalNote.trim() || null,
        trialEndDate: employerTrialEndDate || null,
      });

      setEmployerVerificationNotice(
        `Employer engagement for ${employerVerificationDetails.companyName || "the selected company"} was approved.`,
      );
      setSelectedEmployerVerification(null);
      setEmployerVerificationDetails(null);
      setEmployerVerificationDetailsError("");
      setEmployerVerificationActionError("");
      setEmployerApprovalNote("");
      setEmployerTrialEndDate("");
      await Promise.all([
        loadEmployerPendingVerifications(),
        refreshEmployerVerificationCounts(),
      ]);
    } catch (e) {
      setEmployerVerificationActionError(
        e.response?.data?.message || "Unable to approve employer engagement.",
      );
    } finally {
      setEmployerVerificationActionLoading(false);
    }
  };

  const handleSuspendEmployerEngagement = async () => {
    const engagementId = selectedEmployerVerification?.engagementId;
    const reason = employerSuspensionReason.trim();
    if (
      !engagementId ||
      !reason ||
      employerVerificationDetails?.engagementStatus !== "ACTIVE"
    )
      return;

    try {
      setEmployerVerificationActionLoading(true);
      setEmployerVerificationActionError("");
      await adminEmployerApi.suspendEngagement(engagementId, { reason });
      setEmployerVerificationNotice(
        `Employer engagement for ${employerVerificationDetails.companyName || "the selected company"} was suspended.`,
      );
      setSelectedEmployerVerification(null);
      setEmployerVerificationDetails(null);
      setEmployerSuspensionReason("");
      await Promise.all([
        loadEmployerVerificationView(employerVerificationView),
        refreshEmployerVerificationCounts(),
      ]);
    } catch (e) {
      setEmployerVerificationActionError(
        e.response?.data?.message || "Unable to suspend employer engagement.",
      );
    } finally {
      setEmployerVerificationActionLoading(false);
    }
  };

  const handleReinstateEmployerEngagement = async () => {
    const engagementId = selectedEmployerVerification?.engagementId;
    if (
      !engagementId ||
      employerVerificationDetails?.engagementStatus !== "SUSPENDED"
    )
      return;

    try {
      setEmployerVerificationActionLoading(true);
      setEmployerVerificationActionError("");
      await adminEmployerApi.reinstateEngagement(engagementId);
      setEmployerVerificationNotice(
        `Employer engagement for ${employerVerificationDetails.companyName || "the selected company"} was reinstated.`,
      );
      setSelectedEmployerVerification(null);
      setEmployerVerificationDetails(null);
      await Promise.all([
        loadEmployerVerificationView(employerVerificationView),
        refreshEmployerVerificationCounts(),
      ]);
    } catch (e) {
      setEmployerVerificationActionError(
        e.response?.data?.message || "Unable to reinstate employer engagement.",
      );
    } finally {
      setEmployerVerificationActionLoading(false);
    }
  };

  const filteredEmployerVerificationRows = useMemo(() => {
    const query = employerVerificationSearch.trim().toLowerCase();
    if (!query) return employerVerificationRows;

    return employerVerificationRows.filter((row) =>
      `${row.companyName || ""} ${row.primaryContactName || ""} ${row.primaryContactEmail || ""}`
        .toLowerCase()
        .includes(query),
    );
  }, [employerVerificationRows, employerVerificationSearch]);

  useEffect(() => {
    loadCandidates();
    loadPendingVerifications();
    loadEmployerPendingVerifications();
    refreshEmployerVerificationCounts();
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

  const updateDirectoryFilter = (key, value) => {
    setDirectoryFilters((current) => ({ ...current, [key]: value }));
  };

  const publishedCount = candidates.filter(
    (c) => c.publicationStatus === "PUBLISHED",
  ).length;

  const draftCount = candidates.filter(
    (c) => c.publicationStatus === "DRAFT",
  ).length;

  const oldestVerificationAge = useMemo(() => {
    const dates = pendingVerifications
      .map((item) => item.verificationTriggeredAt)
      .filter(Boolean)
      .map((value) => new Date(value).getTime())
      .filter((value) => Number.isFinite(value));

    if (!dates.length) return null;
    const oldest = Math.min(...dates);
    return Math.max(0, Math.floor((Date.now() - oldest) / 86400000));
  }, [pendingVerifications]);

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

      <Container maxW="1600px" py={8} px={{ base: 3, md: 6 }}>
        <Flex align="stretch" gap={6} direction={{ base: "column", lg: "row" }}>
          {/* Sticky full-height sidebar */}
          <Box
            width={{ base: "100%", lg: "270px" }}
            minW={{ lg: "270px" }}
            minH={{ base: "auto", lg: "calc(100vh - 112px)" }}
            height={{ lg: "calc(100vh - 112px)" }}
            alignSelf="stretch"
            position={{ base: "static", lg: "sticky" }}
            top={{ lg: "16px" }}
            bg="#35101F"
            color="white"
            borderRadius="xl"
            overflow="hidden"
            boxShadow="xl"
          >
            <Flex direction="column" height="100%" minH={0} p={4}>
              {/* Brand header stays visible while navigation scrolls. */}
              <HStack spacing={3} px={2} py={3} flexShrink={0}>
                <Flex
                  width="42px"
                  height="42px"
                  flexShrink={0}
                  bg="#E8BD70"
                  color="#35101F"
                  borderRadius="lg"
                  align="center"
                  justify="center"
                  fontWeight="900"
                  fontSize="xl"
                >
                  S
                </Flex>
                <Box>
                  <Text fontWeight="900" letterSpacing="0.12em" color="#FFFFFF">
                    SPRINGBOARD
                  </Text>
                  <Text fontSize="xs" color="#E7CAD3">
                    ADMIN WORKSPACE
                  </Text>
                </Box>
              </HStack>

              <Divider borderColor="#765064" my={3} flexShrink={0} />

              {/* Scrollable navigation: high-contrast labels remain readable,
                  including disabled items that are not implemented yet. */}
              <Box
                flex="1"
                minH={0}
                overflowY="scroll"
                pr={2}
                sx={{
                  overscrollBehavior: "contain",
                  scrollbarGutter: "stable",
                  "&::-webkit-scrollbar": { width: "7px" },
                  "&::-webkit-scrollbar-track": {
                    background: "rgba(255,255,255,0.08)",
                    borderRadius: "8px",
                  },
                  "&::-webkit-scrollbar-thumb": {
                    background: "#E8BD70",
                    borderRadius: "8px",
                    border: "1px solid #35101F",
                  },
                  "&::-webkit-scrollbar-thumb:hover": {
                    background: "#F2D69A",
                  },
                  scrollbarWidth: "thin",
                  scrollbarColor: "#E8BD70 rgba(255,255,255,0.08)",
                }}
              >
                {(() => {
                  const sectionHeading = {
                    px: 3,
                    mb: 2,
                    mt: 3,
                    fontSize: "xs",
                    fontWeight: "800",
                    letterSpacing: "0.13em",
                    color: "#E7CAD3",
                  };
                  const navButton = {
                    width: "100%",
                    minH: "42px",
                    mb: 1,
                    px: 3,
                    justifyContent: "flex-start",
                    variant: "ghost",
                    color: "#FFF7FA",
                    fontSize: "sm",
                    fontWeight: "600",
                    borderRadius: "md",
                    textAlign: "left",
                    _hover: { bg: "#542039", color: "#FFFFFF" },
                    _focusVisible: {
                      boxShadow: "0 0 0 2px #E8BD70",
                      outline: "none",
                    },
                  };
                  const soonButton = {
                    ...navButton,
                    isDisabled: true,
                    opacity: 1,
                    color: "#E5D5DB",
                    _disabled: {
                      opacity: 1,
                      color: "#E5D5DB",
                      cursor: "not-allowed",
                      bg: "transparent",
                    },
                  };
                  const soonBadge = (
                    <Badge
                      ml="auto"
                      flexShrink={0}
                      fontSize="9px"
                      letterSpacing="0.06em"
                      color="#35101F"
                      bg="#E8BD70"
                      borderRadius="sm"
                      px={2}
                    >
                      SOON
                    </Badge>
                  );

                  return (
                    <>
                      <Text {...sectionHeading}>WORKSPACE</Text>
                      <Button
                        {...navButton}
                        bg={
                          activeSection === "home" ? "#7A2144" : "transparent"
                        }
                        _hover={{
                          bg: activeSection === "home" ? "#7A2144" : "#542039",
                        }}
                        onClick={() => setActiveSection("home")}
                      >
                        <Text as="span" w="22px" color="#E8BD70">
                          ⌂
                        </Text>
                        Home
                      </Button>
                      <Button
                        {...navButton}
                        bg={
                          activeSection === "directory"
                            ? "#7A2144"
                            : "transparent"
                        }
                        _hover={{
                          bg:
                            activeSection === "directory"
                              ? "#7A2144"
                              : "#542039",
                        }}
                        onClick={() => {
                          setActiveSection("directory");
                          setDirectoryTab("candidates");
                          loadDirectory(0);
                        }}
                      >
                        <Text as="span" w="22px" color="#E8BD70">
                          ⌕
                        </Text>
                        Directory
                      </Button>
                      <Button
                        {...navButton}
                        bg={
                          activeSection === "talent-search"
                            ? "#7A2144"
                            : "transparent"
                        }
                        _hover={{
                          bg:
                            activeSection === "talent-search"
                              ? "#7A2144"
                              : "#542039",
                        }}
                        onClick={() => {
                          setActiveSection("talent-search");
                          setTalentPage(0);
                          runTalentSearch(0);
                        }}
                      >
                        <Text as="span" w="22px" color="#E8BD70">
                          ⌘
                        </Text>
                        Talent Search
                      </Button>
                      <Text {...sectionHeading}>CANDIDATES</Text>
                      <Button
                        {...navButton}
                        bg={
                          activeSection === "candidates"
                            ? "#7A2144"
                            : "transparent"
                        }
                        _hover={{
                          bg:
                            activeSection === "candidates"
                              ? "#7A2144"
                              : "#542039",
                        }}
                        onClick={() => setActiveSection("candidates")}
                      >
                        <Text as="span" w="22px" color="#E8BD70">
                          ▦
                        </Text>
                        Candidate Management
                      </Button>
                      <Button
                        {...navButton}
                        bg={
                          activeSection === "verifications"
                            ? "#7A2144"
                            : "transparent"
                        }
                        _hover={{
                          bg:
                            activeSection === "verifications"
                              ? "#7A2144"
                              : "#542039",
                        }}
                        onClick={() => {
                          setActiveSection("verifications");
                          loadPendingVerifications();
                          setVerificationNotice("");
                        }}
                      >
                        <Text as="span" w="22px" color="#E8BD70">
                          ✓
                        </Text>
                        Pending Verifications
                        <Spacer />
                        {pendingVerifications.length > 0 && (
                          <Badge colorScheme="orange">
                            {pendingVerifications.length}
                          </Badge>
                        )}
                      </Button>
                      {/* <Button {...soonButton}>
                        <Text as="span" w="22px" color="#E8BD70">
                          ⇧
                        </Text>
                        Bulk Candidate Import{soonBadge}
                      </Button>
                      <Button {...soonButton}>
                        <Text as="span" w="22px" color="#E8BD70">
                          ☷
                        </Text>
                        Service Requests{soonBadge}
                      </Button> */}

                      <Divider borderColor="#765064" my={3} />
                      <Text {...sectionHeading}>REVIEWS &amp; OPERATIONS</Text>
                      <Button
                        {...navButton}
                        bg={
                          activeSection === "employer-verification"
                            ? "#7A2144"
                            : "transparent"
                        }
                        _hover={{
                          bg:
                            activeSection === "employer-verification"
                              ? "#7A2144"
                              : "#542039",
                        }}
                        onClick={() => {
                          setActiveSection("employer-verification");
                          loadEmployerPendingVerifications();
                        }}
                      >
                        <Text as="span" w="22px" color="#E8BD70">
                          ▣
                        </Text>
                        Employer Verification
                        <Spacer />
                        {employerVerificationCount > 0 && (
                          <Badge colorScheme="orange">
                            {employerVerificationCount}
                          </Badge>
                        )}
                      </Button>
                      <Button {...soonButton}>
                        <Text as="span" w="22px" color="#E8BD70">
                          ▤
                        </Text>
                        Application Review{soonBadge}
                      </Button>
                      {/* <Button {...soonButton}>
                        <Text as="span" w="22px" color="#E8BD70">
                          ↗
                        </Text>
                        Intro Requests{soonBadge}
                      </Button>
                      <Button {...soonButton}>
                        <Text as="span" w="22px" color="#E8BD70">
                          ◎
                        </Text>
                        Referral Outreach{soonBadge}
                      </Button>
                      <Button {...soonButton}>
                        <Text as="span" w="22px" color="#E8BD70">
                          ▥
                        </Text>
                        Engagement Metrics{soonBadge}
                      </Button>
                      <Button {...soonButton}>
                        <Text as="span" w="22px" color="#E8BD70">
                          ▧
                        </Text>
                        Brand Pages Awaiting Review{soonBadge}
                      </Button> */}

                      <Divider borderColor="#765064" my={3} />
                      <Text {...sectionHeading}>ADMINISTRATION</Text>
                      <Button {...soonButton}>
                        <Text as="span" w="22px" color="#E8BD70">
                          ⚙
                        </Text>
                        Audit Log{soonBadge}
                      </Button>
                      {/* 
                      <Divider borderColor="#765064" my={3} />
                      <Text {...sectionHeading}>PROGRAMMES</Text>
                      <Button {...soonButton}>
                        <Text as="span" w="22px" color="#E8BD70">
                          ♧
                        </Text>
                        Mentors &amp; Recruitment Partners{soonBadge}
                      </Button> */}
                    </>
                  );
                })()}
              </Box>

              <Divider borderColor="#765064" my={3} flexShrink={0} />
              <Text px={3} fontSize="xs" color="#E7CAD3" flexShrink={0}>
                Springboard Admin Portal
              </Text>
            </Flex>
          </Box>

          <Box flex="1" minW={0} width="100%">
            {activeSection === "home" && (
              <VStack align="stretch" spacing={6}>
                <Box>
                  <Heading size="md" color="brand.500">
                    Console Home
                  </Heading>
                  <Text mt={2} fontSize="14px" color="taupe.600">
                    A live overview of work waiting for the Springboard team.
                  </Text>
                </Box>

                <SimpleGrid columns={{ base: 1, sm: 2, xl: 4 }} spacing={4}>
                  <Box
                    bg="white"
                    p={5}
                    border="1px solid"
                    borderColor="cream.400"
                    borderRadius="lg"
                    boxShadow="sm"
                  >
                    <Text fontSize="sm" color="taupe.600">
                      Verification Requests
                    </Text>
                    <Heading size="2xl" color="brand.500" mt={2}>
                      {verificationLoading ? "—" : pendingVerifications.length}
                    </Heading>
                    <Text fontSize="xs" color="taupe.500" mt={2}>
                      {oldestVerificationAge === null
                        ? "No waiting requests"
                        : `Oldest waiting: ${oldestVerificationAge} day${oldestVerificationAge === 1 ? "" : "s"}`}
                    </Text>
                    <Button
                      mt={4}
                      size="sm"
                      variant="outlineGold"
                      onClick={() => setActiveSection("verifications")}
                    >
                      Open queue
                    </Button>
                  </Box>

                  {[
                    "Service Requests",
                    "Employers Pending Verification",
                    "Applications in Review",
                    "Intro Requests Stalled",
                    "Repeat Requests Open",
                    "Referral Leads Untouched",
                    "Brand Pages Awaiting Review",
                  ].map((label) => (
                    <Box
                      key={label}
                      bg="white"
                      p={5}
                      border="1px solid"
                      borderColor="cream.400"
                      borderRadius="lg"
                      boxShadow="sm"
                    >
                      <Text fontSize="sm" color="taupe.600">
                        {label}
                      </Text>
                      <Heading size="2xl" color="taupe.500" mt={2}>
                        —
                      </Heading>
                      <Text fontSize="xs" color="taupe.500" mt={2}>
                        Coming soon · backend queue not connected
                      </Text>
                    </Box>
                  ))}
                </SimpleGrid>

                <Box
                  bg="white"
                  p={5}
                  border="1px solid"
                  borderColor="cream.400"
                  borderRadius="lg"
                >
                  <Heading size="sm" color="brand.500">
                    Quick access
                  </Heading>
                  <Text fontSize="sm" color="taupe.600" mt={1} mb={4}>
                    Open an existing admin workspace.
                  </Text>
                  <HStack spacing={3} wrap="wrap">
                    <Button
                      variant="outlineGold"
                      onClick={() => setActiveSection("directory")}
                    >
                      Directory
                    </Button>
                    <Button
                      variant="outlineGold"
                      onClick={() => setActiveSection("candidates")}
                    >
                      Candidate Management
                    </Button>
                    <Button
                      variant="outlineGold"
                      onClick={() => {
                        setActiveSection("verifications");
                        loadPendingVerifications();
                      }}
                    >
                      Pending Verifications
                    </Button>
                  </HStack>
                </Box>
              </VStack>
            )}

            {activeSection === "directory" && (
              <VStack align="stretch" spacing={5}>
                <Box>
                  <Heading size="md" color="brand.500">
                    Directory
                  </Heading>
                  <Text mt={2} fontSize="14px" color="taupe.600">
                    Find existing candidate and employer records.
                  </Text>
                </Box>

                <HStack spacing={2}>
                  <Button
                    variant={
                      directoryTab === "candidates" ? "solid" : "outlineGold"
                    }
                    colorScheme={
                      directoryTab === "candidates" ? "pink" : undefined
                    }
                    onClick={() => setDirectoryTab("candidates")}
                  >
                    Candidates
                  </Button>
                  <Button
                    variant={
                      directoryTab === "employers" ? "solid" : "outlineGold"
                    }
                    colorScheme={
                      directoryTab === "employers" ? "pink" : undefined
                    }
                    onClick={() => {
                      setDirectoryTab("employers");
                      loadEmployerDirectory(0);
                    }}
                  >
                    Employers
                  </Button>
                </HStack>

                {directoryTab === "employers" ? (
                  <Box
                    bg="white"
                    border="1px solid"
                    borderColor="cream.400"
                    borderRadius="lg"
                    overflow="hidden"
                  >
                    <Box p={5} borderBottom="1px solid" borderColor="cream.300">
                      <Flex
                        justify="space-between"
                        align={{ base: "stretch", md: "center" }}
                        direction={{ base: "column", md: "row" }}
                        gap={3}
                      >
                        <Box>
                          <Heading size="sm" color="brand.500">
                            Find Employers
                          </Heading>
                          <Text fontSize="xs" color="taupe.500" mt={1}>
                            Search by company name or primary contact email.
                          </Text>
                        </Box>
                        <HStack>
                          <Input
                            value={employerSearch}
                            onChange={(e) => setEmployerSearch(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") loadEmployerDirectory(0);
                            }}
                            placeholder="Company name or contact email"
                            maxW={{ base: "100%", md: "330px" }}
                          />
                          <Button
                            variant="solid"
                            colorScheme="pink"
                            onClick={() => loadEmployerDirectory(0)}
                            isLoading={employerLoading}
                          >
                            Search
                          </Button>
                          <Button
                            variant="outlineGold"
                            onClick={() => loadEmployerDirectory(employerPage)}
                            isLoading={employerLoading}
                          >
                            Refresh
                          </Button>
                        </HStack>
                      </Flex>

                      <SimpleGrid
                        columns={{ base: 1, sm: 2, lg: 3 }}
                        spacing={3}
                        mt={4}
                      >
                        <FormControl>
                          <FormLabel fontSize="xs">Engagement status</FormLabel>
                          <Select
                            size="sm"
                            placeholder="All statuses"
                            value={employerFilters.engagementStatus}
                            onChange={(e) =>
                              updateEmployerFilter(
                                "engagementStatus",
                                e.target.value,
                              )
                            }
                          >
                            <option value="PENDING_VERIFICATION">
                              Pending verification
                            </option>
                            <option value="ACTIVE">Active</option>
                            <option value="SUSPENDED">Suspended</option>
                          </Select>
                        </FormControl>
                        <FormControl>
                          <FormLabel fontSize="xs">Engagement type</FormLabel>
                          <Select
                            size="sm"
                            placeholder="All engagement types"
                            value={employerFilters.engagementType}
                            onChange={(e) =>
                              updateEmployerFilter(
                                "engagementType",
                                e.target.value,
                              )
                            }
                          >
                            <option value="OUTPLACEMENT_SUPPORT">
                              Outplacement support
                            </option>
                            <option value="HIRING_TALENT_SEARCH">
                              Hiring talent search
                            </option>
                          </Select>
                        </FormControl>
                        <FormControl>
                          <FormLabel fontSize="xs">Lead source</FormLabel>
                          <Select
                            size="sm"
                            placeholder="All sources"
                            value={employerFilters.leadSource}
                            onChange={(e) =>
                              updateEmployerFilter("leadSource", e.target.value)
                            }
                          >
                            <option value="SELF_REGISTERED">
                              Self registered
                            </option>
                            <option value="INVITATION">Invitation</option>
                            <option value="PARTNER_REFERRAL">
                              Partner referral
                            </option>
                            <option value="ADMIN_ADDED">Admin added</option>
                            <option value="OTHER">Other</option>
                          </Select>
                        </FormControl>
                        <FormControl>
                          <FormLabel fontSize="xs">Registered from</FormLabel>
                          <Input
                            size="sm"
                            type="date"
                            value={employerFilters.registeredFrom}
                            onChange={(e) =>
                              updateEmployerFilter(
                                "registeredFrom",
                                e.target.value,
                              )
                            }
                          />
                        </FormControl>
                        <FormControl>
                          <FormLabel fontSize="xs">Registered to</FormLabel>
                          <Input
                            size="sm"
                            type="date"
                            value={employerFilters.registeredTo}
                            onChange={(e) =>
                              updateEmployerFilter(
                                "registeredTo",
                                e.target.value,
                              )
                            }
                          />
                        </FormControl>
                        <Flex align="end">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              const emptyFilters = {
                                engagementStatus: "",
                                engagementType: "",
                                leadSource: "",
                                registeredFrom: "",
                                registeredTo: "",
                              };
                              setEmployerSearch("");
                              setEmployerFilters(emptyFilters);
                              setEmployerPage(0);
                              loadEmployerDirectory(0, {
                                search: "",
                                filters: emptyFilters,
                              });
                            }}
                          >
                            Clear filters
                          </Button>
                        </Flex>
                      </SimpleGrid>
                    </Box>

                    {employerError && (
                      <Alert status="error" mx={5} mt={4} width="auto">
                        <AlertIcon />
                        {employerError}
                      </Alert>
                    )}

                    {employerLoading ? (
                      <Flex justify="center" py={12}>
                        <Spinner size="lg" color="accent.500" />
                      </Flex>
                    ) : (
                      <Box overflowX="auto">
                        <Table size="sm">
                          <Thead bg="cream.100">
                            <Tr>
                              <Th>Company</Th>
                              <Th>Primary Contact</Th>
                              <Th>Engagements</Th>
                              <Th>Account</Th>
                              <Th>Registered</Th>
                              <Th>Lead Source</Th>
                            </Tr>
                          </Thead>
                          <Tbody>
                            {employerRows.map((employer) => (
                              <Tr key={employer.companyId}>
                                <Td>
                                  <Text fontWeight="700">
                                    {employer.companyName || "—"}
                                  </Text>
                                  <Text fontSize="xs" color="taupe.500">
                                    {employer.industry
                                      ? formatLabel(employer.industry)
                                      : ""}
                                  </Text>
                                </Td>
                                <Td>
                                  <Text fontWeight="600">
                                    {employer.primaryContactName || "—"}
                                  </Text>
                                  <Text fontSize="xs" color="taupe.500">
                                    {employer.primaryContactEmail || "—"}
                                  </Text>
                                  {employer.primaryContactPhone && (
                                    <Text fontSize="xs" color="taupe.500">
                                      {employer.primaryContactPhone}
                                    </Text>
                                  )}
                                </Td>
                                <Td>
                                  {Array.isArray(employer.engagements) &&
                                  employer.engagements.length ? (
                                    <VStack align="start" spacing={1}>
                                      {employer.engagements.map(
                                        (engagement, index) => (
                                          <HStack
                                            key={`${engagement.engagementType}-${index}`}
                                            spacing={2}
                                          >
                                            <Text fontSize="xs">
                                              {formatLabel(
                                                engagement.engagementType ||
                                                  "—",
                                              )}
                                            </Text>
                                            <Badge
                                              colorScheme={
                                                engagement.engagementStatus ===
                                                "ACTIVE"
                                                  ? "green"
                                                  : engagement.engagementStatus ===
                                                      "PENDING_VERIFICATION"
                                                    ? "orange"
                                                    : "red"
                                              }
                                            >
                                              {formatLabel(
                                                engagement.engagementStatus ||
                                                  "—",
                                              )}
                                            </Badge>
                                          </HStack>
                                        ),
                                      )}
                                    </VStack>
                                  ) : (
                                    "—"
                                  )}
                                </Td>
                                <Td>
                                  <Badge
                                    colorScheme={
                                      employer.accountActive ? "green" : "gray"
                                    }
                                  >
                                    {employer.accountActive
                                      ? "Active"
                                      : "Inactive"}
                                  </Badge>
                                </Td>
                                <Td>
                                  {employer.registeredAt
                                    ? new Date(
                                        employer.registeredAt,
                                      ).toLocaleDateString()
                                    : "—"}
                                </Td>
                                <Td>
                                  {employer.leadSource
                                    ? formatLabel(employer.leadSource)
                                    : "—"}
                                </Td>
                              </Tr>
                            ))}
                            {employerRows.length === 0 && (
                              <Tr>
                                <Td colSpan={6}>
                                  <Text
                                    textAlign="center"
                                    color="taupe.500"
                                    py={8}
                                  >
                                    No matching employers found.
                                  </Text>
                                </Td>
                              </Tr>
                            )}
                          </Tbody>
                        </Table>
                      </Box>
                    )}

                    <Flex
                      justify="space-between"
                      align={{ base: "stretch", md: "center" }}
                      direction={{ base: "column", md: "row" }}
                      gap={3}
                      p={4}
                      borderTop="1px solid"
                      borderColor="cream.300"
                    >
                      <Text fontSize="xs" color="taupe.500">
                        {employerTotalElements} employer(s) · Page{" "}
                        {employerTotalPages ? employerPage + 1 : 0} of{" "}
                        {employerTotalPages}
                      </Text>
                      <HStack spacing={2}>
                        <Button
                          size="sm"
                          variant="outlineGold"
                          isDisabled={employerPage <= 0 || employerLoading}
                          onClick={() =>
                            loadEmployerDirectory(employerPage - 1)
                          }
                        >
                          Previous
                        </Button>
                        <Button
                          size="sm"
                          variant="outlineGold"
                          isDisabled={
                            employerTotalPages === 0 ||
                            employerPage + 1 >= employerTotalPages ||
                            employerLoading
                          }
                          onClick={() =>
                            loadEmployerDirectory(employerPage + 1)
                          }
                        >
                          Next
                        </Button>
                      </HStack>
                    </Flex>
                  </Box>
                ) : (
                  <Box
                    bg="white"
                    border="1px solid"
                    borderColor="cream.400"
                    borderRadius="lg"
                    overflow="hidden"
                  >
                    <Box p={5} borderBottom="1px solid" borderColor="cream.300">
                      <Flex
                        justify="space-between"
                        align={{ base: "stretch", md: "center" }}
                        direction={{ base: "column", md: "row" }}
                        gap={3}
                      >
                        <Box>
                          <Heading size="sm" color="brand.500">
                            Find Candidates
                          </Heading>
                          <Text fontSize="xs" color="taupe.500" mt={1}>
                            Search by name, email, phone or candidate code.
                          </Text>
                        </Box>
                        <HStack>
                          <Input
                            value={directorySearch}
                            onChange={(e) => setDirectorySearch(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") loadDirectory(0);
                            }}
                            placeholder="Name, email, phone or code"
                            maxW={{ base: "100%", md: "330px" }}
                          />
                          <Button
                            variant="solid"
                            colorScheme="pink"
                            onClick={() => loadDirectory(0)}
                            isLoading={directoryLoading}
                          >
                            Search
                          </Button>
                          <Button
                            variant="outlineGold"
                            onClick={() => loadDirectory(directoryPage)}
                            isLoading={directoryLoading}
                          >
                            Refresh
                          </Button>
                        </HStack>
                      </Flex>
                      <SimpleGrid
                        columns={{ base: 1, sm: 2, lg: 4 }}
                        spacing={3}
                        mt={4}
                      >
                        <FormControl>
                          <FormLabel fontSize="xs">Profile status</FormLabel>
                          <Select
                            size="sm"
                            placeholder="All statuses"
                            value={directoryFilters.profileStatus}
                            onChange={(e) =>
                              updateDirectoryFilter(
                                "profileStatus",
                                e.target.value,
                              )
                            }
                          >
                            <option value="PUBLISHED">Published</option>
                            <option value="DRAFT">Draft</option>
                            <option value="PLACED">Placed</option>
                            <option value="INACTIVE">Inactive</option>
                          </Select>
                        </FormControl>
                        <FormControl>
                          <FormLabel fontSize="xs">
                            Employment verification
                          </FormLabel>
                          <Select
                            size="sm"
                            placeholder="All statuses"
                            value={
                              directoryFilters.employmentVerificationStatus
                            }
                            onChange={(e) =>
                              updateDirectoryFilter(
                                "employmentVerificationStatus",
                                e.target.value,
                              )
                            }
                          >
                            <option value="NOT_VERIFIED">Not verified</option>
                            <option value="PENDING">Pending</option>
                            <option value="VERIFIED">Verified</option>
                            <option value="DISCREPANCY_FOUND">
                              Discrepancy found
                            </option>
                          </Select>
                        </FormControl>
                        <FormControl>
                          <FormLabel fontSize="xs">
                            Profile visibility
                          </FormLabel>
                          <Select
                            size="sm"
                            placeholder="All visibility"
                            value={directoryFilters.profileVisibility}
                            onChange={(e) =>
                              updateDirectoryFilter(
                                "profileVisibility",
                                e.target.value,
                              )
                            }
                          >
                            <option value="PRIVATE">Private</option>
                            <option value="PUBLIC">Public</option>
                            <option value="LET_EMPLOYERS_SEE_ME">
                              Let employers see me
                            </option>
                          </Select>
                        </FormControl>
                        <FormControl>
                          <FormLabel fontSize="xs">Source</FormLabel>
                          <Input
                            size="sm"
                            placeholder="Exact source"
                            value={directoryFilters.source}
                            onChange={(e) =>
                              updateDirectoryFilter("source", e.target.value)
                            }
                          />
                        </FormControl>
                        <FormControl>
                          <FormLabel fontSize="xs">Referring partner</FormLabel>
                          <Input
                            size="sm"
                            placeholder="Partner name"
                            value={directoryFilters.referringPartner}
                            onChange={(e) =>
                              updateDirectoryFilter(
                                "referringPartner",
                                e.target.value,
                              )
                            }
                          />
                        </FormControl>
                        <FormControl>
                          <FormLabel fontSize="xs">Registered from</FormLabel>
                          <Input
                            size="sm"
                            type="date"
                            value={directoryFilters.registeredFrom}
                            onChange={(e) =>
                              updateDirectoryFilter(
                                "registeredFrom",
                                e.target.value,
                              )
                            }
                          />
                        </FormControl>
                        <FormControl>
                          <FormLabel fontSize="xs">Registered to</FormLabel>
                          <Input
                            size="sm"
                            type="date"
                            value={directoryFilters.registeredTo}
                            onChange={(e) =>
                              updateDirectoryFilter(
                                "registeredTo",
                                e.target.value,
                              )
                            }
                          />
                        </FormControl>
                        <Flex align="end">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setDirectorySearch("");
                              const emptyFilters = {
                                profileStatus: "",
                                source: "",
                                referringPartner: "",
                                employmentVerificationStatus: "",
                                profileVisibility: "",
                                registeredFrom: "",
                                registeredTo: "",
                              };
                              setDirectoryFilters(emptyFilters);
                              setDirectoryPage(0);
                              loadDirectory(0, {
                                search: "",
                                filters: emptyFilters,
                              });
                            }}
                          >
                            Clear filters
                          </Button>
                        </Flex>
                      </SimpleGrid>
                    </Box>

                    {directoryError && (
                      <Alert status="error" mx={5} mt={4} width="auto">
                        <AlertIcon />
                        {directoryError}
                      </Alert>
                    )}
                    {directoryLoading ? (
                      <Flex justify="center" py={12}>
                        <Spinner size="lg" color="accent.500" />
                      </Flex>
                    ) : (
                      <Box overflowX="auto">
                        <Table size="sm">
                          <Thead bg="cream.100">
                            <Tr>
                              <Th>Candidate Code</Th>
                              <Th>Candidate</Th>
                              <Th>City</Th>
                              <Th>Profile Status</Th>
                              <Th>Source</Th>
                              <Th>Registered</Th>
                              <Th>Completion</Th>
                            </Tr>
                          </Thead>
                          <Tbody>
                            {directoryRows.map((candidate) => (
                              <Tr
                                key={candidate.candidateId}
                                _hover={{ bg: "cream.100", cursor: "pointer" }}
                                onClick={() => openCandidateProfile(candidate)}
                              >
                                <Td>
                                  {candidate.candidateCode ||
                                    candidate.code ||
                                    candidate.candidateId ||
                                    "—"}
                                </Td>
                                <Td>
                                  <Text fontWeight="700">
                                    {candidate.fullName ||
                                      candidate.name ||
                                      "—"}
                                  </Text>
                                  <Text fontSize="xs" color="taupe.500">
                                    {candidate.email || ""}
                                  </Text>
                                </Td>
                                <Td>{candidate.city || "—"}</Td>
                                <Td>
                                  <Badge
                                    colorScheme={
                                      (candidate.profileStatus ||
                                        candidate.publicationStatus) ===
                                      "PUBLISHED"
                                        ? "green"
                                        : "orange"
                                    }
                                  >
                                    {candidate.profileStatus ||
                                      candidate.publicationStatus ||
                                      "—"}
                                  </Badge>
                                </Td>
                                <Td>
                                  {candidate.source ||
                                    candidate.registrationSource ||
                                    "—"}
                                </Td>
                                <Td>
                                  {candidate.dateRegistered ||
                                  candidate.registeredAt ||
                                  candidate.createdAt
                                    ? new Date(
                                        candidate.dateRegistered ||
                                          candidate.registeredAt ||
                                          candidate.createdAt,
                                      ).toLocaleDateString()
                                    : "—"}
                                </Td>
                                <Td>
                                  {candidate.completionPercentage != null
                                    ? `${candidate.completionPercentage}%`
                                    : "—"}
                                </Td>
                              </Tr>
                            ))}
                            {directoryRows.length === 0 && (
                              <Tr>
                                <Td colSpan={7}>
                                  <Text
                                    textAlign="center"
                                    color="taupe.500"
                                    py={8}
                                  >
                                    No matching candidates found.
                                  </Text>
                                </Td>
                              </Tr>
                            )}
                          </Tbody>
                        </Table>
                      </Box>
                    )}
                    <Flex
                      justify="space-between"
                      align={{ base: "stretch", md: "center" }}
                      direction={{ base: "column", md: "row" }}
                      gap={3}
                      p={4}
                      borderTop="1px solid"
                      borderColor="cream.300"
                    >
                      <Text fontSize="xs" color="taupe.500">
                        {directoryTotalElements} candidate(s) · Page{" "}
                        {directoryTotalPages ? directoryPage + 1 : 0} of{" "}
                        {directoryTotalPages}
                      </Text>
                      <HStack spacing={2}>
                        <Button
                          size="sm"
                          variant="outlineGold"
                          isDisabled={directoryPage <= 0 || directoryLoading}
                          onClick={() => loadDirectory(directoryPage - 1)}
                        >
                          Previous
                        </Button>
                        <Button
                          size="sm"
                          variant="outlineGold"
                          isDisabled={
                            directoryTotalPages === 0 ||
                            directoryPage + 1 >= directoryTotalPages ||
                            directoryLoading
                          }
                          onClick={() => loadDirectory(directoryPage + 1)}
                        >
                          Next
                        </Button>
                      </HStack>
                    </Flex>
                  </Box>
                )}
              </VStack>
            )}

            <Box display={activeSection === "candidates" ? "block" : "none"}>
              <VStack align="stretch" spacing={7}>
                <Box>
                  <Heading size="md" color="brand.500">
                    Candidate Management
                  </Heading>
                  <Text mt={2} fontSize="14px" color="taupe.600">
                    Review candidate profiles and manage publication status.
                  </Text>
                </Box>

                <SimpleGrid columns={{ base: 1, md: 3 }} spacing={5}>
                  <Stat
                    bg="white"
                    p={6}
                    border="1px solid"
                    borderColor="cream.400"
                    borderRadius="8px"
                  >
                    <StatLabel color="taupe.500">Total Candidates</StatLabel>
                    <StatNumber color="brand.500">
                      {candidates.length}
                    </StatNumber>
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
                                <Text fontWeight="700">
                                  {candidate.fullName}
                                </Text>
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
                                    <Text fontSize="12px" color="taupe.500">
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
                                <Text
                                  py={8}
                                  textAlign="center"
                                  color="taupe.500"
                                >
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
            {activeSection === "talent-search" && (
              <VStack align="stretch" spacing={5}>
                <Box>
                  <Heading size="md" color="brand.500">
                    Talent Search
                  </Heading>
                  <Text mt={2} fontSize="sm" color="taupe.600">
                    Search candidate profile information, extracted resume text,
                    or both. Resume search uses successfully parsed resumes
                    only.
                  </Text>
                </Box>

                <Box
                  bg="white"
                  border="1px solid"
                  borderColor="cream.400"
                  borderRadius="lg"
                  p={{ base: 4, md: 5 }}
                >
                  <VStack align="stretch" spacing={4}>
                    <FormControl>
                      <FormLabel fontSize="sm">Keywords</FormLabel>
                      <Input
                        value={talentSearch}
                        onChange={(e) => setTalentSearch(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            setTalentPage(0);
                            runTalentSearch(0);
                          }
                        }}
                        placeholder="Search skills, experience, education, profile or resume keywords"
                      />
                    </FormControl>

                    <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
                      <FormControl>
                        <FormLabel fontSize="sm">Search in</FormLabel>
                        <Select
                          value={talentSearchIn}
                          onChange={(e) => {
                            const searchIn = e.target.value;
                            setTalentSearchIn(searchIn);
                            setTalentPage(0);
                            runTalentSearch(0, { searchIn });
                          }}
                        >
                          <option value="PROFILE">Profile</option>
                          <option value="RESUME">Resume</option>
                          <option value="BOTH">Both</option>
                        </Select>
                      </FormControl>
                      <FormControl>
                        <FormLabel fontSize="sm">Location</FormLabel>
                        <Input
                          value={talentLocation}
                          onChange={(e) => setTalentLocation(e.target.value)}
                          placeholder="City or state"
                        />
                      </FormControl>
                      <FormControl>
                        <FormLabel fontSize="sm">Desired title</FormLabel>
                        <Input
                          value={talentDesiredTitle}
                          onChange={(e) =>
                            setTalentDesiredTitle(e.target.value)
                          }
                          placeholder="e.g. Java Developer"
                        />
                      </FormControl>
                      <FormControl>
                        <FormLabel fontSize="sm">
                          Maximum notice period (days)
                        </FormLabel>
                        <Input
                          type="number"
                          min="0"
                          value={talentNoticePeriodMax}
                          onChange={(e) =>
                            setTalentNoticePeriodMax(e.target.value)
                          }
                          placeholder="Any notice period"
                        />
                      </FormControl>
                      <FormControl>
                        <FormLabel fontSize="sm">Sort results by</FormLabel>
                        <Select
                          value={talentSort}
                          onChange={(e) => setTalentSort(e.target.value)}
                        >
                          <option value="RELEVANCE">Most relevant</option>
                          <option value="NEWEST">Newest profiles</option>
                          <option value="NOTICE_PERIOD">
                            Shortest notice period
                          </option>
                        </Select>
                      </FormControl>
                    </SimpleGrid>

                    <HStack justify="flex-end" spacing={3}>
                      <Button
                        variant="outlineGold"
                        onClick={clearTalentSearch}
                        isLoading={talentLoading}
                      >
                        Clear
                      </Button>
                      <Button
                        colorScheme="pink"
                        onClick={() => {
                          setTalentPage(0);
                          runTalentSearch(0);
                        }}
                        isLoading={talentLoading}
                      >
                        Search Candidates
                      </Button>
                    </HStack>
                  </VStack>
                </Box>

                {talentError && (
                  <Alert status="error" borderRadius="md">
                    <AlertIcon />
                    {talentError}
                  </Alert>
                )}

                <Box
                  bg="white"
                  border="1px solid"
                  borderColor="cream.400"
                  borderRadius="lg"
                  overflow="hidden"
                >
                  <Flex
                    p={4}
                    align={{ base: "stretch", md: "center" }}
                    justify="space-between"
                    direction={{ base: "column", md: "row" }}
                    gap={2}
                    borderBottom="1px solid"
                    borderColor="cream.300"
                  >
                    <Box>
                      <Heading size="sm" color="brand.500">
                        Search Results
                      </Heading>
                      <Text fontSize="xs" color="taupe.500" mt={1}>
                        {talentTotalElements} candidate(s) found
                      </Text>
                    </Box>
                    <Badge colorScheme="blue" alignSelf="flex-start">
                      All candidates ·{" "}
                      {talentSearchIn === "PROFILE"
                        ? "Profile search"
                        : talentSearchIn === "RESUME"
                          ? "Resume search"
                          : "Profile + resume search"}
                    </Badge>
                  </Flex>

                  {talentLoading ? (
                    <Flex justify="center" py={12}>
                      <Spinner size="lg" color="accent.500" />
                    </Flex>
                  ) : (
                    <Box overflowX="auto">
                      <Table size="sm">
                        <Thead bg="cream.100">
                          <Tr>
                            <Th>Candidate</Th>
                            <Th>Desired role</Th>
                            <Th>Location</Th>
                            <Th>Notice period</Th>
                            <Th>Visibility</Th>
                            <Th>Published</Th>
                            <Th textAlign="right">Action</Th>
                          </Tr>
                        </Thead>
                        <Tbody>
                          {talentRows.map((candidate) => (
                            <Tr key={candidate.candidateId}>
                              <Td>
                                <Text fontWeight="700">
                                  {candidate.fullName || "Candidate"}
                                </Text>
                                <Text fontSize="xs" color="taupe.500">
                                  {candidate.candidateCode || ""}
                                </Text>
                              </Td>
                              <Td>
                                {candidate.desiredTitle || "—"}
                                {candidate.functionalArea && (
                                  <Text fontSize="xs" color="taupe.500">
                                    {candidate.functionalArea}
                                  </Text>
                                )}
                                {candidate.matchReasons?.length > 0 && (
                                  <Box mt={2} maxW="320px">
                                    <Text
                                      fontSize="xs"
                                      fontWeight="semibold"
                                      color="taupe.600"
                                      mb={1}
                                    >
                                      Why this matched
                                    </Text>
                                    <VStack align="stretch" spacing={1}>
                                      {candidate.matchReasons
                                        .slice(0, 3)
                                        .map((reason, index) => (
                                          <HStack
                                            key={`${reason.category}-${reason.value}-${index}`}
                                            spacing={2}
                                            align={
                                              reason.category === "RESUME"
                                                ? "start"
                                                : "center"
                                            }
                                            minW={0}
                                          >
                                            <Badge
                                              colorScheme="purple"
                                              variant="subtle"
                                              flexShrink={0}
                                              textTransform="none"
                                            >
                                              {(reason.category || "Match")
                                                .replaceAll("_", " ")
                                                .toLowerCase()
                                                .replace(/\b\w/g, (letter) =>
                                                  letter.toUpperCase(),
                                                )}
                                            </Badge>
                                            <Text
                                              fontSize="xs"
                                              color="taupe.600"
                                              noOfLines={
                                                reason.category === "RESUME"
                                                  ? 2
                                                  : 1
                                              }
                                              minW={0}
                                              whiteSpace={
                                                reason.category === "RESUME"
                                                  ? "normal"
                                                  : "nowrap"
                                              }
                                              lineHeight={
                                                reason.category === "RESUME"
                                                  ? "short"
                                                  : "normal"
                                              }
                                              title={reason.value}
                                            >
                                              {highlightMatchedTerms(
                                                reason.value,
                                                reason.matchedTerms,
                                              )}
                                            </Text>
                                          </HStack>
                                        ))}
                                      {candidate.matchReasons.length > 3 && (
                                        <Text fontSize="xs" color="taupe.500">
                                          +{candidate.matchReasons.length - 3}{" "}
                                          more matches
                                        </Text>
                                      )}
                                    </VStack>
                                  </Box>
                                )}
                              </Td>
                              <Td>
                                {[candidate.city, candidate.stateCountry]
                                  .filter(Boolean)
                                  .join(", ") || "—"}
                              </Td>
                              <Td>{candidate.noticePeriod || "—"}</Td>
                              <Td>
                                <Badge
                                  colorScheme={
                                    candidate.visibilityMode === "OPEN"
                                      ? "green"
                                      : "purple"
                                  }
                                >
                                  {candidate.visibilityMode || "—"}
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
                                <Button
                                  size="xs"
                                  variant="outlineGold"
                                  onClick={() =>
                                    openCandidateProfile(candidate)
                                  }
                                >
                                  View Profile
                                </Button>
                              </Td>
                            </Tr>
                          ))}
                          {talentRows.length === 0 && (
                            <Tr>
                              <Td colSpan={7}>
                                <Text
                                  py={8}
                                  textAlign="center"
                                  color="taupe.500"
                                >
                                  {talentTotalElements === 0
                                    ? "No matching candidates. Try changing your search criteria."
                                    : "No results on this page."}
                                </Text>
                              </Td>
                            </Tr>
                          )}
                        </Tbody>
                      </Table>
                    </Box>
                  )}

                  <Flex
                    p={4}
                    justify="space-between"
                    align={{ base: "stretch", md: "center" }}
                    direction={{ base: "column", md: "row" }}
                    gap={3}
                    borderTop="1px solid"
                    borderColor="cream.300"
                  >
                    <Text fontSize="xs" color="taupe.500">
                      Page {talentTotalPages ? talentPage + 1 : 0} of{" "}
                      {talentTotalPages} · 25 results per page
                    </Text>
                    <HStack spacing={2}>
                      <Button
                        size="sm"
                        variant="outlineGold"
                        isDisabled={talentPage <= 0 || talentLoading}
                        onClick={() => runTalentSearch(talentPage - 1)}
                      >
                        Previous
                      </Button>
                      <Button
                        size="sm"
                        variant="outlineGold"
                        isDisabled={
                          talentTotalPages === 0 ||
                          talentPage + 1 >= talentTotalPages ||
                          talentLoading
                        }
                        onClick={() => runTalentSearch(talentPage + 1)}
                      >
                        Next
                      </Button>
                    </HStack>
                  </Flex>
                </Box>
              </VStack>
            )}

            {activeSection === "verifications" && (
              <VStack align="stretch" spacing={5}>
                <Box>
                  <Heading size="md" color="brand.500">
                    Pending Verifications
                  </Heading>
                  <Text mt={2} fontSize="sm" color="taupe.600">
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
                      <Thead bg="cream.100">
                        <Tr>
                          <Th>Candidate</Th>
                          <Th>Email</Th>
                          <Th>Employment Situation</Th>
                          <Th>Submitted</Th>
                          <Th>Documents</Th>
                          <Th textAlign="right">Action</Th>
                        </Tr>
                      </Thead>
                      <Tbody>
                        {pendingVerifications.map((item) => (
                          <Tr key={item.candidateId}>
                            <Td>
                              <Text fontWeight="700">
                                {item.fullName || "—"}
                              </Text>
                              <Text fontSize="xs" color="taupe.500">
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
                              <Text py={8} textAlign="center" color="taupe.500">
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

            {activeSection === "employer-verification" && (
              <VStack align="stretch" spacing={5}>
                <Box>
                  <Flex
                    justify="space-between"
                    align={{ base: "stretch", md: "center" }}
                    direction={{ base: "column", md: "row" }}
                    gap={3}
                  >
                    <Box>
                      <Heading size="md" color="brand.500">
                        Employer Verification
                      </Heading>
                      <Text mt={2} fontSize="sm" color="taupe.600">
                        Review pending employer engagements. Each engagement is
                        reviewed separately.
                      </Text>
                    </Box>
                    <Button
                      size="sm"
                      variant="outlineGold"
                      onClick={() => loadEmployerVerificationView()}
                      isLoading={employerVerificationLoading}
                    >
                      Refresh view
                    </Button>
                  </Flex>
                </Box>

                {employerVerificationError && (
                  <Alert status="error" borderRadius="md">
                    <AlertIcon />
                    {employerVerificationError}
                  </Alert>
                )}
                {employerVerificationNotice && (
                  <Alert status="success" borderRadius="md">
                    <AlertIcon />
                    {employerVerificationNotice}
                  </Alert>
                )}

                <ButtonGroup spacing={3} flexWrap="wrap">
                  <Button
                    onClick={() => changeEmployerVerificationView("PENDING")}
                    colorScheme="orange"
                    variant={
                      employerVerificationView === "PENDING"
                        ? "solid"
                        : "outline"
                    }
                  >
                    Pending ({employerVerificationCount})
                  </Button>
                  <Button
                    onClick={() => changeEmployerVerificationView("ACTIVE")}
                    colorScheme="green"
                    variant={
                      employerVerificationView === "ACTIVE"
                        ? "solid"
                        : "outline"
                    }
                  >
                    Active ({employerActiveCount})
                  </Button>
                  <Button
                    onClick={() => changeEmployerVerificationView("SUSPENDED")}
                    colorScheme="red"
                    variant={
                      employerVerificationView === "SUSPENDED"
                        ? "solid"
                        : "outline"
                    }
                  >
                    Suspended ({employerSuspendedCount})
                  </Button>
                </ButtonGroup>

                <SimpleGrid columns={{ base: 1, md: 3 }} spacing={4}>
                  <Stat
                    bg="white"
                    p={5}
                    border="1px solid"
                    borderColor="cream.400"
                    borderRadius="lg"
                  >
                    <StatLabel color="taupe.500">
                      {employerVerificationView === "PENDING"
                        ? "Pending verification"
                        : employerVerificationView === "ACTIVE"
                          ? "Active engagements"
                          : "Suspended engagements"}
                    </StatLabel>
                    <StatNumber
                      color={
                        employerVerificationView === "PENDING"
                          ? "orange.600"
                          : employerVerificationView === "ACTIVE"
                            ? "green.600"
                            : "red.600"
                      }
                    >
                      {employerVerificationLoading
                        ? "—"
                        : employerVerificationView === "PENDING"
                          ? employerVerificationCount
                          : employerVerificationView === "ACTIVE"
                            ? employerActiveCount
                            : employerSuspendedCount}
                    </StatNumber>
                  </Stat>
                </SimpleGrid>

                <Box
                  bg="white"
                  border="1px solid"
                  borderColor="cream.400"
                  borderRadius="lg"
                  overflow="hidden"
                >
                  <Flex
                    p={5}
                    justify="space-between"
                    align={{ base: "stretch", md: "center" }}
                    direction={{ base: "column", md: "row" }}
                    gap={3}
                  >
                    <Box>
                      <Heading size="sm" color="brand.500">
                        {employerVerificationView === "PENDING"
                          ? "Pending engagements"
                          : employerVerificationView === "ACTIVE"
                            ? "Active engagements"
                            : "Suspended engagements"}
                      </Heading>
                      <Text fontSize="xs" color="taupe.500" mt={1}>
                        {employerVerificationView === "PENDING"
                          ? "Oldest dated requests appear first. Historical records without a submission timestamp are marked unavailable."
                          : "Engagements are ordered by their original submission date. Historical records without a timestamp are marked unavailable."}
                      </Text>
                    </Box>
                    <Input
                      value={employerVerificationSearch}
                      onChange={(e) =>
                        setEmployerVerificationSearch(e.target.value)
                      }
                      placeholder="Company or contact"
                      maxW={{ base: "100%", md: "280px" }}
                    />
                  </Flex>

                  <Box overflowX="auto">
                    <Table size="sm">
                      <Thead bg="cream.100">
                        <Tr>
                          <Th>Company</Th>
                          <Th>Primary contact</Th>
                          <Th>Engagement</Th>
                          <Th>Submitted</Th>
                          <Th>Waiting</Th>
                          <Th>Status</Th>
                          <Th textAlign="right">Action</Th>
                        </Tr>
                      </Thead>
                      <Tbody>
                        {employerVerificationLoading ? (
                          <Tr>
                            <Td colSpan={7}>
                              <Flex justify="center" py={8}>
                                <Spinner size="lg" color="accent.500" />
                              </Flex>
                            </Td>
                          </Tr>
                        ) : (
                          filteredEmployerVerificationRows.map((row) => (
                            <Tr key={row.engagementId}>
                              <Td>
                                <Text fontWeight="700">
                                  {row.companyName || "—"}
                                </Text>
                              </Td>
                              <Td>
                                <Text fontWeight="600">
                                  {row.primaryContactName || "—"}
                                </Text>
                                <Text fontSize="xs" color="taupe.500">
                                  {row.primaryContactEmail || "—"}
                                </Text>
                                {row.primaryContactPhone && (
                                  <Text fontSize="xs" color="taupe.500">
                                    {row.primaryContactPhone}
                                  </Text>
                                )}
                              </Td>
                              <Td>{formatLabel(row.engagementType || "—")}</Td>
                              <Td>
                                {row.submittedAt
                                  ? new Date(row.submittedAt).toLocaleString()
                                  : "Date unavailable"}
                              </Td>
                              <Td>
                                {row.daysWaiting === null ||
                                row.daysWaiting === undefined ? (
                                  <Text fontSize="xs" color="taupe.500">
                                    Unavailable
                                  </Text>
                                ) : (
                                  <Badge
                                    colorScheme={
                                      row.daysWaiting >= 3 ? "orange" : "gray"
                                    }
                                  >
                                    {row.daysWaiting} day(s)
                                  </Badge>
                                )}
                              </Td>
                              <Td>
                                <Badge
                                  colorScheme={
                                    row.engagementStatus === "ACTIVE"
                                      ? "green"
                                      : row.engagementStatus === "SUSPENDED"
                                        ? "red"
                                        : "orange"
                                  }
                                >
                                  {formatLabel(
                                    row.engagementStatus ||
                                      "PENDING_VERIFICATION",
                                  )}
                                </Badge>
                              </Td>
                              <Td textAlign="right">
                                <Button
                                  size="xs"
                                  variant="outlineGold"
                                  onClick={() => openEmployerVerification(row)}
                                >
                                  {employerVerificationView === "PENDING"
                                    ? "Review"
                                    : "View"}
                                </Button>
                              </Td>
                            </Tr>
                          ))
                        )}
                        {!employerVerificationLoading &&
                          filteredEmployerVerificationRows.length === 0 && (
                            <Tr>
                              <Td colSpan={7}>
                                <Text
                                  py={8}
                                  textAlign="center"
                                  color="taupe.500"
                                >
                                  {employerVerificationSearch.trim()
                                    ? `No ${employerVerificationView.toLowerCase()} engagements match your search.`
                                    : `No ${employerVerificationView.toLowerCase()} employer engagements.`}
                                </Text>
                              </Td>
                            </Tr>
                          )}
                      </Tbody>
                    </Table>
                  </Box>

                  <Flex
                    p={4}
                    borderTop="1px solid"
                    borderColor="cream.300"
                    justify="space-between"
                    align="center"
                  >
                    <Text fontSize="xs" color="taupe.500">
                      {filteredEmployerVerificationRows.length}{" "}
                      {employerVerificationView.toLowerCase()}
                      engagement(s) shown
                    </Text>
                    <Button
                      size="sm"
                      variant="outlineGold"
                      onClick={() => setEmployerVerificationSearch("")}
                    >
                      Clear search
                    </Button>
                  </Flex>
                </Box>
              </VStack>
            )}
          </Box>
        </Flex>
      </Container>

      {/* Employer verification details are loaded on demand for the selected engagement. */}
      <Modal
        isOpen={Boolean(selectedEmployerVerification)}
        onClose={closeEmployerVerification}
        size="2xl"
        scrollBehavior="inside"
      >
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>
            Employer Engagement Review
            {selectedEmployerVerification
              ? ` — ${selectedEmployerVerification.companyName || "Employer"}`
              : ""}
          </ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            {employerVerificationDetailsLoading ? (
              <Flex justify="center" align="center" py={12}>
                <Spinner size="lg" color="accent.500" />
                <Text ml={3} color="taupe.600">
                  Loading engagement details…
                </Text>
              </Flex>
            ) : employerVerificationDetailsError ? (
              <Alert status="error" borderRadius="md">
                <AlertIcon />
                {employerVerificationDetailsError}
              </Alert>
            ) : employerVerificationDetails ? (
              <VStack align="stretch" spacing={5}>
                <Box>
                  <Heading size="sm" color="brand.500" mb={3}>
                    Company and primary contact
                  </Heading>
                  <Grid
                    templateColumns={{ base: "1fr", md: "1fr 1fr" }}
                    gap={4}
                  >
                    {[
                      ["Company name", employerVerificationDetails.companyName],
                      [
                        "Industry",
                        formatLabel(
                          employerVerificationDetails.industry || "—",
                        ),
                      ],
                      [
                        "Company size",
                        formatLabel(
                          employerVerificationDetails.companySize || "—",
                        ),
                      ],
                      ["Website", employerVerificationDetails.website],
                      [
                        "Primary contact",
                        employerVerificationDetails.primaryContactName,
                      ],
                      [
                        "Contact email",
                        employerVerificationDetails.primaryContactEmail,
                      ],
                      [
                        "Contact phone",
                        employerVerificationDetails.primaryContactPhone,
                      ],
                      ["Company ID", employerVerificationDetails.companyId],
                    ].map(([label, value]) => (
                      <GridItem key={label}>
                        <Text fontSize="xs" color="taupe.500" fontWeight="700">
                          {label}
                        </Text>
                        <Text fontSize="sm" mt={1} wordBreak="break-word">
                          {value || "—"}
                        </Text>
                      </GridItem>
                    ))}
                  </Grid>
                </Box>

                <Divider borderColor="cream.400" />

                <Box>
                  <Heading size="sm" color="brand.500" mb={3}>
                    Engagement information
                  </Heading>
                  <Grid
                    templateColumns={{ base: "1fr", md: "1fr 1fr" }}
                    gap={4}
                  >
                    {[
                      [
                        "Engagement ID",
                        employerVerificationDetails.engagementId,
                      ],
                      [
                        "Engagement type",
                        formatLabel(
                          employerVerificationDetails.engagementType || "—",
                        ),
                      ],
                      [
                        "Status",
                        formatLabel(
                          employerVerificationDetails.engagementStatus || "—",
                        ),
                      ],
                      [
                        "Submitted",
                        employerVerificationDetails.submittedAt
                          ? new Date(
                              employerVerificationDetails.submittedAt,
                            ).toLocaleString()
                          : "Date unavailable",
                      ],
                      [
                        "Fee-tier agreement accepted",
                        employerVerificationDetails.feeTierAgreementAccepted,
                      ],
                      [
                        "Agreement accepted at",
                        employerVerificationDetails.feeTierAgreementAcceptedAt
                          ? new Date(
                              employerVerificationDetails.feeTierAgreementAcceptedAt,
                            ).toLocaleString()
                          : "—",
                      ],
                      [
                        "First placement used",
                        employerVerificationDetails.firstPlacementUsed,
                      ],
                    ].map(([label, value]) => (
                      <GridItem key={label}>
                        <Text fontSize="xs" color="taupe.500" fontWeight="700">
                          {label}
                        </Text>
                        <Text fontSize="sm" mt={1} wordBreak="break-word">
                          {typeof value === "boolean"
                            ? value
                              ? "Yes"
                              : "No"
                            : value || "—"}
                        </Text>
                      </GridItem>
                    ))}
                  </Grid>
                  <Text fontSize="xs" color="taupe.500" mt={3} fontWeight="700">
                    Engagement context
                  </Text>
                  <Text fontSize="sm" mt={1} whiteSpace="pre-wrap">
                    {employerVerificationDetails.context ||
                      "No context provided."}
                  </Text>
                </Box>

                {employerVerificationDetails.engagementStatus ===
                  "PENDING_VERIFICATION" && (
                  <>
                    <Divider borderColor="cream.400" />
                    <Box>
                      <Heading size="sm" color="brand.500" mb={3}>
                        Approval decision
                      </Heading>
                      <VStack align="stretch" spacing={3}>
                        <FormControl>
                          <FormLabel fontSize="sm">
                            Internal note (optional)
                          </FormLabel>
                          <Textarea
                            value={employerApprovalNote}
                            onChange={(e) =>
                              setEmployerApprovalNote(e.target.value)
                            }
                            maxLength={2000}
                            rows={3}
                            placeholder="Add an internal verification note for the admin record."
                          />
                          <Text fontSize="xs" color="taupe.500" mt={1}>
                            Maximum 2,000 characters.
                          </Text>
                        </FormControl>
                        {employerVerificationDetails.engagementType ===
                          "HIRING_TALENT_SEARCH" && (
                          <FormControl>
                            <FormLabel fontSize="sm">
                              Hiring free-trial end date (optional)
                            </FormLabel>
                            <Input
                              type="date"
                              value={employerTrialEndDate}
                              onChange={(e) =>
                                setEmployerTrialEndDate(e.target.value)
                              }
                            />
                            <Text fontSize="xs" color="taupe.500" mt={1}>
                              Defaults to three months from today. Change it if
                              a different trial end date was agreed.
                            </Text>
                          </FormControl>
                        )}
                      </VStack>
                    </Box>
                  </>
                )}

                {employerVerificationDetails.engagementStatus === "ACTIVE" && (
                  <>
                    <Divider borderColor="cream.400" />
                    <Box>
                      <Heading size="sm" color="red.600" mb={3}>
                        Suspend engagement
                      </Heading>
                      <FormControl isRequired>
                        <FormLabel fontSize="sm">Suspension reason</FormLabel>
                        <Textarea
                          value={employerSuspensionReason}
                          onChange={(e) =>
                            setEmployerSuspensionReason(e.target.value)
                          }
                          maxLength={1000}
                          rows={3}
                          placeholder="Explain why this engagement should be suspended."
                        />
                        <Text fontSize="xs" color="taupe.500" mt={1}>
                          Required. Maximum 1,000 characters.
                        </Text>
                      </FormControl>
                    </Box>
                  </>
                )}

                {employerVerificationActionError && (
                  <Alert status="error" borderRadius="md">
                    <AlertIcon />
                    {employerVerificationActionError}
                  </Alert>
                )}
              </VStack>
            ) : (
              <Text color="taupe.600">
                No engagement details are available.
              </Text>
            )}
          </ModalBody>
          <ModalFooter gap={3}>
            <Button
              variant="outlineGold"
              onClick={closeEmployerVerification}
              isDisabled={employerVerificationActionLoading}
            >
              Close
            </Button>
            {employerVerificationDetails?.engagementStatus ===
              "PENDING_VERIFICATION" && (
              <Button
                colorScheme="green"
                onClick={handleApproveEmployerEngagement}
                isLoading={employerVerificationActionLoading}
                isDisabled={
                  employerVerificationDetailsLoading ||
                  Boolean(employerVerificationDetailsError)
                }
              >
                Approve engagement
              </Button>
            )}
            {employerVerificationDetails?.engagementStatus === "ACTIVE" && (
              <Button
                colorScheme="red"
                onClick={handleSuspendEmployerEngagement}
                isLoading={employerVerificationActionLoading}
                isDisabled={
                  employerVerificationDetailsLoading ||
                  Boolean(employerVerificationDetailsError) ||
                  !employerSuspensionReason.trim()
                }
              >
                Suspend engagement
              </Button>
            )}
            {employerVerificationDetails?.engagementStatus === "SUSPENDED" && (
              <Button
                colorScheme="green"
                onClick={handleReinstateEmployerEngagement}
                isLoading={employerVerificationActionLoading}
                isDisabled={
                  employerVerificationDetailsLoading ||
                  Boolean(employerVerificationDetailsError)
                }
              >
                Reinstate engagement
              </Button>
            )}
          </ModalFooter>
        </ModalContent>
      </Modal>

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
                  <Text fontSize="sm" color="taupe.600">
                    {selectedVerification.detail.email}
                  </Text>
                  <Text fontSize="sm" color="taupe.600">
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
                      <Text fontSize="xs" color="taupe.500">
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
                <Text fontSize="xs" color="taupe.500">
                  Disclosure acknowledged:{" "}
                  {selectedVerification.detail.hrContactBdDisclosureAcknowledged
                    ? "Yes"
                    : "No"}
                </Text>
              </VStack>
            ) : (
              <Text color="taupe.500">
                Verification details are unavailable.
              </Text>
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
                              color="taupe.500"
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
                              color="taupe.500"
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
                            <Text fontSize="sm" color="taupe.600" mt={1}>
                              {profile.resume?.originalFileName ||
                                "No resume uploaded"}
                            </Text>
                            {profile.resume?.uploadedAt && (
                              <Text fontSize="xs" color="taupe.500">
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
                <Text color="taupe.500">Candidate profile is unavailable.</Text>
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
