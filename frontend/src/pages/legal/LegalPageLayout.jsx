import React from "react";
import {
  Box,
  Button,
  Container,
  Heading,
  HStack,
  Text,
  VStack,
} from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";

import BrandMark from "../../components/brand/BrandMark";
import BrandWordmark from "../../components/brand/BrandWordmark";

export default function LegalPageLayout({ eyebrow, title, children }) {
  const navigate = useNavigate();

  return (
    <Box minH="100vh" bg="cream.100" color="charcoal.800">
      <Box
        bg="rgba(254,253,252,0.96)"
        borderBottom="1px solid"
        borderColor="cream.300"
      >
        <Container maxW="1120px" py={4} px={{ base: 5, md: 8 }}>
          <HStack justify="space-between">
            <HStack spacing={3} cursor="pointer" onClick={() => navigate("/")}>
              <BrandMark />
              <BrandWordmark />
            </HStack>
            <Button
              size="sm"
              variant="outlineGold"
              borderRadius="4px"
              onClick={() => navigate("/")}
            >
              Back to home
            </Button>
          </HStack>
        </Container>
      </Box>

      <Container maxW="900px" py={{ base: 12, md: 20 }} px={{ base: 5, md: 8 }}>
        <VStack align="stretch" spacing={7}>
          <Box>
            <Text textStyle="overline" color="accent.600" mb={4}>
              {eyebrow}
            </Text>
            <Heading
              as="h1"
              fontFamily="heading"
              fontSize={{ base: "3xl", md: "5xl" }}
              fontWeight="500"
              color="brand.500"
              letterSpacing="-0.035em"
            >
              {title}
            </Heading>
            <Box mt={6} w="60px" h="3px" bg="accent.500" />
          </Box>

          <Box
            bg="white"
            border="1px solid"
            borderColor="cream.300"
            borderRadius="6px"
            p={{ base: 5, md: 8 }}
            boxShadow="0 6px 24px rgba(46, 42, 40, 0.045)"
          >
            {children}
          </Box>

          <Text fontSize="xs" color="taupe.500" lineHeight="1.7">
            Springboard Talent Partners
          </Text>
        </VStack>
      </Container>
    </Box>
  );
}
