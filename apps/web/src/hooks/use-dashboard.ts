import { useEffect } from "react";

import {
    useQuery,
    useQueryClient,
} from "@tanstack/react-query";

import { api } from "../lib/api";
import { useSession } from "../lib/auth-client";

import { useOnlineStatus } from "./use-online-status";

import type { DashboardData } from "../types/dashboard";

export const dashboardKey = (userId: string) =>
    ["dashboard", userId] as const;

const syncKey = (userId: string) =>
    ["dashboard-sync", userId] as const;

function getLocalDay() {
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Sao_Paulo",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(new Date());
}

export function useDashboard() {
    const queryClient = useQueryClient();

    const { data: session } = useSession();

    const userId = session?.user.id ?? "";

    const online = useOnlineStatus();

    const query = useQuery({
        queryKey: dashboardKey(userId),

        queryFn: async ({ signal }) => {
            const data = await api<DashboardData>(
                "/api/dashboard",
                {
                    signal,
                },
            );

            queryClient.setQueryData(
                syncKey(userId),
                Date.now(),
            );

            return data;
        },

        enabled: Boolean(userId),

        staleTime: 10_000,

        gcTime: Infinity,

        refetchOnWindowFocus: true,
        refetchOnReconnect: "always",
        refetchInterval: 60_000,
        refetchIntervalInBackground: false,

        retry: 1,
    });

    const sync = useQuery<number>({
        queryKey: syncKey(userId),

        queryFn: () =>
            queryClient.getQueryData<number>(
                syncKey(userId),
            ) ?? 0,

        enabled: false,

        staleTime: Infinity,
        gcTime: Infinity,
    });

    useEffect(() => {
        if (!userId || !online) return;

        let day = getLocalDay();

        function checkDay() {
            const currentDay = getLocalDay();

            if (currentDay !== day) {
                day = currentDay;

                void queryClient.invalidateQueries({
                    queryKey: dashboardKey(userId),
                    exact: true,
                });
            }
        }

        const interval = window.setInterval(
            checkDay,
            1000,
        );

        window.addEventListener("focus", checkDay);

        document.addEventListener(
            "visibilitychange",
            checkDay,
        );

        return () => {
            window.clearInterval(interval);

            window.removeEventListener(
                "focus",
                checkDay,
            );

            document.removeEventListener(
                "visibilitychange",
                checkDay,
            );
        };
    }, [userId, online, queryClient]);

    const connectionError =
        query.isError &&
        query.error instanceof TypeError;

    const offline =
        !online ||
        query.fetchStatus === "paused" ||
        connectionError;

    return {
        ...query,
        offline,
        lastSyncedAt: sync.data ?? 0,
    };
}