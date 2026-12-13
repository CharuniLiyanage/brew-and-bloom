import { useEffect, useRef, useState } from "react";

import useAuthStore from "../../store/authStore";
import CoffeeLoader from "../common/CoffeeLoader";

export default function AuthInitializer({ children }) {
  const checkAuth = useAuthStore(
    (state) => state.checkAuth
  );

  const [isInitializing, setIsInitializing] =
    useState(true);

  const initializationPromise = useRef(null);

  useEffect(() => {
    let active = true;

    if (!initializationPromise.current) {
      initializationPromise.current = checkAuth();
    }

    const initializeAuth = async () => {
      try {
        await initializationPromise.current;
      } catch {
        useAuthStore.getState().logout();
      } finally {
        if (active) {
          setIsInitializing(false);
        }
      }
    };

    initializeAuth();

    return () => {
      active = false;
    };
  }, [checkAuth]);

  if (isInitializing) {
    return (
      <CoffeeLoader
        fullScreen
        message="Preparing your coffee experience..."
      />
    );
  }

  return children;
}