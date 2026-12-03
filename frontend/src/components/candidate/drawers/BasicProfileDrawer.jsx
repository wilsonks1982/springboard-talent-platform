import React, { useEffect, useState } from "react";
import {
  Alert,
  AlertIcon,
  Box,
  Button,
  Checkbox,
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerOverlay,
  FormControl,
  FormHelperText,
  FormLabel,
  Input,
  Select,
  SimpleGrid,
  Stack,
  Text,
} from "@chakra-ui/react";

const EMPTY_FORM = {
  fullName: "",
  email: "",
  phone: "",
  city: "",
  stateCountry: "",
  linkedinUrl: "",
  employmentSituation: "",
  nonEmploymentReason: "",
  lastWorkingDate: "",
  readyFromDate: "",
  plannedSabbaticalStartDate: "",
  servingNotice: false,
  servingNoticeLastWorkingDate: "",
};

const SITUATIONS = [
  { value: "CURRENTLY_EMPLOYED", label: "Currently Employed" },
  { value: "IMPACTED_BY_LAYOFF", label: "Impacted by Layoff" },
  { value: "ON_SABBATICAL", label: "On a Sabbatical" },
  { value: "PLANNING_SABBATICAL", label: "Planning a Sabbatical" },
];

const REASONS_BY_SITUATION = {
  IMPACTED_BY_LAYOFF: [
    { value: "LAID_OFF", label: "Laid Off" },
    { value: "COMPANY_RESTRUCTURING", label: "Company Restructuring" },
  ],
  ON_SABBATICAL: [
    { value: "SABBATICAL", label: "Sabbatical" },
    { value: "CAREER_BREAK", label: "Career Break" },
    { value: "PERSONAL_REASONS", label: "Personal Reasons" },
  ],
};

