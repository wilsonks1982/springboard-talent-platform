import React, { useCallback, useEffect, useRef, useState } from "react";

import {
  Alert,
  AlertIcon,
  Box,
  Button,
  Checkbox,
  Divider,
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerHeader,
  DrawerOverlay,
  Heading,
  HStack,
  Radio,
  RadioGroup,
  Text,
  VStack,
} from "@chakra-ui/react";

import { ArrowRight, FileText, ShieldCheck } from "lucide-react";

import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import RegistrationLayout from "../../components/RegistrationLayout";

import {
  setNdaAccepted,
  setDataSharingAccepted,
  setNdaScrolledToEnd,
  setStep,
  setError,
} from "../../store/registrationSlice";

import { consentApi } from "../../api/consentApi";
import { candidateVisibilityApi } from "../../api/candidateVisibilityApi";

export default function NdaPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { ndaAccepted, ndaScrolledToEnd, dataSharingAccepted, error } =
    useSelector((s) => s.registration);

  const [ndaAgreement, setNdaAgreement] = useState(null);
  const [dataSharingAgreement, setDataSharingAgreement] = useState(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [agreementError, setAgreementError] = useState("");
  const [activeAgreement, setActiveAgreement] = useState(null);
  const [activeAgreementKind, setActiveAgreementKind] = useState(null);

  const [visibilityMode, setVisibilityMode] = useState("PRIVATE");
  const [visibilityLoading, setVisibilityLoading] = useState(true);
  const [visibilityError, setVisibilityError] = useState("");

  // Frontend-only WhatsApp preference.
  const [whatsappOptIn, setWhatsappOptIn] = useState(false);

  const ndaScrollRef = useRef(null);

  // --------------------------------------------------
  // Load published agreements
  // --------------------------------------------------

  useEffect(() => {
    let mounted = true;

    const loadAgreements = async () => {
      try {
        setLoading(true);
        setAgreementError("");

        const [ndaResponse, dataSharingResponse] = await Promise.all([
          consentApi.getAgreement("NDA"),
          consentApi.getAgreement("DATA_SHARING"),
        ]);

        if (mounted) {
          setNdaAgreement(ndaResponse.data);
          setDataSharingAgreement(dataSharingResponse.data);
        }
      } catch (err) {
        if (mounted) {
          setAgreementError(
            err?.response?.data?.message ||
              "Unable to load the published agreements. Please try again.",
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadAgreements();

    return () => {
      mounted = false;
    };
  }, []);

  // --------------------------------------------------
  // Load saved profile visibility preference
  // --------------------------------------------------

  useEffect(() => {
    let mounted = true;

    const loadVisibility = async () => {
      try {
        setVisibilityLoading(true);
        setVisibilityError("");

        const response = await candidateVisibilityApi.getMyVisibility();

        if (mounted) {
          setVisibilityMode(
            response.data?.visibilityMode === "OPEN" ? "OPEN" : "PRIVATE",
          );
        }
      } catch (err) {
        if (mounted) {
          setVisibilityError(
            err?.response?.data?.message ||
              "Unable to load your profile visibility preference. Please try again.",
          );
        }
      } finally {
        if (mounted) {
          setVisibilityLoading(false);
        }
      }
    };

    loadVisibility();

    return () => {
      mounted = false;
    };
  }, []);

  // --------------------------------------------------
  // Attach NDA scroll container
  // --------------------------------------------------

  const attachNdaScrollRef = useCallback(
    (element) => {
      ndaScrollRef.current = element;

      if (!element) {
        return;
      }

      element.scrollTop = 0;

      const reachedEndWithoutScrolling =
        element.scrollHeight <= element.clientHeight + 8;

      if (reachedEndWithoutScrolling) {
        dispatch(setNdaScrolledToEnd(true));
      }
    },
    [dispatch],
  );

  // --------------------------------------------------
  // Open NDA and reset reading/acceptance gate
  // --------------------------------------------------

  const handleReadNda = () => {
    dispatch(setNdaScrolledToEnd(false));
    dispatch(setNdaAccepted(false));

    setActiveAgreementKind("NDA");
    setActiveAgreement(ndaAgreement);
  };

  // --------------------------------------------------
  // Open data-sharing agreement
  // --------------------------------------------------

  const handleReadDataSharing = () => {
    setActiveAgreementKind("DATA_SHARING");
    setActiveAgreement(dataSharingAgreement);
  };

  // --------------------------------------------------
  // Close agreement drawer
  // --------------------------------------------------

  const handleCloseAgreement = () => {
    setActiveAgreement(null);
    setActiveAgreementKind(null);
  };

  // --------------------------------------------------
  // NDA scroll-to-end handler
  // --------------------------------------------------

  const handleNdaScroll = (event) => {
    const element = event.currentTarget;

    const reachedEnd =
      element.scrollTop + element.clientHeight >= element.scrollHeight - 8;

    if (reachedEnd) {
      dispatch(setNdaScrolledToEnd(true));
    }
  };

  // --------------------------------------------------
  // Submit consents and profile visibility preference
  // --------------------------------------------------

  const handleContinue = async () => {
    if (
      !ndaAccepted ||
      !dataSharingAccepted ||
      !ndaScrolledToEnd ||
      visibilityLoading ||
      visibilityError
    ) {
      return;
    }

    if (!ndaAgreement || !dataSharingAgreement) {
      return;
    }

    if (submitting) {
      return;
    }

    setSubmitting(true);
    dispatch(setError(null));

    try {
      // Record NDA acceptance.
      await consentApi.accept({
        documentType: "NDA",
        documentVersion: ndaAgreement.version,
        jurisdiction: "IN",
      });

      // Record data-sharing acceptance.
      await consentApi.accept({
        documentType: "DATA_SHARING",
        documentVersion: dataSharingAgreement.version,
        jurisdiction: "IN",
      });

      // Save candidate profile visibility preference.
      await candidateVisibilityApi.updateMyVisibility({
        visibilityMode,
      });

      // WhatsApp opt-in is intentionally not sent to the backend yet.
      // whatsappOptIn remains frontend-only until WhatsApp integration.

      dispatch(setStep("CONFIRMATION"));

      navigate("/register/confirmation", {
        replace: true,
      });
    } catch (err) {
      dispatch(
        setError(
          err?.response?.data?.message ||
            "Unable to record your consent and preferences. Please try again.",
        ),
      );
    } finally {
      setSubmitting(false);
    }
  };

  // --------------------------------------------------
  // Render
  // --------------------------------------------------

  return (
    <RegistrationLayout>
      <VStack align="stretch" spacing={7}>
        {/* Page heading */}

        <Box>
          <Text
            fontSize="xs"
            fontWeight="800"
            color="accent.600"
            letterSpacing="0.14em"
            mb={2}
          >
            CANDIDATE REGISTRATION
          </Text>

          <Heading
            fontFamily="heading"
            fontSize={{ base: "2xl", md: "3xl" }}
            fontWeight="500"
            color="brand.500"
          >
            Review your agreements
          </Heading>

          <Text mt={2} fontSize="sm" color="taupe.600" lineHeight="1.7">
            Please review and accept the Confidentiality Agreement and
            data-sharing consent before completing your registration.
          </Text>
        </Box>

        {/* Agreement loading error */}

        {agreementError && (
          <Alert status="error" borderRadius="5px">
            <AlertIcon />
            {agreementError}
          </Alert>
        )}

        {/* Consent submission error */}

        {error && (
          <Alert status="error" borderRadius="5px">
            <AlertIcon />
            {error}
          </Alert>
        )}

        {/* Agreement cards */}

        {loading ? (
          <Text color="taupe.600" fontSize="sm">
            Loading published agreements...
          </Text>
        ) : (
          <>
            <AgreementCard
              number="01"
              agreement={ndaAgreement}
              accepted={ndaAccepted}
              onAccept={(checked) => dispatch(setNdaAccepted(checked))}
              onRead={handleReadNda}
              checkboxDisabled={!ndaScrolledToEnd}
              checkboxText="I have read and agree to the Confidentiality Agreement."
              readStatus={
                ndaScrolledToEnd
                  ? "Agreement reviewed"
                  : "Read the full agreement to enable acceptance"
              }
            />

            <Divider borderColor="cream.300" />

            <AgreementCard
              number="02"
              agreement={dataSharingAgreement}
              accepted={dataSharingAccepted}
              onAccept={(checked) => dispatch(setDataSharingAccepted(checked))}
              onRead={handleReadDataSharing}
              checkboxText="I agree that Springboard may show my profile to verified employers as described, and share my name and contact details with an employer only when I apply or accept an introduction."
              detailText="Employers may see your profile information, including your experience, skills, city, years of experience and relevant career details, as described in the visibility option you choose. Your name and contact details are shared with an employer only when you apply or accept an introduction."
            />
          </>
        )}

        {/* Profile visibility selection */}

        <Box
          border="1px solid"
          borderColor="cream.300"
          borderRadius="6px"
          bg="white"
          p={{ base: 4, md: 5 }}
        >
          <Text
            fontSize="xs"
            fontWeight="800"
            color="accent.600"
            letterSpacing="0.12em"
          >
            PROFILE PREFERENCES
          </Text>

          <Heading
            as="h3"
            fontSize="lg"
            fontWeight="500"
            color="brand.500"
            mt={2}
          >
            Choose who can see your profile
          </Heading>

          <Text fontSize="sm" color="taupe.600" lineHeight="1.7" mt={2}>
            You control how your profile is presented to employers. You can
            change this preference later.
          </Text>

          {visibilityError && (
            <Alert status="error" borderRadius="5px" mt={4}>
              <AlertIcon />
              {visibilityError}
            </Alert>
          )}

          {visibilityLoading ? (
            <Text fontSize="sm" color="taupe.600" mt={4}>
              Loading your visibility preference...
            </Text>
          ) : (
            <RadioGroup
              value={visibilityMode}
              onChange={setVisibilityMode}
              mt={4}
            >
              <VStack align="stretch" spacing={4}>
                {/* Private visibility */}

                <Box
                  border="1px solid"
                  borderColor={
                    visibilityMode === "PRIVATE" ? "brand.400" : "cream.300"
                  }
                  borderRadius="5px"
                  bg={visibilityMode === "PRIVATE" ? "cream.50" : "white"}
                  p={4}
                >
                  <Radio value="PRIVATE" colorScheme="green" alignItems="start">
                    <Box>
                      <Text fontSize="sm" fontWeight="700" color="brand.500">
                        Keep me private (recommended)
                      </Text>

                      <Text
                        fontSize="sm"
                        color="taupe.600"
                        lineHeight="1.7"
                        mt={1}
                        whiteSpace="normal"
                      >
                        Employers can see your experience, skills and city, but
                        not your name, contact details or resume. If an employer
                        is interested, they can request an introduction. You
                        decide whether to proceed.
                      </Text>
                    </Box>
                  </Radio>
                </Box>

                {/* Open visibility */}

                <Box
                  border="1px solid"
                  borderColor={
                    visibilityMode === "OPEN" ? "brand.400" : "cream.300"
                  }
                  borderRadius="5px"
                  bg={visibilityMode === "OPEN" ? "cream.50" : "white"}
                  p={4}
                >
                  <Radio value="OPEN" colorScheme="green" alignItems="start">
                    <Box>
                      <Text fontSize="sm" fontWeight="700" color="brand.500">
                        Let employers see me
                      </Text>

                      <Text
                        fontSize="sm"
                        color="taupe.600"
                        lineHeight="1.7"
                        mt={1}
                        whiteSpace="normal"
                      >
                        Employers can see your name and resume straight away.
                        You will be notified whenever an employer views your
                        profile.
                      </Text>
                    </Box>
                  </Radio>
                </Box>
              </VStack>
            </RadioGroup>
          )}
        </Box>

        {/* Optional WhatsApp updates */}

        <Box
          border="1px solid"
          borderColor="cream.300"
          borderRadius="6px"
          bg="white"
          p={{ base: 4, md: 5 }}
        >
          <Text
            fontSize="xs"
            fontWeight="800"
            color="accent.600"
            letterSpacing="0.12em"
            mb={3}
          >
            OPTIONAL COMMUNICATION PREFERENCE
          </Text>

          <Checkbox
            colorScheme="green"
            isChecked={whatsappOptIn}
            onChange={(event) => setWhatsappOptIn(event.target.checked)}
            alignItems="start"
          >
            <Text fontSize="sm" color="taupe.700" lineHeight="1.7">
              Send me Springboard updates on WhatsApp, including employer
              requests, interviews, my profile status, and coaching and
              programme news.
            </Text>
          </Checkbox>

          <Text fontSize="xs" color="taupe.500" mt={2} ml={6}>
            This is optional. You can choose whether to receive these updates.
          </Text>
        </Box>

        {/* Full agreement drawer */}

        <Drawer
          isOpen={!!activeAgreement}
          placement="right"
          size="lg"
          onClose={handleCloseAgreement}
        >
          <DrawerOverlay />

          <DrawerContent>
            <DrawerCloseButton />

            <DrawerHeader borderBottomWidth="1px">
              {activeAgreement?.title}

              <Text fontSize="xs" color="taupe.500" fontWeight="normal" mt={1}>
                Version {activeAgreement?.version}
              </Text>
            </DrawerHeader>

            <DrawerBody py={6}>
              {activeAgreementKind === "NDA" && (
                <Text fontSize="xs" color="accent.600" fontWeight="600" mb={3}>
                  Please scroll to the end of the agreement to enable
                  acceptance.
                </Text>
              )}

              <Box
                ref={
                  activeAgreementKind === "NDA" ? attachNdaScrollRef : undefined
                }
                maxH="65vh"
                overflowY="auto"
                onScroll={
                  activeAgreementKind === "NDA" ? handleNdaScroll : undefined
                }
                border="1px solid"
                borderColor="cream.300"
                borderRadius="5px"
                p={4}
              >
                <Text
                  fontSize="sm"
                  lineHeight="1.9"
                  whiteSpace="pre-wrap"
                  color="taupe.700"
                >
                  {activeAgreement?.fullText}
                </Text>
              </Box>

              {activeAgreementKind === "NDA" && (
                <Text
                  fontSize="xs"
                  color={ndaScrolledToEnd ? "green.600" : "taupe.500"}
                  mt={3}
                  fontWeight="600"
                >
                  {ndaScrolledToEnd
                    ? "You have reached the end of the agreement."
                    : "Scroll down to the end before accepting."}
                </Text>
              )}
            </DrawerBody>
          </DrawerContent>
        </Drawer>

        {/* Consent information */}

        <Box
          border="1px solid"
          borderColor="cream.300"
          borderRadius="5px"
          bg="cream.50"
          p={4}
        >
          <HStack spacing={2} mb={2}>
            <ShieldCheck size={17} color="green" />

            <Text fontSize="sm" fontWeight="700" color="brand.500">
              Consent and confidentiality
            </Text>
          </HStack>

          <Text fontSize="xs" color="taupe.600" lineHeight="1.7">
            Your Confidentiality Agreement and data-sharing consent are recorded
            independently against their respective published agreement versions.
            Your profile visibility preference is saved separately.
          </Text>
        </Box>

        {/* Continue button */}

        <Button
          width="100%"
          size="lg"
          height="54px"
          borderRadius="4px"
          color="white"
          bg="brand.500"
          rightIcon={<ArrowRight size={18} />}
          isLoading={submitting}
          loadingText="Recording consent..."
          isDisabled={
            loading ||
            !!agreementError ||
            !ndaAgreement ||
            !dataSharingAgreement ||
            !ndaAccepted ||
            !dataSharingAccepted ||
            !ndaScrolledToEnd ||
            visibilityLoading ||
            !!visibilityError ||
            submitting
          }
          onClick={handleContinue}
          _hover={{ bg: "brand.600" }}
        >
          Continue to Confirmation
        </Button>
      </VStack>
    </RegistrationLayout>
  );
}

// ==================================================
// Reusable Agreement Card
// ==================================================

function AgreementCard({
  number,
  agreement,
  accepted,
  onAccept,
  onRead,
  checkboxText,
  checkboxDisabled = false,
  readStatus,
  detailText,
}) {
  return (
    <Box
      border="1px solid"
      borderColor="cream.300"
      borderRadius="6px"
      bg="white"
      p={{ base: 4, md: 5 }}
    >
      <HStack align="start" spacing={3}>
        <Box
          w="36px"
          h="36px"
          flexShrink={0}
          display="flex"
          alignItems="center"
          justifyContent="center"
          bg="cream.100"
          border="1px solid"
          borderColor="cream.300"
          borderRadius="4px"
        >
          <FileText size={17} />
        </Box>

        <Box flex="1">
          <Text
            fontSize="xs"
            fontWeight="800"
            color="accent.600"
            letterSpacing="0.12em"
          >
            AGREEMENT {number}
          </Text>

          <Heading
            as="h3"
            fontSize="lg"
            fontWeight="500"
            color="brand.500"
            mt={1}
          >
            {agreement?.title}
          </Heading>

          <Text fontSize="xs" color="taupe.500" mt={1}>
            Version {agreement?.version}
          </Text>
        </Box>
      </HStack>

      {/* Plain-language summary */}

      <Text
        mt={4}
        fontSize="sm"
        color="taupe.700"
        lineHeight="1.8"
        whiteSpace="pre-wrap"
      >
        {agreement?.summary}
      </Text>

      {/* Additional explanation */}

      {detailText && (
        <Box mt={3} p={3} bg="cream.50" borderRadius="4px">
          <Text fontSize="xs" fontWeight="700" color="brand.500" mb={1}>
            What employers can see
          </Text>

          <Text fontSize="sm" color="taupe.700" lineHeight="1.7">
            {detailText}
          </Text>
        </Box>
      )}

      {/* Read agreement */}

      <Button
        mt={4}
        size="sm"
        variant="outline"
        borderRadius="4px"
        onClick={onRead}
        isDisabled={!agreement}
      >
        Read full agreement
      </Button>

      {readStatus && (
        <Text fontSize="xs" color="taupe.500" mt={2}>
          {readStatus}
        </Text>
      )}

      <Divider my={4} borderColor="cream.300" />

      {/* Acceptance checkbox */}

      <Checkbox
        colorScheme="green"
        isChecked={accepted}
        isDisabled={checkboxDisabled}
        onChange={(event) => onAccept(event.target.checked)}
        alignItems="start"
      >
        <Text fontSize="sm" color="charcoal.700" lineHeight="1.7">
          {checkboxText}
        </Text>
      </Checkbox>
    </Box>
  );
}
