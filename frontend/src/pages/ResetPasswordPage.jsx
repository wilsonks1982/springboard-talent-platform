import React, { useState } from "react";
import { Alert, AlertIcon, Box, Button, Container, FormControl, FormLabel, Heading, Input, InputGroup, InputRightElement, IconButton, Link, Text, VStack } from "@chakra-ui/react";
import { Eye, EyeOff } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { authApi } from "../api/authApi";

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    if (!token) { setError("This password reset link is missing or invalid. Request a new link."); return; }
    if (password.length < 8 || password.length > 100 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      setError("Use 8–100 characters, including at least one letter and one number."); return;
    }
    if (password !== confirmPassword) { setError("Passwords do not match."); return; }
    setLoading(true);
    try {
      const response = await authApi.resetPassword({ token, password, confirmPassword });
      setSuccess(response.data?.message || "Your password has been reset successfully.");
    } catch (e) {
      setError(e.response?.data?.message || "This password reset link is invalid or has expired.");
    } finally { setLoading(false); }
  };

  return (
    <Box minH="100vh" bg="cream.100" py={{ base: 12, md: 20 }}>
      <Container maxW="lg">
        <Box bg="white" border="1px solid" borderColor="cream.400" borderRadius="8px" boxShadow="0 18px 55px rgba(46,42,40,0.08)" p={{ base: 6, md: 10 }}>
          <VStack align="stretch" spacing={6}>
            <Box>
              <Text textStyle="overline" color="accent.600" mb={3}>Account security</Text>
              <Heading fontFamily="heading" fontWeight="500" color="brand.500">Create a new password</Heading>
              <Text mt={3} fontSize="14px" color="taupe.600">Choose a new password for your Springboard Talent account.</Text>
            </Box>
            {error && <Alert status="error" borderRadius="5px"><AlertIcon /><Text fontSize="13px">{error}</Text></Alert>}
            {success && <Alert status="success" borderRadius="5px"><AlertIcon /><Text fontSize="13px">{success}</Text></Alert>}
            {!success && <Box as="form" onSubmit={submit}><VStack align="stretch" spacing={4}>
              <FormControl isRequired><FormLabel>New password</FormLabel><InputGroup><Input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" /><InputRightElement><IconButton aria-label={showPassword ? "Hide password" : "Show password"} variant="ghost" size="sm" icon={showPassword ? <EyeOff size={16} /> : <Eye size={16} />} onClick={() => setShowPassword(v => !v)} /></InputRightElement></InputGroup></FormControl>
              <FormControl isRequired><FormLabel>Confirm new password</FormLabel><InputGroup><Input type={showConfirm ? "text" : "password"} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} autoComplete="new-password" /><InputRightElement><IconButton aria-label={showConfirm ? "Hide password" : "Show password"} variant="ghost" size="sm" icon={showConfirm ? <EyeOff size={16} /> : <Eye size={16} />} onClick={() => setShowConfirm(v => !v)} /></InputRightElement></InputGroup></FormControl>
              <Text fontSize="12px" color="taupe.500">Use 8–100 characters with at least one letter and one number. Avoid common passwords.</Text>
              <Button type="submit" variant="solid" size="lg" isLoading={loading} loadingText="Updating password">Reset password</Button>
            </VStack></Box>}
            <Text textAlign="center" fontSize="13px" color="taupe.600"><Link color="brand.500" fontWeight="700" onClick={() => navigate("/login")}>Back to sign in</Link></Text>
          </VStack>
        </Box>
      </Container>
    </Box>
  );
}
