import React, { useEffect, useState } from "react";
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
  Spinner,
  Text,
  VStack,
  useToast,
} from "@chakra-ui/react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import RegistrationLayout from "../../components/RegistrationLayout";
import { authApi } from "../../api/authApi";
import { setAuth } from "../../store/authSlice";
import { setStep, setError } from "../../store/registrationSlice";

const RESEND_SECONDS = 60;

export default function EmailVerificationPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast = useToast();
  const { accessToken, user } = useSelector((state) => state.auth);
  const registration = useSelector((state) => state.registration);

  const [code, setCode] = useState("");
  const [secondsRemaining, setSecondsRemaining] = useState(RESEND_SECONDS);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setLocalError] = useState("");
  const [notice, setNotice] = useState(
    "We sent a 6-digit code to your registered email address.",
  );

  useEffect(() => {
    if (secondsRemaining <= 0) return undefined;
    const timer = window.setTimeout(
      () => setSecondsRemaining((current) => Math.max(0, current - 1)),
      1000,
    );
    return () => window.clearTimeout(timer);
  }, [secondsRemaining]);

  const email = user?.email || registration.account?.email;

  const handleVerify = async (event) => {
    event.preventDefault();
    if (!/^\d{6}$/.test(code)) {
      setLocalError("Enter the 6-digit verification code.");
      return;
    }

    setVerifying(true);
    setLocalError("");
    try {
      if (!accessToken) {
        throw new Error(
          "Your verification session has expired. Please register or sign in again.",
        );
      }

      const response = await authApi.verifyEmail({ code }, accessToken);
      const session = response.data;

      if (!session?.accessToken || !session?.userResponse) {
        throw new Error(
          "The verification response did not contain an authenticated session. Please contact support.",
        );
      }

      dispatch(
        setAuth({
          accessToken: session.accessToken,
          user: session.userResponse,
        }),
      );
      dispatch(setError(null));

      // const whatsappPhone = registration.account?.whatsappPhone;

      // if (whatsappPhone) {
      //   dispatch(setStep("WHATSAPP_VERIFICATION"));
      //   navigate("/register/whatsapp-verification", { replace: true });
      // } else {
      //   dispatch(setStep("NDA"));
      //   navigate("/register/nda", { replace: true });
      // }

      dispatch(setStep("NDA"));
      navigate("/register/nda", { replace: true });
    } catch (requestError) {
      setLocalError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Unable to verify your email. Check the code and try again.",
      );
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    setLocalError("");
    try {
      if (!accessToken) {
        throw new Error(
          "Your verification session has expired. Please register or sign in again.",
        );
      }
      const response = await authApi.resendEmail(accessToken);
      setSecondsRemaining(RESEND_SECONDS);
      setCode("");
      setNotice(
        response.data?.message || "A new verification code has been sent.",
      );
      toast({
        title: "Verification code sent",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
    } catch (requestError) {
      setLocalError(
        requestError.response?.data?.message ||
          "Unable to resend the code. Please wait before trying again.",
      );
    } finally {
      setResending(false);
    }
  };

  return (
    <RegistrationLayout>
      <Center minH="65vh" px={4} py={10}>
        <Box
          as="form"
          onSubmit={handleVerify}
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
              <Heading size="lg">Verify your email</Heading>
              <Text color="gray.600">
                Enter the 6-digit code we sent
                {email ? ` to ${email}` : " to your registered email address"}.
              </Text>
              <Text fontSize="sm" color="gray.500">
                The code expires 20 minutes after it is issued.
              </Text>
            </VStack>

            {notice && (
              <Alert status="info" borderRadius="md">
                <AlertIcon />
                {notice}
              </Alert>
            )}
            {error && (
              <Alert status="error" borderRadius="md">
                <AlertIcon />
                {error}
              </Alert>
            )}

            <FormControl isRequired>
              <FormLabel>Verification code</FormLabel>
              <Input
                value={code}
                onChange={(event) =>
                  setCode(event.target.value.replace(/\D/g, "").slice(0, 6))
                }
                placeholder="Enter 6-digit code"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                textAlign="center"
                letterSpacing="0.35em"
                fontSize="2xl"
                size="lg"
              />
            </FormControl>

            <Button
              type="submit"
              colorScheme="blue"
              size="lg"
              isLoading={verifying}
              isDisabled={code.length !== 6}
            >
              Verify email
            </Button>

            <HStack justify="center" spacing={1} wrap="wrap">
              <Text fontSize="sm" color="gray.600">
                Didn't receive the code?
              </Text>
              <Button
                variant="link"
                colorScheme="blue"
                onClick={handleResend}
                isLoading={resending}
                isDisabled={secondsRemaining > 0 || resending}
              >
                {secondsRemaining > 0
                  ? `Resend in ${secondsRemaining}s`
                  : "Resend code"}
              </Button>
            </HStack>
          </VStack>
        </Box>
      </Center>
    </RegistrationLayout>
  );
}
