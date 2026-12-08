import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";

import { ROUTES } from "./routePaths";

function getTokenRole(token) {
  if (!token) return null;

  try {
    const payloadPart = token.split(".")[1];
    const normalized = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");

    return JSON.parse(window.atob(padded)).role || null;
  } catch {
    return null;
  }
}

export default function AdminRoute() {
  const { accessToken, user } = useSelector((state) => state.auth);

  if (!accessToken) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  const role = user?.role || getTokenRole(accessToken);

  if (role !== "ADMIN") {
    return <Navigate to={ROUTES.CANDIDATE} replace />;
  }

  return <Outlet />;
}
