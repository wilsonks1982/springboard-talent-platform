import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Center, Spinner } from "@chakra-ui/react";
import { useSelector } from "react-redux";

export default function EmployerRoute() {
  const location = useLocation();
  const { accessToken, user, authReady } = useSelector((state) => state.auth);

  if (!authReady) {
    return (
      <Center minH="100vh">
        <Spinner size="xl" />
      </Center>
    );
  }

  if (!accessToken) {
    return (
      <Navigate
        to="/employer/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  if (user?.role !== "COMPANY") {
    return <Navigate to="/candidate" replace />;
  }

  return <Outlet />;
}
