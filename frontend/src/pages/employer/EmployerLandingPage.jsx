import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  AlertIcon,
  Box,
  Button,
  Badge,
  Divider,
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerOverlay,
  FormControl,
  FormLabel,
  Input,
  Select,
  SimpleGrid,
  Textarea,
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
  LayoutDashboard,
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
import { employerJobApi } from "../../api/employerJobApi";
import { employerCandidatePoolApi } from "../../api/employerCandidatePoolApi";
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
  const [activeSection, setActiveSection] = useState("overview");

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
        position="sticky"
        top="0"
        zIndex="100"
        borderBottom="1px solid"
        borderColor="cream.300"
        bg="rgba(254,253,252,0.96)"
        backdropFilter="blur(12px)"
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

      {/* Workspace layout */}
      <Box
        maxW="1440px"
        mx="auto"
        display={{ base: "block", md: "flex" }}
        minH="calc(100vh - 76px)"
      >
        {/* Left navigation */}
        <Box
          as="aside"
          w={{ base: "100%", md: "248px" }}
          flexShrink={0}
          bg="rgba(254,253,252,0.72)"
          borderRight={{ base: "none", md: "1px solid" }}
          borderBottom={{ base: "1px solid", md: "none" }}
          borderColor="cream.300"
          px={{ base: 4, md: 5 }}
          py={6}
          position={{ md: "sticky" }}
          top={{ md: "76px" }}
          alignSelf={{ md: "flex-start" }}
          h={{ md: "calc(100vh - 76px)" }}
          minH={{ md: "calc(100vh - 76px)" }}
        >
          <Text
            fontSize="xs"
            fontWeight="700"
            letterSpacing="0.12em"
            color="taupe.500"
            mb={4}
            px={3}
          >
            WORKSPACE MENU
          </Text>
          <Stack
            direction={{ base: "row", md: "column" }}
            spacing={2}
            overflowX={{ base: "auto", md: "visible" }}
          >
            <Button
              justifyContent="flex-start"
              textAlign="left"
              whiteSpace="normal"
              minH="44px"
              h="auto"
              py={3}
              variant="ghost"
              color={activeSection === "overview" ? "brand.500" : "taupe.600"}
              bg={activeSection === "overview" ? "white" : "transparent"}
              border="1px solid"
              borderColor={
                activeSection === "overview" ? "accent.200" : "transparent"
              }
              fontWeight={activeSection === "overview" ? "700" : "600"}
              leftIcon={<LayoutDashboard size={17} />}
              onClick={() => setActiveSection("overview")}
            >
              Overview
            </Button>
            <Box>
              <HStack px={3} py={2} color="taupe.500">
                <BriefcaseBusiness size={16} />
                <Text fontSize="sm" fontWeight="700">
                  Hiring &amp; Talent Search
                </Text>
              </HStack>
              <Stack
                pl={{ base: 0, md: 4 }}
                spacing={1}
                direction={{ base: "row", md: "column" }}
              >
                {[
                  { id: "job-postings", label: "Job Postings" },
                  { id: "candidate-pool", label: "Candidate Pool" },
                ].map((item) => (
                  <Button
                    key={item.id}
                    size="sm"
                    justifyContent="flex-start"
                    textAlign="left"
                    whiteSpace="normal"
                    minH="38px"
                    h="auto"
                    py={2}
                    px={3}
                    variant="ghost"
                    color={
                      activeSection === item.id ? "brand.500" : "taupe.600"
                    }
                    bg={activeSection === item.id ? "white" : "transparent"}
                    border="1px solid"
                    borderColor={
                      activeSection === item.id ? "accent.200" : "transparent"
                    }
                    fontWeight={activeSection === item.id ? "700" : "500"}
                    onClick={() => setActiveSection(item.id)}
                  >
                    {item.label}
                  </Button>
                ))}
              </Stack>
            </Box>
            <Button
              justifyContent="flex-start"
              textAlign="left"
              whiteSpace="normal"
              minH="44px"
              h="auto"
              py={3}
              variant="ghost"
              color={
                activeSection === "outplacement" ? "brand.500" : "taupe.600"
              }
              bg={activeSection === "outplacement" ? "white" : "transparent"}
              border="1px solid"
              borderColor={
                activeSection === "outplacement" ? "accent.200" : "transparent"
              }
              fontWeight={activeSection === "outplacement" ? "700" : "600"}
              leftIcon={<UsersRound size={17} />}
              onClick={() => setActiveSection("outplacement")}
            >
              Outplacement Support
            </Button>
          </Stack>
          <Box
            display={{ base: "none", md: "block" }}
            mt={8}
            pt={6}
            borderTop="1px solid"
            borderColor="cream.300"
          >
            <Text fontSize="xs" color="taupe.500" lineHeight="1.8">
              Each engagement has a separate workspace and its own tools.
            </Text>
          </Box>
        </Box>

        {/* Main workspace content */}
        <Box
          flex="1"
          minW="0"
          px={{ base: 5, md: 8, xl: 10 }}
          py={{ base: 8, md: 12 }}
        >
          <Stack spacing={8}>
            {activeSection === "overview" && (
              <>
                <Box id="workspace-overview">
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
                  <Text
                    mt={4}
                    color="taupe.600"
                    fontSize={{ base: "md", md: "lg" }}
                  >
                    {companyName} — your company engagements, each with its own
                    workspace.
                  </Text>
                  <Box mt={6} w="58px" h="3px" bg="accent.500" />
                </Box>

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
                        Select an engagement from the sidebar to open its
                        dedicated workspace.
                      </Text>
                    </Box>
                    <Building2
                      size={22}
                      color="var(--chakra-colors-accent-600)"
                    />
                  </HStack>
                  {loading ? (
                    <VStack py={10}>
                      <Spinner size="lg" color="brand.500" />
                      <Text color="taupe.600" fontSize="sm">
                        Loading your engagements…
                      </Text>
                    </VStack>
                  ) : engagements.length === 0 ? (
                    <VStack align="start" spacing={4} py={5}>
                      <Text color="taupe.600">
                        You haven't added an engagement yet. Choose the service
                        that best fits your company's needs.
                      </Text>
                      <Button
                        rightIcon={<ArrowRight size={16} />}
                        onClick={() => navigate("/employer/setup/engagement")}
                      >
                        Choose an engagement
                      </Button>
                    </VStack>
                  ) : (
                    <Stack spacing={3}>
                      {engagements.map((engagement, index) => {
                        const type = engagement.engagementType;
                        const details = ENGAGEMENT_DETAILS[type];
                        const Icon = details?.Icon || Building2;
                        const target =
                          type === "HIRING_TALENT_SEARCH"
                            ? "job-postings"
                            : "outplacement";
                        return (
                          <Box
                            key={engagement.engagementId || `${type}-${index}`}
                            border="1px solid"
                            borderColor="cream.300"
                            borderRadius="5px"
                            p={5}
                          >
                            <HStack
                              justify="space-between"
                              align="center"
                              spacing={4}
                            >
                              <HStack spacing={3}>
                                <Box
                                  p={3}
                                  border="1px solid"
                                  borderColor="cream.300"
                                  borderRadius="4px"
                                  color="accent.600"
                                >
                                  <Icon size={21} />
                                </Box>
                                <Box>
                                  <Heading size="sm" color="brand.500">
                                    {details?.title || type}
                                  </Heading>
                                  <Text mt={1} fontSize="sm" color="taupe.600">
                                    {details?.description}
                                  </Text>
                                </Box>
                              </HStack>
                              <StatusIndicator status={getStatus(engagement)} />
                            </HStack>
                            <HStack justify="flex-end" mt={4}>
                              <Button
                                size="sm"
                                variant="outline"
                                rightIcon={<ArrowRight size={14} />}
                                onClick={() => setActiveSection(target)}
                              >
                                Open workspace
                              </Button>
                            </HStack>
                          </Box>
                        );
                      })}
                    </Stack>
                  )}
                </Box>
              </>
            )}

            {(activeSection === "job-postings" ||
              activeSection === "candidate-pool") && (
              <>
                <Box>
                  <Text textStyle="overline" color="accent.600" mb={3}>
                    ENGAGEMENT WORKSPACE
                  </Text>
                  <Heading
                    fontSize={{ base: "2xl", md: "4xl" }}
                    fontWeight="500"
                    color="brand.500"
                  >
                    {activeSection === "job-postings"
                      ? "Job Postings"
                      : "Candidate Pool"}
                  </Heading>
                  <Text mt={3} color="taupe.600">
                    {activeSection === "job-postings"
                      ? "Create and manage job postings for your recruitment pipeline."
                      : "Search published candidate profiles available to your company."}
                  </Text>
                  <Box mt={5} w="58px" h="3px" bg="accent.500" />
                </Box>
                {error && (
                  <Alert status="error" borderRadius="5px">
                    <AlertIcon />
                    {error}
                    <Button ml="auto" size="sm" onClick={loadEngagements}>
                      Retry
                    </Button>
                  </Alert>
                )}
                {loading ? (
                  <HStack py={8}>
                    <Spinner />
                    <Text color="taupe.600">Loading engagement…</Text>
                  </HStack>
                ) : (
                  (() => {
                    const engagement = engagements.find(
                      (item) => item.engagementType === "HIRING_TALENT_SEARCH",
                    );
                    if (!engagement)
                      return (
                        <Box
                          bg="white"
                          p={6}
                          border="1px solid"
                          borderColor="cream.300"
                          borderRadius="6px"
                        >
                          <Text color="taupe.600">
                            Your company does not have a Hiring &amp; Talent
                            Search engagement yet.
                          </Text>
                          <Button
                            mt={4}
                            onClick={() =>
                              navigate("/employer/setup/engagement")
                            }
                          >
                            Add engagement
                          </Button>
                        </Box>
                      );
                    const status = getStatus(engagement);
                    return (
                      <Box
                        bg="white"
                        border="1px solid"
                        borderColor="cream.300"
                        borderRadius="6px"
                        p={{ base: 5, md: 7 }}
                      >
                        <HStack justify="space-between" mb={5}>
                          <Heading size="md" color="brand.500">
                            Hiring &amp; Talent Search
                          </Heading>
                          <StatusIndicator status={status} />
                        </HStack>
                        {status === "ACTIVE" ? (
                          activeSection === "job-postings" ? (
                            <EmployerJobsPanel
                              engagementId={engagement.engagementId}
                            />
                          ) : (
                            <EmployerCandidatePoolPanel
                              engagementId={engagement.engagementId}
                            />
                          )
                        ) : (
                          <Text color="taupe.600" fontSize="sm">
                            {status === "SUSPENDED"
                              ? "This engagement is suspended. Contact Springboard for assistance."
                              : "Springboard is reviewing this engagement. Candidate search and job posting features will be available after approval."}
                          </Text>
                        )}
                      </Box>
                    );
                  })()
                )}
              </>
            )}

            {activeSection === "outplacement" && (
              <>
                <Box>
                  <Text textStyle="overline" color="accent.600" mb={3}>
                    ENGAGEMENT WORKSPACE
                  </Text>
                  <Heading
                    fontSize={{ base: "2xl", md: "4xl" }}
                    fontWeight="500"
                    color="brand.500"
                  >
                    Outplacement Support
                  </Heading>
                  <Text mt={3} color="taupe.600">
                    Manage employee career transition and outplacement support.
                  </Text>
                  <Box mt={5} w="58px" h="3px" bg="accent.500" />
                </Box>
                {loading ? (
                  <HStack py={8}>
                    <Spinner />
                    <Text color="taupe.600">Loading engagement…</Text>
                  </HStack>
                ) : (
                  (() => {
                    const engagement = engagements.find(
                      (item) => item.engagementType === "OUTPLACEMENT_SUPPORT",
                    );
                    if (!engagement)
                      return (
                        <Box
                          bg="white"
                          p={6}
                          border="1px solid"
                          borderColor="cream.300"
                          borderRadius="6px"
                        >
                          <Text color="taupe.600">
                            Your company does not have an Outplacement Support
                            engagement yet.
                          </Text>
                          <Button
                            mt={4}
                            onClick={() =>
                              navigate("/employer/setup/engagement")
                            }
                          >
                            Add engagement
                          </Button>
                        </Box>
                      );
                    const status = getStatus(engagement);
                    return (
                      <Box
                        bg="white"
                        border="1px solid"
                        borderColor="cream.300"
                        borderRadius="6px"
                        p={{ base: 5, md: 7 }}
                      >
                        <HStack justify="space-between" mb={4}>
                          <Heading size="md" color="brand.500">
                            Outplacement Support
                          </Heading>
                          <StatusIndicator status={status} />
                        </HStack>
                        {status === "ACTIVE" ? (
                          <Text color="taupe.600" fontSize="sm">
                            This engagement is active. Outplacement services and
                            employee transition workflows will appear here as
                            they are implemented.
                          </Text>
                        ) : (
                          <Text color="taupe.600" fontSize="sm">
                            {status === "SUSPENDED"
                              ? "This engagement is suspended. Contact Springboard for assistance."
                              : "Springboard is reviewing this engagement. Its features will be available after approval."}
                          </Text>
                        )}
                      </Box>
                    );
                  })()
                )}
              </>
            )}
          </Stack>
        </Box>
      </Box>
    </Box>
  );
}

