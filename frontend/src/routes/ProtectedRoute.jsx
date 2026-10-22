import React from "react";
import { Center, Spinner } from "@chakra-ui/react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

import { ROUTES } from "./routePaths";

export default function ProtectedRoute() {
  const { accessToken, user, authReady } = useSelector((state) => state.auth);

  const location = useLocation();

  // Wait until authentication restoration is complete.
  if (!authReady) {
    return (
      <Center minH="100vh">
        <Spinner size="xl" />
      </Center>
    );
  }

  // Redirect users who are not logged in.
  if (!accessToken) {
    return (
      <Navigate to={ROUTES.LOGIN} replace state={{ from: location.pathname }} />
    );
  }

  // Employers must use the employer workspace.
  if (user?.role === "COMPANY") {
    return <Navigate to={ROUTES.EMPLOYER} replace />;
  }

  return <Outlet />;
}
