import React, { useEffect, useState } from "react";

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
  Text,
  VStack,
} from "@chakra-ui/react";

import { ArrowRight, FileText, ShieldCheck } from "lucide-react";

import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import RegistrationLayout from "../../components/RegistrationLayout";

import {
  acceptNda,
  acceptPrivacy,
  setNdaAccepted,
  setPrivacyAccepted,
  setStep,
  setError,
} from "../../store/registrationSlice";

import { consentApi } from "../../api/consentApi";

export default function NdaPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { ndaAccepted, privacyAccepted, error } = useSelector(
    (s) => s.registration,
  );

  const [ndaAgreement, setNdaAgreement] = useState(null);
  const [privacyAgreement, setPrivacyAgreement] = useState(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [agreementError, setAgreementError] = useState("");

  const [activeAgreement, setActiveAgreement] = useState(null);

  useEffect(() => {
    let mounted = true;

    const loadAgreements = async () => {
      try {
        setLoading(true);
        setAgreementError("");

        const [ndaResponse, privacyResponse] = await Promise.all([
          consentApi.getAgreement("NDA"),
          consentApi.getAgreement("PRIVACY_POLICY"),
        ]);

        if (mounted) {
          setNdaAgreement(ndaResponse.data);
          setPrivacyAgreement(privacyResponse.data);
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

  const handleContinue = async () => {
    if (!ndaAccepted || !privacyAccepted) {
      return;
    }

    if (!ndaAgreement || !privacyAgreement) {
      return;
    }

    setSubmitting(true);
    dispatch(setError(null));

    try {
      await Promise.all([
        consentApi.accept({
          documentType: "NDA",
          documentVersion: ndaAgreement.version,
          jurisdiction: "IN",
        }),

        consentApi.accept({
          documentType: "PRIVACY_POLICY",
          documentVersion: privacyAgreement.version,
          jurisdiction: "IN",
        }),
      ]);

      dispatch(setStep("CONFIRMATION"));

      navigate("/register/confirmation", {
        replace: true,
      });
    } catch (err) {
      dispatch(
        setError(
          err?.response?.data?.message ||
            "Unable to record your consent. Please try again.",
        ),
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <RegistrationLayout>
      <VStack align="stretch" spacing={7}>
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
            Please review and accept both agreements before completing your
            registration.
          </Text>
        </Box>

        {agreementError && (
          <Alert status="error" borderRadius="5px">
            <AlertIcon />
            {agreementError}
          </Alert>
        )}

        {error && (
          <Alert status="error" borderRadius="5px">
            <AlertIcon />
            {error}
          </Alert>
        )}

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
              onRead={() => setActiveAgreement(ndaAgreement)}
              checkboxText="I have read and agree to the Candidate Non-Disclosure Agreement."
            />

            <Divider borderColor="cream.300" />

            <AgreementCard
              number="02"
              agreement={privacyAgreement}
              accepted={privacyAccepted}
              onAccept={(checked) => dispatch(setPrivacyAccepted(checked))}
              onRead={() => setActiveAgreement(privacyAgreement)}
              checkboxText="I agree to the Privacy Policy and its data-sharing terms."
            />
          </>
        )}

        <Drawer
          isOpen={!!activeAgreement}
          placement="right"
          size="lg"
          onClose={() => setActiveAgreement(null)}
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
              <Text
                fontSize="sm"
                lineHeight="1.9"
                whiteSpace="pre-wrap"
                color="taupe.700"
              >
                {activeAgreement?.fullText}
              </Text>
            </DrawerBody>
          </DrawerContent>
        </Drawer>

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
            Your NDA acceptance and privacy/data-sharing consent are recorded
            independently against their respective published agreement versions.
          </Text>
        </Box>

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
            !privacyAgreement ||
            !ndaAccepted ||
            !privacyAccepted ||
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

function AgreementCard({
  number,
  agreement,
  accepted,
  onAccept,
  onRead,
  checkboxText,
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

      <Text
        mt={4}
        fontSize="sm"
        color="taupe.700"
        lineHeight="1.8"
        whiteSpace="pre-wrap"
      >
        {agreement?.summary}
      </Text>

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

      <Divider my={4} borderColor="cream.300" />

      <Checkbox
        colorScheme="green"
        isChecked={accepted}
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
