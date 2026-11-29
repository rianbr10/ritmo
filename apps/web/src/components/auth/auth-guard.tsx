import { useEffect, useRef, useState } from "react";

import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import { LoaderCircle } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

import { useSession } from "../../lib/auth-client";
import { ApiError } from "../../lib/api";

import {
  isSigningOut,
  setSigningOut,
  rememberSession,
  forgetSession,
  hadSession,
} from "../../lib/session-state";

import { useOnlineStatus } from "../../hooks/use-online-status";

import { Button } from "../ui/button";
import { Banner } from "../ui/banner";

export function SessionLoading() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-background">
      <LoaderCircle
        size={24}
        strokeWidth={1.5}
        className="animate-spin text-primary motion-reduce:animate-none"
        aria-label="Carregando"
        role="status"
      />
    </main>
  );
}

function SessionError({
  onRetry,
}: {
  onRetry: () => void;
}) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-5">
      <div className="w-full max-w-100 space-y-4">
        <Banner variant="error">
          Sem conexão. Confira a internet e tente de novo.
        </Banner>

        <Button
          variant="secondary"
          className="w-full"
          onClick={onRetry}
        >
          Tentar novamente
        </Button>
      </div>
    </main>
  );
}

export function ProtectedRoute() {
  const location = useLocation();
  const queryClient = useQueryClient();
  const online = useOnlineStatus();

  const {
    data,
    error,
    isPending,
    refetch,
  } = useSession();

  const userId = data?.user.id ?? null;

  const [authenticatedUser, setAuthenticatedUser] =
    useState<string | null>(userId);

  const [previousSession] = useState(hadSession);

  const [unauthorized, setUnauthorized] =
    useState(false);

  const wasOffline = useRef(!online);

  if (userId && userId !== authenticatedUser) {
    setAuthenticatedUser(userId);
  }

  useEffect(() => {
    if (userId && !isSigningOut()) {
      rememberSession();
    }
  }, [userId]);

  useEffect(() => {
    return queryClient
      .getQueryCache()
      .subscribe((event) => {
        if (isSigningOut()) return;

        const queryError = event.query.state.error;

        if (
          event.query.queryKey[0] === "dashboard" &&
          event.query.queryKey[1] === authenticatedUser &&
          queryError instanceof ApiError &&
          queryError.status === 401
        ) {
          setUnauthorized(true);
        }
      });
  }, [queryClient, authenticatedUser]);

  useEffect(() => {
    if (online && wasOffline.current) {
      void refetch();
    }

    wasOffline.current = !online;
  }, [online, refetch]);

  const sessionEnded =
    !userId &&
    !isPending &&
    !error &&
    online;

  useEffect(() => {
    if (sessionEnded || unauthorized) {
      forgetSession();
      queryClient.clear();
    }
  }, [sessionEnded, unauthorized, queryClient]);

  useEffect(() => {
    if (unauthorized && !isSigningOut()) {
      void refetch();
    }
  }, [unauthorized, refetch]);

  if (isSigningOut() && !userId) {
    return <Navigate to="/entrar" replace />;
  }

  if (unauthorized) {
    return (
      <Navigate
        to="/entrar?session=expired"
        replace
      />
    );
  }

  if (userId) {
    return <Outlet />;
  }

  if (
    authenticatedUser &&
    (!online || isPending || error)
  ) {
    return <Outlet />;
  }

  if (isPending) {
    return <SessionLoading />;
  }

  if (error || !online) {
    return (
      <SessionError
        onRetry={() => void refetch()}
      />
    );
  }

  const expired =
    sessionEnded &&
    Boolean(previousSession || authenticatedUser);

  return (
    <Navigate
      to={
        expired
          ? "/entrar?session=expired"
          : "/entrar"
      }
      state={{ from: location.pathname }}
      replace
    />
  );
}

export function GuestRoute() {
  const {
    data,
    error,
    isPending,
    refetch,
  } = useSession();

  const settled = !isPending && !error;

  const [initialized, setInitialized] =
    useState(settled);

  if (settled && !initialized) {
    setInitialized(true);
  }

  useEffect(() => {
    if (settled && !data?.user) {
      setSigningOut(false);
    }
  }, [settled, data?.user]);

  if (data?.user) {
    return <Navigate to="/" replace />;
  }

  if (!initialized && isPending) {
    return <SessionLoading />;
  }

  if (!initialized && error) {
    return (
      <SessionError
        onRetry={() => void refetch()}
      />
    );
  }

  return <Outlet />;
}