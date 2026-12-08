import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";

import { ROUTES } from "./routePaths";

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

export default function PublicRoute() {
  const { accessToken, user } = useSelector((state) => state.auth);

  if (!accessToken) {
    return <Outlet />;
  }

  // A user with a pending token must finish email verification first.
  if (isPendingVerificationToken(accessToken)) {
    return <Navigate to={ROUTES.REGISTER_VERIFICATION} replace />;
  }

  // Keep employer users in the employer application.
  if (user?.role === "COMPANY") {
    return <Navigate to={ROUTES.EMPLOYER} replace />;
  }

  if (user?.role === "ADMIN") {
    return <Navigate to={ROUTES.ADMIN} replace />;
  }

  return <Navigate to={ROUTES.CANDIDATE} replace />;
}
