import React, { useEffect, useMemo, useState } from "react";
import { Center, Spinner } from "@chakra-ui/react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { authApi } from "../api/authApi";
import { hydrateStatus } from "../store/registrationSlice";

const VERIFICATION_PATH = "/register/verification";

const routeStep = {
  "/register/welcome": "WELCOME",
  "/register/onboarding": "ONBOARDING",
  [VERIFICATION_PATH]: "VERIFICATION",
  "/register/nda": "NDA",
  "/register/confirmation": "CONFIRMATION",
};

const order = ["WELCOME", "ONBOARDING", "VERIFICATION", "NDA", "CONFIRMATION"];

const pathFor = (step) =>
  ({
    WELCOME: "/register/welcome",
    ONBOARDING: "/register/onboarding",
    VERIFICATION: VERIFICATION_PATH,
    NDA: "/register/nda",
    CONFIRMATION: "/register/confirmation",
  })[step] || "/register/welcome";

function isPendingVerificationToken(token) {
  if (!token) return false;

  try {
    const payloadPart = token.split(".")[1];
    if (!payloadPart) return false;

    const normalized = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
    const payload = JSON.parse(window.atob(padded));
    return payload.token_type === "PENDING_EMAIL_VERIFICATION";
  } catch {
    return false;
  }
}

export default function RegistrationGuard() {
  const dispatch = useDispatch();
  const location = useLocation();
  const { accessToken } = useSelector((s) => s.auth);
  const registration = useSelector((s) => s.registration);
  const [checking, setChecking] = useState(true);

  const pendingVerification = useMemo(
    () => isPendingVerificationToken(accessToken),
    [accessToken],
  );

  useEffect(() => {
    let active = true;

    async function load() {
      if (!accessToken || pendingVerification) {
        if (active) setChecking(false);
        return;
      }

      try {
        const response = await authApi.status();
        if (active) dispatch(hydrateStatus(response.data));
      } catch {
        // Preserve the current local registration step when status is unavailable.
      } finally {
        if (active) setChecking(false);
      }
    }

    setChecking(true);
    load();

    return () => {
      active = false;
    };
  }, [accessToken, dispatch, pendingVerification]);

  const requested = routeStep[location.pathname] || "WELCOME";
  const requestedIndex = order.indexOf(requested);
  const currentStep = pendingVerification ? "VERIFICATION" : registration.step;
  const currentIndex = order.indexOf(currentStep);

  const target = useMemo(() => {
    if (requestedIndex <= currentIndex) return null;
    return pathFor(currentStep);
  }, [requestedIndex, currentIndex, currentStep]);

  if (checking) {
    return (
      <Center minH="100vh">
        <Spinner size="xl" />
      </Center>
    );
  }

  // A pending token can access only the email verification screen in this flow.
  if (pendingVerification && location.pathname !== VERIFICATION_PATH) {
    return <Navigate to={VERIFICATION_PATH} replace />;
  }

  // Once the registration step has advanced beyond verification, do not reopen it.
  if (
    !pendingVerification &&
    location.pathname === VERIFICATION_PATH &&
    registration.step !== "VERIFICATION"
  ) {
    return <Navigate to={pathFor(registration.step)} replace />;
  }

  if (registration.step === "CONFIRMATION") {
    if (location.pathname !== "/register/confirmation") {
      return <Navigate to="/register/confirmation" replace />;
    }
  }

  if (target) return <Navigate to={target} replace />;

  return <Outlet />;
}
