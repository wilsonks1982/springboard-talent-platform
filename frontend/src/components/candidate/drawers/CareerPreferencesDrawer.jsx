import React, { useEffect, useState } from "react";

import {
  Alert,
  AlertIcon,
  Box,
  Button,
  Checkbox,
  CheckboxGroup,
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerOverlay,
  FormControl,
  FormLabel,
  HStack,
  Input,
  Select,
  SimpleGrid,
  Tag,
  TagCloseButton,
  TagLabel,
  Text,
  VStack,
} from "@chakra-ui/react";

import { taxonomyApi } from "../../../api/taxonomyApi";

// --------------------------------------------------
// Initial Form
// --------------------------------------------------

const EMPTY_FORM = {
  desiredFunctionIds: [],
  desiredCareerStage: "",
  behaviorTags: [],
  desiredManagementPreference: "",
  desiredIndustries: [],
  desiredLocations: [],
  openToRemote: "",
  readyFromDate: "",
  workAuthorization: "",
  languages: [],
};

// --------------------------------------------------
// Dropdown Options
// --------------------------------------------------

const CAREER_STAGES = [
  { value: "EARLY_CAREER", label: "Early career" },
  { value: "MID_CAREER", label: "Mid career" },
  { value: "SENIOR_MANAGEMENT", label: "Senior management" },
  { value: "LEADERSHIP", label: "Leadership" },
];

const BEHAVIOR_TAGS = [
  { value: "CLIENT_FACING", label: "Client-facing" },
  { value: "PEOPLE_MANAGER", label: "People manager" },
  {
    value: "INDIVIDUAL_CONTRIBUTOR",
    label: "Individual contributor",
  },
  {
    value: "FAST_PACED_HIGH_PRESSURE",
    label: "Fast-paced / high-pressure",
  },
  { value: "CROSS_FUNCTIONAL", label: "Cross-functional" },
];

const MANAGEMENT_PREFERENCES = [
  { value: "MANAGEMENT", label: "People management" },
  {
    value: "INDIVIDUAL_CONTRIBUTOR",
    label: "Individual contributor",
  },
  { value: "BOTH", label: "Open to both" },
];

const WORK_MODES = [
  { value: "REMOTE", label: "Remote" },
  { value: "HYBRID", label: "Hybrid" },
  { value: "ONSITE", label: "Onsite" },
  { value: "FLEXIBLE", label: "Flexible" },
];

const WORK_AUTHORIZATIONS = [
  { value: "CITIZEN", label: "Citizen" },
  { value: "PERMANENT_RESIDENT", label: "Permanent resident" },
  { value: "WORK_VISA", label: "Work visa" },
  { value: "NEEDS_SPONSORSHIP", label: "Needs sponsorship" },
  { value: "OTHER", label: "Other" },
];

// --------------------------------------------------
// Reusable Tag Input
// --------------------------------------------------

function TagInput({ label, values = [], onChange, placeholder }) {
  const [input, setInput] = useState("");

  function addValue() {
    const value = input.trim();

    if (!value) return;

    const alreadyExists = values.some(
      (item) => item.toLowerCase() === value.toLowerCase(),
    );

    if (!alreadyExists) {
      onChange([...values, value]);
    }

    setInput("");
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      addValue();
    }

    if (event.key === "Backspace" && !input && values.length > 0) {
      onChange(values.slice(0, -1));
    }
  }

  return (
    <FormControl>
      <FormLabel>{label}</FormLabel>

      <Box
        border="1px solid"
        borderColor="gray.200"
        borderRadius="lg"
        px={3}
        py={2}
        _focusWithin={{
          borderColor: "purple.400",
          boxShadow: "0 0 0 1px var(--chakra-colors-purple-400)",
        }}
      >
        {values.length > 0 && (
          <HStack spacing={2} flexWrap="wrap" mb={2}>
            {values.map((value) => (
              <Tag
                key={value}
                size="md"
                borderRadius="full"
                colorScheme="purple"
              >
                <TagLabel>{value}</TagLabel>

                <TagCloseButton
                  onClick={() =>
                    onChange(values.filter((item) => item !== value))
                  }
                />
              </Tag>
            ))}
          </HStack>
        )}

        <Input
          variant="unstyled"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={addValue}
          placeholder={placeholder}
        />
      </Box>

      <Text fontSize="xs" color="gray.500" mt={2}>
        Press Enter to add
      </Text>
    </FormControl>
  );
}

// --------------------------------------------------
// Career Preferences Drawer
// --------------------------------------------------

