import React, { useEffect } from "react";
import { Center, Spinner } from "@chakra-ui/react";
import { useDispatch, useSelector } from "react-redux";

import AppRoutes from "./routes/AppRoutes";
import { authApi } from "./api/authApi";
import { setAuth, setAuthReady, clearAuth } from "./store/authSlice";

function isPendingVerificationToken(token) {
  try {
    const payload = JSON.parse(
      atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")),
    );

    return payload.token_type === "PENDING_EMAIL_VERIFICATION";
  } catch {
    return false;
  }
}

export default function App() {
  const dispatch = useDispatch();
  const { accessToken, authReady } = useSelector((state) => state.auth);

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      if (!accessToken) {
        if (active) {
          dispatch(clearAuth());
          dispatch(setAuthReady(true));
        }
        return;
      }

      // IMPORTANT: Keep pending verification token.
      // Do not call /auth/me with this token.
      if (isPendingVerificationToken(accessToken)) {
        if (active) {
          dispatch(setAuthReady(true));
        }
        return;
      }

      try {
        const response = await authApi.me();

        if (!active) return;

        const user = response.data;

        if (!user?.role) {
          dispatch(clearAuth());
          return;
        }

        dispatch(setAuth({ accessToken, user }));
        dispatch(setAuthReady(true));
      } catch {
        if (active) {
          dispatch(clearAuth());
        }
      } finally {
        if (active) {
          dispatch(setAuthReady(true));
        }
      }
    }

    bootstrap();

    return () => {
      active = false;
    };
  }, [dispatch, accessToken]);

  if (!authReady) {
    return (
      <Center minH="100vh">
        <Spinner size="xl" />
      </Center>
    );
  }

  return <AppRoutes />;
}
