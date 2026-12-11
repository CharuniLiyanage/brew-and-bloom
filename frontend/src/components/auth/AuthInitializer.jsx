
import { useEffect, useRef, useState } from "react";
import { Coffee, LoaderCircle } from "lucide-react";

import useAuthStore from "../../store/authStore";

export default function AuthInitializer({ children }) {
  const checkAuth = useAuthStore((state) => state.checkAuth);

  const [isInitializing, setIsInitializing] = useState(true);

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
      <div
        role="status"
        className="flex min-h-[100svh] flex-col items-center justify-center bg-cream px-6"
      >
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-espresso shadow-premium">
          <Coffee
            size={36}
            className="text-caramel"
          />
        </div>

        <h1 className="mt-6 font-heading text-2xl font-bold tracking-tight text-espresso">
          Brew & Bloom
        </h1>

        <p className="mt-2 text-[10px] font-medium uppercase tracking-[0.2em] text-coffee">
          Every sip, a little happiness
        </p>

        <LoaderCircle
          size={24}
          className="mt-8 animate-spin text-coffee motion-reduce:animate-none"
        />

        <p className="mt-3 text-xs text-muted">
          Preparing your coffee experience...
        </p>
      </div>
    );
  }

  return children;
}
