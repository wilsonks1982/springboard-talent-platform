import React, { useState } from "react";
import {
  Alert,
  AlertIcon,
  Box,
  Button,
  Center,
  FormControl,
  FormLabel,
  Heading,
  HStack,
  Input,
  Text,
  VStack,
  useToast,
} from "@chakra-ui/react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import RegistrationLayout from "../../components/RegistrationLayout";
import { authApi } from "../../api/authApi";
import { setStep, setError } from "../../store/registrationSlice";

export default function WhatsAppVerificationPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast = useToast();

  const { account } = useSelector((state) => state.registration);

  const [code, setCode] = useState("");
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setLocalError] = useState("");

  const whatsappPhone = account?.whatsappPhone;

  const handleSendCode = async () => {
    setSending(true);
    setLocalError("");

    try {
      await authApi.sendWhatsAppOtp();
      setSent(true);

      toast({
        title: "WhatsApp code sent",
        description: "Check your WhatsApp messages for the verification code.",
        status: "success",
        duration: 4000,
        isClosable: true,
      });
    } catch (requestError) {
      setLocalError(
        requestError.response?.data?.message ||
          "Unable to send the WhatsApp verification code.",
      );
    } finally {
      setSending(false);
    }
  };

  const handleVerify = async (event) => {
    event.preventDefault();

    if (!/^\d{6}$/.test(code)) {
      setLocalError("Enter the 6-digit verification code.");
      return;
    }

    setVerifying(true);
    setLocalError("");

    try {
      await authApi.verifyWhatsAppOtp({ code });

      dispatch(setStep("NDA"));
      dispatch(setError(null));

      toast({
        title: "WhatsApp number verified",
        status: "success",
        duration: 3000,
        isClosable: true,
      });

      navigate("/register/nda", { replace: true });
    } catch (requestError) {
      setLocalError(
        requestError.response?.data?.message ||
          "Unable to verify the code. Please check it and try again.",
      );
    } finally {
      setVerifying(false);
    }
  };

  const handleSkip = () => {
    dispatch(setStep("NDA"));
    navigate("/register/nda", { replace: true });
  };

  return (
    <RegistrationLayout>
      <Center minH="65vh" px={4} py={10}>
        <Box
          w="100%"
          maxW="480px"
          bg="white"
          borderWidth="1px"
          borderColor="gray.200"
          borderRadius="2xl"
          boxShadow="lg"
          p={{ base: 6, md: 8 }}
        >
          <VStack align="stretch" spacing={5}>
            <VStack align="start" spacing={2}>
              <Heading size="lg">Verify your WhatsApp number</Heading>

              <Text color="gray.600">
                We will send a six-digit verification code to:
              </Text>

              <Text fontWeight="700">
                {whatsappPhone || "Your registered WhatsApp number"}
              </Text>

              <Text fontSize="sm" color="gray.500">
                Your WhatsApp number is optional. You can skip verification and
                continue registration.
              </Text>
            </VStack>

            {error && (
              <Alert status="error" borderRadius="md">
                <AlertIcon />
                {error}
              </Alert>
            )}

            {!sent ? (
              <Button
                colorScheme="green"
                size="lg"
                onClick={handleSendCode}
                isLoading={sending}
                isDisabled={!whatsappPhone}
              >
                Send WhatsApp verification code
              </Button>
            ) : (
              <Box as="form" onSubmit={handleVerify}>
                <VStack align="stretch" spacing={4}>
                  <Alert status="success" borderRadius="md">
                    <AlertIcon />
                    Verification code sent. It expires in 10 minutes.
                  </Alert>

                  <FormControl isRequired>
                    <FormLabel>Verification code</FormLabel>
                    <Input
                      value={code}
                      onChange={(event) =>
                        setCode(
                          event.target.value.replace(/\D/g, "").slice(0, 6),
                        )
                      }
                      placeholder="Enter 6-digit code"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      textAlign="center"
                      letterSpacing="0.35em"
                      fontSize="2xl"
                    />
                  </FormControl>

                  <Button
                    type="submit"
                    colorScheme="green"
                    size="lg"
                    isLoading={verifying}
                    isDisabled={code.length !== 6}
                  >
                    Verify WhatsApp number
                  </Button>

                  <Button
                    variant="link"
                    onClick={handleSendCode}
                    isLoading={sending}
                    isDisabled={sending}
                  >
                    Resend verification code
                  </Button>
                </VStack>
              </Box>
            )}

            <HStack justify="center">
              <Button variant="ghost" onClick={handleSkip}>
                Skip for now
              </Button>
            </HStack>
          </VStack>
        </Box>
      </Center>
    </RegistrationLayout>
  );
}