const EMPTY_JOB_FORM = {
  jobTitle: "",
  roleDescription: "",
  qualificationsNeeded: "",
  compensationMin: "",
  compensationMax: "",
  benefitsOffered: "",
  jobLocation: "",
  workMode: "",
  minimumYearsExperience: "",
  requiredBehaviors: "",
  requiredCareerStage: "",
  requiredWorkAuthorization: "",
};

function splitLines(value) {
  return value
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function EmployerJobsPanel({ engagementId }) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingJobId, setEditingJobId] = useState(null);
  const [form, setForm] = useState(EMPTY_JOB_FORM);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await employerJobApi.getByEngagement(engagementId);
      setJobs(Array.isArray(result) ? result : []);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          "Unable to load job postings.",
      );
    } finally {
      setLoading(false);
    }
  }, [engagementId]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const openCreate = () => {
    setEditingJobId(null);
    setForm(EMPTY_JOB_FORM);
    setError("");
    setFormError("");
    setFormOpen(true);
  };

  const openEdit = (job) => {
    setEditingJobId(job.jobId);
    setForm({
      jobTitle: job.jobTitle || "",
      roleDescription: job.roleDescription || "",
      qualificationsNeeded: job.qualificationsNeeded || "",
      compensationMin: job.compensationMin ?? "",
      compensationMax: job.compensationMax ?? "",
      benefitsOffered: (job.benefitsOffered || []).join("\n"),
      jobLocation: job.jobLocation || "",
      workMode: job.workMode || "",
      minimumYearsExperience: job.minimumYearsExperience ?? "",
      requiredBehaviors: (job.requiredBehaviors || []).join("\n"),
      requiredCareerStage: job.requiredCareerStage || "",
      requiredWorkAuthorization: job.requiredWorkAuthorization || "",
    });
    setError("");
    setFormError("");
    setFormOpen(true);
  };

  const updateField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const submitJob = async (event) => {
    event.preventDefault();
    setFormError("");

    if (
      !form.jobTitle.trim() ||
      !form.roleDescription.trim() ||
      !form.qualificationsNeeded.trim() ||
      form.compensationMin === "" ||
      form.compensationMax === ""
    ) {
      setFormError(
        "Complete all required fields, including both ends of the compensation range.",
      );
      return;
    }

    const min = Number(form.compensationMin);
    const max = Number(form.compensationMax);
    if (
      !Number.isFinite(min) ||
      !Number.isFinite(max) ||
      min < 0 ||
      max < min
    ) {
      setFormError(
        "Enter a valid compensation range. Minimum must not exceed maximum.",
      );
      return;
    }

    const payload = {
      jobTitle: form.jobTitle.trim(),
      roleDescription: form.roleDescription.trim(),
      qualificationsNeeded: form.qualificationsNeeded.trim(),
      compensationMin: min,
      compensationMax: max,
      benefitsOffered: splitLines(form.benefitsOffered),
      jobLocation: form.jobLocation.trim() || null,
      workMode: form.workMode || null,
      minimumYearsExperience:
        form.minimumYearsExperience === ""
          ? null
          : Number(form.minimumYearsExperience),
      requiredFunctionId: null,
      mustHaveSkillIds: [],
      requiredBehaviors: splitLines(form.requiredBehaviors),
      requiredCareerStage: form.requiredCareerStage || null,
      requiredWorkAuthorization: form.requiredWorkAuthorization || null,
    };

    if (
      payload.minimumYearsExperience !== null &&
      (!Number.isInteger(payload.minimumYearsExperience) ||
        payload.minimumYearsExperience < 0)
    ) {
      setFormError(
        "Minimum years of experience must be a non-negative whole number.",
      );
      return;
    }

    setSaving(true);
    try {
      if (editingJobId) {
        await employerJobApi.update(engagementId, editingJobId, payload);
      } else {
        await employerJobApi.create(engagementId, payload);
      }
      setFormOpen(false);
      setEditingJobId(null);
      setForm(EMPTY_JOB_FORM);
      await loadJobs();
    } catch (err) {
      setFormError(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          "Unable to save this job. Please review the details and try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box>
      <HStack justify="space-between" align="center" mb={4} flexWrap="wrap">
        <Box>
          <Heading size="sm" color="brand.500" fontWeight="600">
            Job postings
          </Heading>
          <Text mt={1} fontSize="sm" color="taupe.600">
            Create and manage roles for this Hiring &amp; Talent Search
            engagement.
          </Text>
        </Box>
        <HStack>
          <Button
            size="sm"
            variant="outline"
            leftIcon={<RefreshCw size={14} />}
            onClick={loadJobs}
            isLoading={loading}
          >
            Refresh
          </Button>
          <Button size="sm" leftIcon={<Plus size={14} />} onClick={openCreate}>
            Create job
          </Button>
        </HStack>
      </HStack>

      {error && (
        <Alert status="error" mb={4} borderRadius="4px">
          <AlertIcon />
          <Box fontSize="sm">{error}</Box>
        </Alert>
      )}

      <Drawer
        isOpen={formOpen}
        placement="right"
        onClose={() => !saving && setFormOpen(false)}
        size={{ base: "full", md: "xl" }}
      >
        <DrawerOverlay />
        <DrawerContent bg="cream.50">
          <DrawerCloseButton mt={2} />
          <DrawerHeader
            borderBottomWidth="1px"
            borderColor="cream.300"
            bg="white"
            pr={12}
          >
            <Text
              fontSize="xs"
              textTransform="uppercase"
              letterSpacing="0.12em"
              color="accent.600"
              mb={1}
            >
              Hiring &amp; Talent Search
            </Text>
            <Heading size="md" color="brand.500" fontWeight="600">
              {editingJobId ? "Edit job posting" : "Create a job posting"}
            </Heading>
            <Text mt={1} fontSize="sm" color="taupe.600" fontWeight="normal">
              Add the role details and screening criteria for this position.
            </Text>
          </DrawerHeader>
          <DrawerBody py={5}>
            {formError && (
              <Alert status="error" mb={4} borderRadius="4px">
                <AlertIcon />
                <Box fontSize="sm">{formError}</Box>
              </Alert>
            )}
            <Box as="form" id="employer-job-form" onSubmit={submitJob}>
              <Stack spacing={4}>
                <FormControl isRequired>
                  <FormLabel>Job title</FormLabel>
                  <Input
                    value={form.jobTitle}
                    onChange={updateField("jobTitle")}
                    maxLength={255}
                    placeholder="e.g. Senior Java Engineer"
                    bg="white"
                  />
                </FormControl>

                <FormControl isRequired>
                  <FormLabel>Role description</FormLabel>
                  <Textarea
                    value={form.roleDescription}
                    onChange={updateField("roleDescription")}
                    minH="110px"
                    bg="white"
                    placeholder="Describe the role and responsibilities."
                  />
                </FormControl>

                <FormControl isRequired>
                  <FormLabel>Qualifications needed</FormLabel>
                  <Textarea
                    value={form.qualificationsNeeded}
                    onChange={updateField("qualificationsNeeded")}
                    minH="90px"
                    bg="white"
                    placeholder="Describe education, experience and essential qualifications."
                  />
                </FormControl>

                <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
                  <FormControl isRequired>
                    <FormLabel>Minimum compensation</FormLabel>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.compensationMin}
                      onChange={updateField("compensationMin")}
                      bg="white"
                    />
                  </FormControl>
                  <FormControl isRequired>
                    <FormLabel>Maximum compensation</FormLabel>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.compensationMax}
                      onChange={updateField("compensationMax")}
                      bg="white"
                    />
                  </FormControl>
                  <FormControl>
                    <FormLabel>Job location</FormLabel>
                    <Input
                      value={form.jobLocation}
                      onChange={updateField("jobLocation")}
                      maxLength={255}
                      bg="white"
                      placeholder="City / region"
                    />
                  </FormControl>
                  <FormControl>
                    <FormLabel>Work mode</FormLabel>
                    <Select
                      value={form.workMode}
                      onChange={updateField("workMode")}
                      bg="white"
                      placeholder="Select work mode"
                    >
                      <option value="REMOTE">Remote</option>
                      <option value="HYBRID">Hybrid</option>
                      <option value="ONSITE">Onsite</option>
                    </Select>
                  </FormControl>
                  <FormControl>
                    <FormLabel>Minimum years of experience</FormLabel>
                    <Input
                      type="number"
                      min="0"
                      step="1"
                      value={form.minimumYearsExperience}
                      onChange={updateField("minimumYearsExperience")}
                      bg="white"
                    />
                  </FormControl>
                  <FormControl>
                    <FormLabel>Career stage</FormLabel>
                    <Select
                      value={form.requiredCareerStage}
                      onChange={updateField("requiredCareerStage")}
                      bg="white"
                      placeholder="Any career stage"
                    >
                      <option value="EARLY_CAREER">Early career</option>
                      <option value="MID_CAREER">Mid career</option>
                      <option value="SENIOR_MANAGEMENT">
                        Senior management
                      </option>
                      <option value="LEADERSHIP">Leadership</option>
                    </Select>
                  </FormControl>
                  <FormControl>
                    <FormLabel>Work authorization</FormLabel>
                    <Select
                      value={form.requiredWorkAuthorization}
                      onChange={updateField("requiredWorkAuthorization")}
                      bg="white"
                      placeholder="Any work authorization"
                    >
                      <option value="CITIZEN">Citizen</option>
                      <option value="PERMANENT_RESIDENT">
                        Permanent resident
                      </option>
                      <option value="WORK_VISA">Work visa</option>
                      <option value="NEEDS_SPONSORSHIP">
                        Needs sponsorship
                      </option>
                      <option value="OTHER">Other</option>
                    </Select>
                  </FormControl>
                </SimpleGrid>

                <FormControl>
                  <FormLabel>Benefits offered</FormLabel>
                  <Textarea
                    value={form.benefitsOffered}
                    onChange={updateField("benefitsOffered")}
                    bg="white"
                    placeholder={"One benefit per line"}
                  />
                </FormControl>
                <FormControl>
                  <FormLabel>Required behaviours</FormLabel>
                  <Textarea
                    value={form.requiredBehaviors}
                    onChange={updateField("requiredBehaviors")}
                    bg="white"
                    placeholder={"One behaviour per line (e.g. Client-Facing)"}
                  />
                </FormControl>

                <Text fontSize="xs" color="taupe.600">
                  New jobs are saved as Draft. Function and must-have skill tag
                  selectors will be connected when their active master-tag
                  listing endpoints are available.
                </Text>
              </Stack>
            </Box>
          </DrawerBody>
          <DrawerFooter borderTopWidth="1px" borderColor="cream.300" bg="white">
            <HStack justify="flex-end" spacing={3}>
              <Button
                variant="outline"
                onClick={() => setFormOpen(false)}
                isDisabled={saving}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                form="employer-job-form"
                isLoading={saving}
                loadingText="Saving"
              >
                {editingJobId ? "Save changes" : "Create draft"}
              </Button>
            </HStack>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>

      {loading ? (
        <HStack py={5}>
          <Spinner size="sm" />
          <Text fontSize="sm" color="taupe.600">
            Loading jobs…
          </Text>
        </HStack>
      ) : jobs.length === 0 ? (
        <Box
          py={5}
          border="1px dashed"
          borderColor="cream.400"
          borderRadius="4px"
          textAlign="center"
        >
          <Text color="taupe.600" fontSize="sm">
            No job postings yet.
          </Text>
          <Text mt={1} color="taupe.500" fontSize="xs">
            Create your first draft to get started.
          </Text>
        </Box>
      ) : (
        <Stack spacing={3}>
          {jobs.map((job) => (
            <Box
              key={job.jobId}
              border="1px solid"
              borderColor="cream.300"
              borderRadius="4px"
              p={4}
            >
              <HStack justify="space-between" align="start" spacing={3}>
                <Box flex="1">
                  <Heading size="sm" color="brand.500">
                    {job.jobTitle}
                  </Heading>
                  <Text mt={1} fontSize="xs" color="taupe.600">
                    {job.jobLocation || "Location not specified"}
                    {job.workMode
                      ? ` · ${job.workMode.replaceAll("_", " ")}`
                      : ""}
                  </Text>
                  <Text mt={2} fontSize="sm" color="charcoal.700" noOfLines={2}>
                    {job.roleDescription}
                  </Text>
                </Box>
                <Badge
                  colorScheme={job.jobStatus === "OPEN" ? "green" : "gray"}
                >
                  {(job.jobStatus || "DRAFT").replaceAll("_", " ")}
                </Badge>
              </HStack>
              <Divider my={3} borderColor="cream.300" />
              <HStack justify="space-between" align="center">
                <Text fontSize="xs" color="taupe.600">
                  Compensation: {job.compensationMin} – {job.compensationMax}
                </Text>
                <Button
                  size="xs"
                  variant="outline"
                  onClick={() => openEdit(job)}
                >
                  Edit
                </Button>
              </HStack>
            </Box>
          ))}
        </Stack>
      )}
    </Box>
  );
}

