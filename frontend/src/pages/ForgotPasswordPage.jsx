import React, { useState } from "react";
import {
  Alert,
  AlertIcon,
  Box,
  Button,
  Container,
  FormControl,
  FormLabel,
  Heading,
  Input,
  Link,
  Text,
  VStack,
} from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import { authApi } from "../api/authApi";

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }
    setLoading(true);
    try {
      const response = await authApi.requestPasswordReset({
        email: email.trim(),
      });
      setMessage(
        response.data?.message ||
          "If an account exists for that email address, a password reset link has been sent.",
      );
    } catch (e) {
      setError(
        e.response?.data?.message ||
          "We could not process your request. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box minH="100vh" bg="cream.100" py={{ base: 12, md: 20 }}>
      <Container maxW="lg">
        <Box
          bg="white"
          border="1px solid"
          borderColor="cream.400"
          borderRadius="8px"
          boxShadow="0 18px 55px rgba(46,42,40,0.08)"
          p={{ base: 6, md: 10 }}
        >
          <VStack align="stretch" spacing={6}>
            <Box>
              <Text textStyle="overline" color="accent.600" mb={3}>
                Account security
              </Text>
              <Heading fontFamily="heading" fontWeight="500" color="brand.500">
                Forgot your password?
              </Heading>
              <Text mt={3} fontSize="14px" color="taupe.600" lineHeight="1.7">
                Enter the email address associated with your Springboard Talent
                account. If it exists, we'll send you a password reset link.
              </Text>
            </Box>
            {message && (
              <Alert status="success" borderRadius="5px">
                <AlertIcon />
                <Text fontSize="13px">{message}</Text>
              </Alert>
            )}
            {error && (
              <Alert status="error" borderRadius="5px">
                <AlertIcon />
                <Text fontSize="13px">{error}</Text>
              </Alert>
            )}
            <Box as="form" onSubmit={submit}>
              <VStack align="stretch" spacing={4}>
                <FormControl isRequired>
                  <FormLabel>Email address</FormLabel>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                  />
                </FormControl>
                <Button
                  type="submit"
                  variant="solid"
                  size="lg"
                  isLoading={loading}
                  loadingText="Sending request"
                >
                  Send reset link
                </Button>
              </VStack>
            </Box>
            <Text textAlign="center" fontSize="13px" color="taupe.600">
              <Link
                color="brand.500"
                fontWeight="700"
                onClick={() => navigate("/login")}
              >
                Back to sign in
              </Link>
            </Text>
          </VStack>
        </Box>
      </Container>
    </Box>
  );
}
