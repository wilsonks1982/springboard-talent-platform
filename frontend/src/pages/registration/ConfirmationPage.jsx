import React from "react";
import {
  Box,
  Button,
  Badge,
  Divider,
  Heading,
  HStack,
  Icon,
  SimpleGrid,
  Text,
  VStack,
} from "@chakra-ui/react";

import {
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Calendar,
  Clock,
  ShieldCheck,
  UserRound,
  Target,
  Users,
} from "lucide-react";

import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import RegistrationLayout from "../../components/RegistrationLayout";
import { setStep } from "../../store/registrationSlice";

export default function ConfirmationPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { account } = useSelector((s) => s.registration);

  const goToLogin = () => {
    dispatch(setStep("WELCOME"));
    navigate("/login", { replace: true });
  };

  const getGreeting = () => {
    const hour = new Date().getHours();

    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";

    return "Good evening";
  };

  return (
    <RegistrationLayout>
      <VStack align="stretch" spacing={{ base: 6, md: 8 }}>
        {/* SUCCESS HEADER */}

        <Box textAlign="center" pt={3}>
          <Box
            mx="auto"
            mb={5}
            w="76px"
            h="76px"
            borderRadius="full"
            bg="accent.50"
            border="1px solid"
            borderColor="accent.200"
            display="flex"
            alignItems="center"
            justifyContent="center"
          >
            <Box
              w="58px"
              h="58px"
              borderRadius="full"
              bg="white"
              display="flex"
              alignItems="center"
              justifyContent="center"
            >
              <Icon
                as={CheckCircle2}
                boxSize="30px"
                color="accent.600"
                strokeWidth={1.8}
              />
            </Box>
          </Box>

          <Badge
            bg="accent.50"
            color="accent.700"
            border="1px solid"
            borderColor="accent.200"
            borderRadius="full"
            px={3}
            py={1}
            fontSize="10px"
            fontWeight="800"
            letterSpacing="0.12em"
          >
            REGISTRATION COMPLETE
          </Badge>

          <Heading
            fontFamily="heading"
            fontSize={{ base: "2xl", md: "3xl" }}
            fontWeight="500"
            color="brand.500"
            mt={4}
            letterSpacing="-0.02em"
          >
            {getGreeting()}, {account.fullName?.split(" ")[0] || "there"}!
          </Heading>

          <Text
            fontSize={{ base: "sm", md: "md" }}
            color="taupe.600"
            mt={3}
            lineHeight="1.8"
          >
            Welcome to Springboard Talent. Your account has been successfully
            created.
          </Text>

          <Text
            fontSize="sm"
            color="taupe.500"
            mt={2}
            maxW="540px"
            mx="auto"
            lineHeight="1.8"
          >
            You're one step closer to building your professional presence and
            discovering new career opportunities.
          </Text>
        </Box>

        {/* REGISTRATION SUMMARY */}

        <Box
          bg="white"
          border="1px solid"
          borderColor="cream.300"
          borderRadius="6px"
          boxShadow="0 6px 24px rgba(46, 42, 40, 0.045)"
          overflow="hidden"
        >
          <Box p={{ base: 5, md: 6 }}>
            <HStack spacing={3} mb={5}>
              <Box
                w="38px"
                h="38px"
                borderRadius="4px"
                bg="cream.100"
                border="1px solid"
                borderColor="cream.300"
                display="flex"
                alignItems="center"
                justifyContent="center"
              >
                <Icon as={ShieldCheck} boxSize="18px" color="brand.500" />
              </Box>

              <Box>
                <Heading
                  fontFamily="heading"
                  fontSize="lg"
                  fontWeight="500"
                  color="brand.500"
                >
                  Registration summary
                </Heading>

                <Text fontSize="xs" color="taupe.500" mt={1}>
                  Your account setup is complete.
                </Text>
              </Box>
            </HStack>

            <Divider borderColor="cream.300" />

            <VStack align="stretch" spacing={0}>
              <SummaryItem
                title="Account Created"
                detail={account.email || "Account details saved"}
              />

              <SummaryItem
                title="Registration Details"
                detail="Your account information has been saved"
              />

              <SummaryItem
                title="Agreements Accepted"
                detail="Candidate NDA and Privacy Policy"
                last
              />
            </VStack>
          </Box>
        </Box>

        {/* NEXT STEPS */}

        <Box
          bg="cream.50"
          border="1px solid"
          borderColor="cream.300"
          borderRadius="6px"
          p={{ base: 5, md: 6 }}
        >
          <HStack spacing={3} mb={5}>
            <Box
              w="38px"
              h="38px"
              borderRadius="4px"
              bg="white"
              border="1px solid"
              borderColor="cream.300"
              display="flex"
              alignItems="center"
              justifyContent="center"
            >
              <Icon as={Sparkles} boxSize="18px" color="accent.600" />
            </Box>

            <Box>
              <Heading
                fontFamily="heading"
                fontSize="lg"
                fontWeight="500"
                color="brand.500"
              >
                Your journey starts here
              </Heading>

              <Text fontSize="xs" color="taupe.500" mt={1}>
                Here's what you can do next.
              </Text>
            </Box>
          </HStack>

          <VStack align="stretch" spacing={3}>
            <NextStep
              icon={UserRound}
              title="Build Your Profile"
              description="Add your experience, education, skills and career goals."
            />

            <NextStep
              icon={Target}
              title="Showcase Your Skills"
              description="Complete skill assessments and demonstrate your strengths."
            />

            <NextStep
              icon={Users}
              title="Connect with a Coach"
              description="Get guidance to help you move forward in your career."
            />
          </VStack>
        </Box>

        {/* ACCOUNT DETAILS */}

        <SimpleGrid columns={{ base: 1, sm: 2 }} spacing={4}>
          <InfoCard
            icon={Calendar}
            label="Registration Status"
            value="Completed"
          />

          <InfoCard
            icon={Clock}
            label="Next Step"
            value="Sign in to continue"
          />
        </SimpleGrid>

        {/* PRIMARY ACTION */}

        <Box pt={1}>
          <Button
            width="100%"
            size="lg"
            height="54px"
            rightIcon={<ArrowRight size={18} />}
            onClick={goToLogin}
            borderRadius="4px"
            fontWeight="700"
            color="white"
            bg="brand.500"
            _hover={{
              bg: "brand.600",
              transform: "translateY(-1px)",
              boxShadow: "0 8px 20px rgba(96, 18, 48, 0.18)",
            }}
            _active={{
              transform: "scale(0.99)",
            }}
            transition="all 0.2s ease"
          >
            Sign In to Your Account
          </Button>
        </Box>

        {/* FOOTER */}

        <Box
          textAlign="center"
          py={4}
          borderTop="1px solid"
          borderColor="cream.300"
        >
          <HStack justify="center" spacing={2}>
            <Icon as={Sparkles} boxSize="14px" color="accent.600" />

            <Text fontSize="sm" fontWeight="700" color="brand.500">
              Welcome to Springboard Talent!
            </Text>
          </HStack>

          <Text fontSize="xs" color="taupe.500" mt={2}>
            Your journey to career transformation starts here.
          </Text>
        </Box>
      </VStack>
    </RegistrationLayout>
  );
}