function BasicProfileDrawer({ isOpen, onClose, profile, onSave }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;

    setForm({
      ...EMPTY_FORM,
      fullName: profile?.fullName || "",
      email: profile?.email || "",
      phone: profile?.phone || "",
      city: profile?.city || "",
      stateCountry: profile?.stateCountry || "",
      linkedinUrl: profile?.linkedinUrl || "",
      employmentSituation: profile?.employmentSituation || "",
      nonEmploymentReason: profile?.nonEmploymentReason || "",
      lastWorkingDate: profile?.lastWorkingDate || "",
      readyFromDate: profile?.readyFromDate || "",
      plannedSabbaticalStartDate: profile?.plannedSabbaticalStartDate || "",
      servingNotice: profile?.servingNotice ?? false,
      servingNoticeLastWorkingDate: profile?.servingNoticeLastWorkingDate || "",
    });

    setError("");
  }, [isOpen, profile]);

  function updateField(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function handleSituationChange(value) {
    setForm((current) => ({
      ...current,
      employmentSituation: value,
      nonEmploymentReason: "",
      lastWorkingDate: "",
      readyFromDate: "",
      plannedSabbaticalStartDate: "",
      servingNotice: false,
      servingNoticeLastWorkingDate: "",
    }));
  }

  function validate() {
    if (!form.fullName.trim()) {
      return "Full name is required.";
    }

    if (!form.phone.trim()) {
      return "Phone is required.";
    }

    if (!form.city.trim()) {
      return "City is required.";
    }

    if (!form.stateCountry.trim()) {
      return "State / country is required.";
    }

    if (!form.employmentSituation) {
      return "Please select your employment situation.";
    }

    if (
      REASONS_BY_SITUATION[form.employmentSituation] &&
      !form.nonEmploymentReason
    ) {
      return "Please select the reason that best describes your situation.";
    }

    if (
      form.employmentSituation === "IMPACTED_BY_LAYOFF" &&
      !form.lastWorkingDate
    ) {
      return "Last working date is required.";
    }

    if (
      form.employmentSituation === "CURRENTLY_EMPLOYED" &&
      form.servingNotice &&
      !form.servingNoticeLastWorkingDate
    ) {
      return "Please enter your last working date.";
    }

    if (
      form.employmentSituation !== "CURRENTLY_EMPLOYED" &&
      form.servingNotice
    ) {
      return "Serving notice is available only when currently employed.";
    }

    return null;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const validationError = validate();

    if (validationError) {
      setError(validationError);
      return;
    }

    setIsSaving(true);

    try {
      const situation = form.employmentSituation;

      await onSave({
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        city: form.city.trim(),
        stateCountry: form.stateCountry.trim(),
        linkedinUrl: form.linkedinUrl.trim() || null,

        employmentSituation: situation,

        nonEmploymentReason: REASONS_BY_SITUATION[situation]
          ? form.nonEmploymentReason
          : null,

        lastWorkingDate:
          situation === "IMPACTED_BY_LAYOFF" ? form.lastWorkingDate : null,

        readyFromDate:
          situation === "ON_SABBATICAL" ? form.readyFromDate || null : null,

        plannedSabbaticalStartDate:
          situation === "PLANNING_SABBATICAL"
            ? form.plannedSabbaticalStartDate || null
            : null,

        servingNotice:
          situation === "CURRENTLY_EMPLOYED" ? form.servingNotice : false,

        servingNoticeLastWorkingDate:
          situation === "CURRENTLY_EMPLOYED" && form.servingNotice
            ? form.servingNoticeLastWorkingDate
            : null,
      });

      onClose();
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Unable to save your basic profile. Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  const reasonOptions = REASONS_BY_SITUATION[form.employmentSituation] || [];

  return (
    <Drawer
      isOpen={isOpen}
      placement="right"
      onClose={onClose}
      size={{ base: "full", md: "md", lg: "lg" }}
    >
      <DrawerOverlay />

      <DrawerContent display="flex" flexDirection="column" overflow="hidden">
        <DrawerCloseButton />

        <DrawerHeader borderBottomWidth="1px" pr={12}>
          <Text fontSize="xl" fontWeight="700">
            Basic Profile
          </Text>

          <Text mt={1} fontSize="sm" fontWeight="400" color="gray.500">
            Keep your private profile information up to date.
          </Text>
        </DrawerHeader>

        <Box
          as="form"
          onSubmit={handleSubmit}
          display="flex"
          flexDirection="column"
          flex="1"
          minHeight={0}
        >
          <DrawerBody flex="1" minHeight={0} overflowY="auto">
            <Stack spacing={6}>
              {error && (
                <Alert status="error" borderRadius="md">
                  <AlertIcon />
                  {error}
                </Alert>
              )}

              <Box>
                <Text fontSize="sm" fontWeight="600" color="gray.700" mb={4}>
                  Personal details
                </Text>

                <Stack spacing={5}>
                  <FormControl isRequired>
                    <FormLabel>Full name</FormLabel>
                    <Input
                      value={form.fullName}
                      onChange={(e) => updateField("fullName", e.target.value)}
                      placeholder="Your full name"
                    />
                  </FormControl>

                  <FormControl>
                    <FormLabel>Email</FormLabel>
                    <Input
                      value={form.email}
                      isReadOnly
                      bg="gray.50"
                      cursor="not-allowed"
                    />
                    <FormHelperText>
                      Your login email cannot be changed here.
                    </FormHelperText>
                  </FormControl>

                  <FormControl isRequired>
                    <FormLabel>Phone</FormLabel>
                    <Input
                      value={form.phone}
                      onChange={(e) => updateField("phone", e.target.value)}
                      placeholder="Your phone number"
                    />
                  </FormControl>

                  <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
                    <FormControl isRequired>
                      <FormLabel>City</FormLabel>
                      <Input
                        value={form.city}
                        onChange={(e) => updateField("city", e.target.value)}
                        placeholder="e.g. Bengaluru"
                      />
                    </FormControl>

                    <FormControl isRequired>
                      <FormLabel>State / Country</FormLabel>
                      <Input
                        value={form.stateCountry}
                        onChange={(e) =>
                          updateField("stateCountry", e.target.value)
                        }
                        placeholder="e.g. Karnataka, India"
                      />
                    </FormControl>
                  </SimpleGrid>

                  <FormControl>
                    <FormLabel>LinkedIn profile</FormLabel>
                    <Input
                      type="url"
                      value={form.linkedinUrl}
                      onChange={(e) =>
                        updateField("linkedinUrl", e.target.value)
                      }
                      placeholder="https://www.linkedin.com/in/..."
                    />
                  </FormControl>
                </Stack>
              </Box>

              <Box>
                <Text fontSize="sm" fontWeight="600" color="gray.700" mb={4}>
                  Employment situation
                </Text>

                <Stack spacing={4}>
                  <FormControl isRequired>
                    <FormLabel>
                      Which best describes your employment situation?
                    </FormLabel>

                    <Select
                      placeholder="Select employment situation"
                      value={form.employmentSituation}
                      onChange={(e) => handleSituationChange(e.target.value)}
                    >
                      {SITUATIONS.map((item) => (
                        <option key={item.value} value={item.value}>
                          {item.label}
                        </option>
                      ))}
                    </Select>
                  </FormControl>

                  {form.employmentSituation === "CURRENTLY_EMPLOYED" && (
                    <Box borderWidth="1px" borderRadius="md" p={4}>
                      <Checkbox
                        isChecked={form.servingNotice}
                        onChange={(e) => {
                          const checked = e.target.checked;

                          setForm((current) => ({
                            ...current,
                            servingNotice: checked,
                            servingNoticeLastWorkingDate: checked
                              ? current.servingNoticeLastWorkingDate
                              : "",
                          }));
                        }}
                      >
                        I am currently serving notice
                      </Checkbox>

                      {form.servingNotice && (
                        <FormControl isRequired mt={3}>
                          <FormLabel>Last working date</FormLabel>

                          <Input
                            type="date"
                            value={form.servingNoticeLastWorkingDate}
                            onChange={(e) =>
                              updateField(
                                "servingNoticeLastWorkingDate",
                                e.target.value,
                              )
                            }
                          />

                          <FormHelperText>
                            You remain Currently Employed until you confirm that
                            you have left your employer.
                          </FormHelperText>
                        </FormControl>
                      )}
                    </Box>
                  )}

                  {profile?.servingNoticeDatePassed &&
                    form.employmentSituation === "CURRENTLY_EMPLOYED" && (
                      <Alert status="warning" borderRadius="md">
                        <AlertIcon />
                        Your last working date has passed. Please update your
                        employment situation if you have now left your employer.
                        Your status will not change until you update it.
                      </Alert>
                    )}

                  {reasonOptions.length > 0 && (
                    <FormControl isRequired>
                      <FormLabel>Reason</FormLabel>

                      <Select
                        placeholder="Select reason"
                        value={form.nonEmploymentReason}
                        onChange={(e) =>
                          updateField("nonEmploymentReason", e.target.value)
                        }
                      >
                        {reasonOptions.map((item) => (
                          <option key={item.value} value={item.value}>
                            {item.label}
                          </option>
                        ))}
                      </Select>
                    </FormControl>
                  )}

                  {form.employmentSituation === "IMPACTED_BY_LAYOFF" && (
                    <FormControl isRequired>
                      <FormLabel>Last working date</FormLabel>

                      <Input
                        type="date"
                        value={form.lastWorkingDate}
                        onChange={(e) =>
                          updateField("lastWorkingDate", e.target.value)
                        }
                      />
                    </FormControl>
                  )}

                  {form.employmentSituation === "ON_SABBATICAL" && (
                    <FormControl>
                      <FormLabel>When are you ready to return?</FormLabel>

                      <Input
                        type="date"
                        value={form.readyFromDate}
                        onChange={(e) =>
                          updateField("readyFromDate", e.target.value)
                        }
                      />

                      <FormHelperText>Optional</FormHelperText>
                    </FormControl>
                  )}

                  {form.employmentSituation === "PLANNING_SABBATICAL" && (
                    <FormControl>
                      <FormLabel>Planned sabbatical start date</FormLabel>

                      <Input
                        type="date"
                        value={form.plannedSabbaticalStartDate}
                        onChange={(e) =>
                          updateField(
                            "plannedSabbaticalStartDate",
                            e.target.value,
                          )
                        }
                      />

                      <FormHelperText>Optional</FormHelperText>
                    </FormControl>
                  )}
                </Stack>
              </Box>
            </Stack>
          </DrawerBody>

          <DrawerFooter borderTopWidth="1px" flexShrink={0} gap={3}>
            <Button variant="ghost" onClick={onClose} isDisabled={isSaving}>
              Cancel
            </Button>

            <Button
              type="submit"
              colorScheme="blue"
              isLoading={isSaving}
              loadingText="Saving"
            >
              Save changes
            </Button>
          </DrawerFooter>
        </Box>
      </DrawerContent>
    </Drawer>
  );
}

export default BasicProfileDrawer;
