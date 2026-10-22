import React, { useEffect } from "react";
import { Center, Spinner } from "@chakra-ui/react";
import { useDispatch, useSelector } from "react-redux";

import AppRoutes from "./routes/AppRoutes";
import { authApi } from "./api/authApi";
import { setAuth, setAuthReady, clearAuth } from "./store/authSlice";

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