export default function CareerPreferencesDrawer({
  isOpen,
  onClose,
  preferences,
  onSave,
}) {
  const [form, setForm] = useState(EMPTY_FORM);

  const [functions, setFunctions] = useState([]);
  const [loadingFunctions, setLoadingFunctions] = useState(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // --------------------------------------------------
  // Load Taxonomy and Existing Preferences
  // --------------------------------------------------

  useEffect(() => {
    if (!isOpen) return;

    let active = true;

    async function loadFunctions() {
      try {
        setLoadingFunctions(true);

        const availableFunctions = await taxonomyApi.getFunctions();

        if (active) {
          setFunctions(availableFunctions || []);
        }
      } catch (err) {
        if (active) {
          setError(
            err?.response?.data?.message ||
              "Unable to load career function options.",
          );
        }
      } finally {
        if (active) {
          setLoadingFunctions(false);
        }
      }
    }

    setForm({
      ...EMPTY_FORM,

      desiredFunctionIds: [...(preferences?.desiredFunctionIds || [])],

      desiredCareerStage: preferences?.desiredCareerStage || "",

      behaviorTags: [...(preferences?.behaviorTags || [])],

      desiredManagementPreference:
        preferences?.desiredManagementPreference || "",

      desiredIndustries: [...(preferences?.desiredIndustries || [])],

      desiredLocations: [...(preferences?.desiredLocations || [])],

      openToRemote: preferences?.openToRemote || "",

      readyFromDate: preferences?.readyFromDate || "",

      workAuthorization: preferences?.workAuthorization || "",

      languages: [...(preferences?.languages || [])],
    });

    setError("");
    setSaving(false);

    loadFunctions();

    return () => {
      active = false;
    };
  }, [isOpen, preferences]);

  // --------------------------------------------------
  // Update Form Fields
  // --------------------------------------------------

  function updateField(name, value) {
    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  // --------------------------------------------------
  // Submit Career Preferences
  // --------------------------------------------------

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!form.desiredFunctionIds.length) {
      setError("Select at least one function you want to work in.");
      return;
    }

    if (!form.desiredLocations.length) {
      setError("Add at least one desired location.");
      return;
    }

    if (!form.openToRemote) {
      setError("Select your preferred work arrangement.");
      return;
    }

    if (!form.workAuthorization) {
      setError("Select your work authorization.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        desiredFunctionIds: form.desiredFunctionIds,

        desiredCareerStage: form.desiredCareerStage || null,

        behaviorTags: form.behaviorTags,

        desiredManagementPreference: form.desiredManagementPreference || null,

        desiredIndustries: form.desiredIndustries,

        desiredLocations: form.desiredLocations,

        openToRemote: form.openToRemote,

        readyFromDate: form.readyFromDate || null,

        workAuthorization: form.workAuthorization,

        languages: form.languages,
      };

      await onSave(payload);

      onClose();
    } catch (err) {
      setError(
        err?.response?.data?.message || "Unable to save career preferences.",
      );
    } finally {
      setSaving(false);
    }
  }

  // --------------------------------------------------
  // Render
  // --------------------------------------------------

  return (
    <Drawer
      isOpen={isOpen}
      placement="right"
      onClose={onClose}
      size={{ base: "full", md: "lg" }}
    >
      <DrawerOverlay />

      <DrawerContent display="flex" flexDirection="column" overflow="hidden">
        <DrawerCloseButton />

        <DrawerHeader borderBottom="1px solid" borderColor="gray.100">
          Career Direction
          <Text fontSize="sm" fontWeight="400" color="gray.500" mt={1}>
            Tell us the kind of work and career path you want next.
          </Text>
        </DrawerHeader>

        <form
          onSubmit={handleSubmit}
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            minHeight: 0,
          }}
        >
          <DrawerBody flex="1" minHeight={0} overflowY="auto">
            <VStack align="stretch" spacing={6}>
              {/* Error Message */}

              {error && (
                <Alert status="error" borderRadius="lg">
                  <AlertIcon />
                  {error}
                </Alert>
              )}

              {/* 1. Desired Functions */}

              <FormControl>
                <FormLabel>
                  Functions you want to work in{" "}
                  <Text as="span" color="red.500">
                    *
                  </Text>
                </FormLabel>

                {loadingFunctions ? (
                  <Text fontSize="sm" color="gray.500">
                    Loading functions...
                  </Text>
                ) : functions.length === 0 ? (
                  <Text fontSize="sm" color="gray.500">
                    No function options are currently available.
                  </Text>
                ) : (
                  <Box
                    border="1px solid"
                    borderColor="gray.200"
                    borderRadius="lg"
                    p={3}
                    maxH="260px"
                    overflowY="auto"
                  >
                    <CheckboxGroup
                      value={form.desiredFunctionIds}
                      onChange={(values) =>
                        updateField("desiredFunctionIds", values)
                      }
                    >
                      <VStack align="stretch" spacing={2}>
                        {functions.map((item) => (
                          <Checkbox
                            key={item.id}
                            value={item.id}
                            colorScheme="purple"
                          >
                            <Text fontSize="sm">{item.name}</Text>
                          </Checkbox>
                        ))}
                      </VStack>
                    </CheckboxGroup>
                  </Box>
                )}

                <Text fontSize="xs" color="gray.500" mt={2}>
                  Select one or more functions. These describe your career
                  interests, not your past experience.
                </Text>
              </FormControl>

              {/* 2. Desired Career Stage */}

              <FormControl>
                <FormLabel>Career stage you're targeting</FormLabel>

                <Select
                  value={form.desiredCareerStage}
                  onChange={(event) =>
                    updateField("desiredCareerStage", event.target.value)
                  }
                  placeholder="Select career stage"
                >
                  {CAREER_STAGES.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </FormControl>

              {/* 3. Behavior Tags */}

              <FormControl>
                <FormLabel>How would you describe your work style?</FormLabel>

                <CheckboxGroup
                  value={form.behaviorTags}
                  onChange={(values) => updateField("behaviorTags", values)}
                >
                  <SimpleGrid columns={{ base: 1, sm: 2 }} spacing={3}>
                    {BEHAVIOR_TAGS.map((option) => (
                      <Checkbox
                        key={option.value}
                        value={option.value}
                        colorScheme="purple"
                      >
                        <Text fontSize="sm">{option.label}</Text>
                      </Checkbox>
                    ))}
                  </SimpleGrid>
                </CheckboxGroup>
              </FormControl>

              {/* 4. Management Preference */}

              <FormControl>
                <FormLabel>Management preference</FormLabel>

                <Select
                  value={form.desiredManagementPreference}
                  onChange={(event) =>
                    updateField(
                      "desiredManagementPreference",
                      event.target.value,
                    )
                  }
                  placeholder="Select preference"
                >
                  {MANAGEMENT_PREFERENCES.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </FormControl>

              {/* 5. Desired Industries */}

              <TagInput
                label="Desired industries"
                values={form.desiredIndustries}
                onChange={(values) => updateField("desiredIndustries", values)}
                placeholder="e.g. FinTech"
              />

              {/* 6. Desired Locations */}

              <TagInput
                label="Desired locations"
                values={form.desiredLocations}
                onChange={(values) => updateField("desiredLocations", values)}
                placeholder="e.g. Bengaluru"
              />

              {/* 7. Work Arrangement */}

              <FormControl isRequired>
                <FormLabel>Work arrangement</FormLabel>

                <Select
                  value={form.openToRemote}
                  onChange={(event) =>
                    updateField("openToRemote", event.target.value)
                  }
                  placeholder="Select arrangement"
                >
                  {WORK_MODES.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </FormControl>

              {/* 8. Availability Date */}

              <FormControl>
                <FormLabel>Available from</FormLabel>

                <Input
                  type="date"
                  value={form.readyFromDate}
                  onChange={(event) =>
                    updateField("readyFromDate", event.target.value)
                  }
                />

                <Text fontSize="xs" color="gray.500" mt={2}>
                  Select the date you can start a new role.
                </Text>
              </FormControl>

              {/* 9. Work Authorization */}

              <FormControl isRequired>
                <FormLabel>Work authorization</FormLabel>

                <Select
                  value={form.workAuthorization}
                  onChange={(event) =>
                    updateField("workAuthorization", event.target.value)
                  }
                  placeholder="Select authorization"
                >
                  {WORK_AUTHORIZATIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </FormControl>

              {/* 10. Languages */}

              <TagInput
                label="Languages"
                values={form.languages}
                onChange={(values) => updateField("languages", values)}
                placeholder="e.g. English"
              />
            </VStack>
          </DrawerBody>

          {/* Footer */}

          <DrawerFooter
            borderTop="1px solid"
            borderColor="gray.100"
            gap={3}
            flexShrink={0}
            bg="white"
          >
            <Button variant="ghost" onClick={onClose} isDisabled={saving}>
              Cancel
            </Button>

            <Button
              type="submit"
              colorScheme="purple"
              isLoading={saving}
              loadingText="Saving"
              isDisabled={loadingFunctions || functions.length === 0}
            >
              Save career direction
            </Button>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  );
}