function SummaryItem({ title, detail, last }) {
  return (
    <HStack
      py={4}
      spacing={3}
      borderBottom={last ? "none" : "1px solid"}
      borderColor="cream.200"
    >
      <Icon
        as={CheckCircle2}
        boxSize="17px"
        color="accent.600"
        flexShrink={0}
      />

      <Box flex="1" minW={0}>
        <Text fontSize="sm" fontWeight="700" color="brand.500">
          {title}
        </Text>

        <Text fontSize="xs" color="taupe.500" mt={1}>
          {detail}
        </Text>
      </Box>

      <Badge
        bg="accent.50"
        color="accent.700"
        border="1px solid"
        borderColor="accent.200"
        borderRadius="full"
        px={2.5}
        py={1}
        fontSize="9px"
        fontWeight="800"
      >
        DONE
      </Badge>
    </HStack>
  );
}

function NextStep({ icon, title, description }) {
  return (
    <HStack
      align="center"
      spacing={3}
      p={3}
      bg="white"
      border="1px solid"
      borderColor="cream.300"
      borderRadius="4px"
    >
      <Box
        w="36px"
        h="36px"
        flexShrink={0}
        borderRadius="4px"
        bg="cream.100"
        display="flex"
        alignItems="center"
        justifyContent="center"
      >
        <Icon as={icon} boxSize="17px" color="brand.500" />
      </Box>

      <Box minW={0}>
        <Text fontSize="sm" fontWeight="700" color="brand.500">
          {title}
        </Text>

        <Text fontSize="xs" color="taupe.500" mt={1} lineHeight="1.6">
          {description}
        </Text>
      </Box>
    </HStack>
  );
}

function InfoCard({ icon, label, value }) {
  return (
    <Box
      bg="white"
      p={5}
      border="1px solid"
      borderColor="cream.300"
      borderRadius="6px"
      textAlign="center"
    >
      <Icon as={icon} boxSize="19px" color="accent.600" mb={3} />

      <Text fontSize="xs" color="taupe.500">
        {label}
      </Text>

      <Text
        fontFamily="heading"
        fontSize="md"
        fontWeight="500"
        color="brand.500"
        mt={1}
      >
        {value}
      </Text>
    </Box>
  );
}