function EmployerCandidatePoolPanel({ engagementId }) {
  const [filters, setFilters] = useState({
    q: "",
    location: "",
    desiredTitle: "",
    noticePeriodMax: "",
    sort: "NEWEST",
  });
  const [results, setResults] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  const runSearch = useCallback(
    async (pageNumber = 0, submittedFilters = filters) => {
      setLoading(true);
      setError("");
      try {
        const params = {
          q: submittedFilters.q.trim() || undefined,
          location: submittedFilters.location.trim() || undefined,
          desiredTitle: submittedFilters.desiredTitle.trim() || undefined,
          noticePeriodMax:
            submittedFilters.noticePeriodMax === ""
              ? undefined
              : Number(submittedFilters.noticePeriodMax),
          sort: submittedFilters.sort,
          page: pageNumber,
          size: 25,
        };
        const data = await employerCandidatePoolApi.search(
          engagementId,
          params,
        );
        setResults(Array.isArray(data?.content) ? data.content : []);
        setPage(data?.number ?? pageNumber);
        setTotalPages(data?.totalPages ?? 0);
        setTotalElements(data?.totalElements ?? 0);
        setSearched(true);
      } catch (err) {
        setResults([]);
        setError(
          err?.response?.data?.message ||
            err?.response?.data?.error ||
            "Unable to search the Candidate Pool. Check the API response and try again.",
        );
      } finally {
        setLoading(false);
      }
    },
    [engagementId, filters],
  );

  useEffect(() => {
    runSearch(0);
  }, [engagementId]);

  const updateFilter = (field) => (event) =>
    setFilters((current) => ({ ...current, [field]: event.target.value }));
  const submitSearch = (event) => {
    event.preventDefault();
    runSearch(0, filters);
  };

  return (
    <Stack spacing={5}>
      <Box>
        <Heading size="sm" color="brand.500">
          Search candidates
        </Heading>
        <Text mt={1} fontSize="sm" color="taupe.600">
          Only published profiles are returned. Private profiles keep candidate
          names and resume access hidden.
        </Text>
      </Box>
      <Box
        as="form"
        onSubmit={submitSearch}
        bg="cream.50"
        border="1px solid"
        borderColor="cream.300"
        borderRadius="5px"
        p={4}
      >
        <Stack spacing={4}>
          <SimpleGrid columns={{ base: 1, md: 2 }} spacing={3}>
            <FormControl>
              <FormLabel fontSize="sm">Keywords</FormLabel>
              <Input
                bg="white"
                value={filters.q}
                onChange={updateFilter("q")}
                placeholder="Skills, experience, education…"
              />
            </FormControl>
            <FormControl>
              <FormLabel fontSize="sm">Location</FormLabel>
              <Input
                bg="white"
                value={filters.location}
                onChange={updateFilter("location")}
                placeholder="e.g. Bengaluru"
              />
            </FormControl>
            <FormControl>
              <FormLabel fontSize="sm">Desired role</FormLabel>
              <Input
                bg="white"
                value={filters.desiredTitle}
                onChange={updateFilter("desiredTitle")}
                placeholder="e.g. Java Developer"
              />
            </FormControl>
            <FormControl>
              <FormLabel fontSize="sm">Maximum notice period (days)</FormLabel>
              <Input
                bg="white"
                type="number"
                min="0"
                value={filters.noticePeriodMax}
                onChange={updateFilter("noticePeriodMax")}
                placeholder="Any"
              />
            </FormControl>
          </SimpleGrid>
          <HStack justify="space-between" flexWrap="wrap">
            <FormControl maxW={{ base: "100%", md: "220px" }}>
              <FormLabel fontSize="sm">Sort by</FormLabel>
              <Select
                bg="white"
                value={filters.sort}
                onChange={updateFilter("sort")}
              >
                <option value="NEWEST">Recently published</option>
                <option value="NOTICE_PERIOD">Notice period</option>
              </Select>
            </FormControl>
            <Button
              type="submit"
              leftIcon={<UsersRound size={15} />}
              isLoading={loading}
              alignSelf="end"
            >
              Search candidates
            </Button>
          </HStack>
        </Stack>
      </Box>

      {error && (
        <Alert status="error" borderRadius="4px">
          <AlertIcon />
          <Box flex="1">{error}</Box>
          <Button size="sm" variant="outline" onClick={() => runSearch(page)}>
            Retry
          </Button>
        </Alert>
      )}
      {loading ? (
        <HStack py={6}>
          <Spinner size="sm" />
          <Text fontSize="sm" color="taupe.600">
            Searching published profiles…
          </Text>
        </HStack>
      ) : (
        <>
          <HStack justify="space-between" flexWrap="wrap">
            <Text fontSize="sm" color="taupe.600">
              {searched
                ? `${totalElements} candidate${totalElements === 1 ? "" : "s"} found`
                : "Enter search criteria to begin."}
            </Text>
            <Button
              size="xs"
              variant="outline"
              leftIcon={<RefreshCw size={13} />}
              onClick={() => runSearch(0)}
            >
              Refresh
            </Button>
          </HStack>
          {results.length === 0 ? (
            <Box
              py={8}
              textAlign="center"
              border="1px dashed"
              borderColor="cream.400"
              borderRadius="5px"
            >
              <Text color="taupe.600" fontSize="sm">
                No published candidate profiles matched your search.
              </Text>
              <Text mt={1} color="taupe.500" fontSize="xs">
                Try broader keywords or remove one of the filters.
              </Text>
            </Box>
          ) : (
            <Stack spacing={3}>
              {results.map((candidate, index) => (
                <Box
                  key={candidate.candidateReference || index}
                  border="1px solid"
                  borderColor="cream.300"
                  borderRadius="5px"
                  p={4}
                >
                  <HStack justify="space-between" align="start" spacing={3}>
                    <Box minW="0">
                      <Heading size="sm" color="brand.500">
                        {candidate.fullName ||
                          candidate.candidateReference ||
                          "Private candidate"}
                      </Heading>
                      <Text mt={1} fontSize="sm" color="taupe.600">
                        {candidate.desiredTitle || "Role not specified"}
                        {candidate.functionalArea
                          ? ` · ${candidate.functionalArea}`
                          : ""}
                      </Text>
                      <Text mt={1} fontSize="xs" color="taupe.500">
                        {[candidate.city, candidate.stateCountry]
                          .filter(Boolean)
                          .join(", ") || "Location not specified"}
                      </Text>
                    </Box>
                    <Stack align="end" spacing={1}>
                      <Badge
                        colorScheme={
                          candidate.visibilityMode === "OPEN" ? "green" : "blue"
                        }
                      >
                        {candidate.visibilityMode === "OPEN"
                          ? "Visible profile"
                          : "Private profile"}
                      </Badge>
                      <Badge
                        colorScheme={
                          candidate.verificationLabel === "Verified"
                            ? "green"
                            : "gray"
                        }
                      >
                        {candidate.verificationLabel || "Not yet verified"}
                      </Badge>
                    </Stack>
                  </HStack>
                  <Divider my={3} borderColor="cream.300" />
                  <SimpleGrid columns={{ base: 1, md: 2 }} spacing={3}>
                    <Box>
                      <Text fontSize="xs" color="taupe.500">
                        Notice period
                      </Text>
                      <Text fontSize="sm" color="charcoal.700">
                        {candidate.noticePeriod == null
                          ? "Not specified"
                          : `${candidate.noticePeriod} days`}
                      </Text>
                    </Box>
                    <Box>
                      <Text fontSize="xs" color="taupe.500">
                        Availability
                      </Text>
                      <Text fontSize="sm" color="charcoal.700">
                        {candidate.readyFromDate || "Not specified"}
                      </Text>
                    </Box>
                    <Box>
                      <Text fontSize="xs" color="taupe.500">
                        Skills
                      </Text>
                      <Text fontSize="sm" color="charcoal.700">
                        {candidate.skills?.length
                          ? candidate.skills.join(", ")
                          : "Not listed"}
                      </Text>
                    </Box>
                    <Box>
                      <Text fontSize="xs" color="taupe.500">
                        Resume
                      </Text>
                      <Text fontSize="sm" color="charcoal.700">
                        {candidate.resumeAvailable
                          ? "Available (access not enabled yet)"
                          : "Not available to employer"}
                      </Text>
                    </Box>
                  </SimpleGrid>
                  {candidate.experience?.length > 0 && (
                    <Box mt={3}>
                      <Text fontSize="xs" color="taupe.500" mb={1}>
                        Experience
                      </Text>
                      <Stack spacing={2}>
                        {candidate.experience.map((item, i) => (
                          <Box key={i}>
                            <Text
                              fontSize="sm"
                              fontWeight="600"
                              color="charcoal.700"
                            >
                              {item.jobTitle || "Role"}
                            </Text>
                            <Text fontSize="xs" color="taupe.600">
                              {[item.startDate, item.endDate]
                                .filter(Boolean)
                                .join(" – ")}
                            </Text>
                            {item.description && (
                              <Text
                                fontSize="xs"
                                color="taupe.600"
                                noOfLines={2}
                              >
                                {item.description}
                              </Text>
                            )}
                          </Box>
                        ))}
                      </Stack>
                    </Box>
                  )}
                  {candidate.education?.length > 0 && (
                    <Box mt={3}>
                      <Text fontSize="xs" color="taupe.500" mb={1}>
                        Education
                      </Text>
                      <Text fontSize="sm" color="charcoal.700">
                        {candidate.education
                          .map((item) =>
                            [item.degree, item.fieldOfStudy, item.yearOfPassing]
                              .filter(Boolean)
                              .join(" · "),
                          )
                          .join(" | ")}
                      </Text>
                    </Box>
                  )}
                </Box>
              ))}
            </Stack>
          )}
          {totalPages > 1 && (
            <HStack justify="flex-end">
              <Button
                size="sm"
                variant="outline"
                isDisabled={page <= 0}
                onClick={() => runSearch(page - 1)}
              >
                Previous
              </Button>
              <Text fontSize="xs" color="taupe.600">
                Page {page + 1} of {totalPages}
              </Text>
              <Button
                size="sm"
                variant="outline"
                isDisabled={page + 1 >= totalPages}
                onClick={() => runSearch(page + 1)}
              >
                Next
              </Button>
            </HStack>
          )}
        </>
      )}
    </Stack>
  );
}
