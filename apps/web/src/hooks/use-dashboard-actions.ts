import {
    useEffect,
    useRef,
    useState,
} from "react";

import { useQueryClient } from "@tanstack/react-query";

import { api, ApiError } from "../lib/api";
import { rebuildDashboard } from "../lib/dashboard-state";
import { dashboardKey } from "./use-dashboard";

import type {
    DashboardData,
    WeeklyGoal,
    HistoryEntry,
} from "../types/dashboard";

interface DashboardToast {
    message: string;
    variant: "success" | "error";
    actionLabel?: string;
    onAction?: () => void;
}

interface CompletionResponse {
    completion: {
        id: string;
        goalId: string;
        completionDate: string;
        completedAt: string;
    };
    completed: number;
    target: number;
}

export function useDashboardActions(userId: string) {
    const queryClient = useQueryClient();
    const key = dashboardKey(userId);

    const [busy, setBusy] = useState(false);

    const [toast, setToast] =
        useState<DashboardToast | null>(null);

    const locked = useRef(false);

    const toastTimer =
        useRef<ReturnType<typeof setTimeout> | null>(
            null,
        );

    useEffect(() => {
        return () => {
            if (toastTimer.current !== null) {
                clearTimeout(toastTimer.current);
            }
        };
    }, []);

    function dismissToast() {
        if (toastTimer.current !== null) {
            clearTimeout(toastTimer.current);
            toastTimer.current = null;
        }

        setToast(null);
    }

    function showToast(
        value: DashboardToast,
        duration = 6000,
    ) {
        dismissToast();

        setToast(value);

        if (duration > 0) {
            toastTimer.current = setTimeout(() => {
                setToast(null);
                toastTimer.current = null;
            }, duration);
        }
    }

    function begin() {
        if (locked.current || !userId) {
            return false;
        }

        locked.current = true;
        setBusy(true);

        return true;
    }

    function finish() {
        locked.current = false;
        setBusy(false);
    }

    async function refresh() {
        await queryClient.invalidateQueries({
            queryKey: key,
            exact: true,
        });
    }

    async function mark(goal: WeeklyGoal) {
        if (!begin()) return;

        let previous: DashboardData | undefined;

        try {
            await queryClient.cancelQueries({
                queryKey: key,
                exact: true,
            });

            previous =
                queryClient.getQueryData<DashboardData>(key);

            if (!previous) return;

            const current = previous.goals.find(
                (item) => item.id === goal.id,
            );

            if (!current?.canComplete) return;

            const optimistic: HistoryEntry = {
                id: `optimistic-${crypto.randomUUID()}`,
                goalId: goal.id,
                title: current.title,
                completionDate: previous.week.today,
                completedAt: new Date().toISOString(),
            };

            queryClient.setQueryData(
                key,
                rebuildDashboard(previous, [
                    optimistic,
                    ...previous.history,
                ]),
            );

            const result = await api<CompletionResponse>(
                `/api/completions/${goal.id}`,
                {
                    method: "POST",
                },
            );

            const confirmed: HistoryEntry = {
                ...result.completion,
                title: current.title,
            };

            queryClient.setQueryData<DashboardData>(
                key,
                (cached) => {
                    if (!cached) return cached;

                    return rebuildDashboard(
                        cached,
                        cached.history.map((entry) =>
                            entry.id === optimistic.id
                                ? confirmed
                                : entry,
                        ),
                    );
                },
            );

            const completed = result.completed;
            const target = result.target;

            showToast({
                variant: "success",
                message:
                    completed >= target
                        ? `"${current.title}" fechada nesta semana`
                        : `"${current.title}" concluída · ${completed} de ${target}`,
                actionLabel: "Desfazer",
                onAction: () => {
                    void undo(confirmed.id);
                },
            });

            await refresh();
        } catch (error) {
            if (previous) {
                queryClient.setQueryData(key, previous);
            }

            if (
                error instanceof ApiError &&
                error.code === "WEEKLY_TARGET_REACHED"
            ) {
                showToast(
                    {
                        variant: "error",
                        message: `Você já completou "${goal.title}" ${goal.target}x nesta semana.`,
                        actionLabel: "Entendi",
                        onAction: dismissToast,
                    },
                    0,
                );

                await refresh();
            } else if (
                error instanceof ApiError &&
                error.code === "ALREADY_COMPLETED"
            ) {
                showToast(
                    {
                        variant: "error",
                        message: `Você já completou "${goal.title}" hoje.`,
                        actionLabel: "Entendi",
                        onAction: dismissToast,
                    },
                    0,
                );

                await refresh();
            } else {
                showToast(
                    {
                        variant: "error",
                        message: `Não deu pra marcar "${goal.title}". Tente de novo.`,
                        actionLabel: "Tentar de novo",
                        onAction: () => {
                            void mark(goal);
                        },
                    },
                    0,
                );
            }
        } finally {
            finish();
        }
    }

    async function undo(completionId: string) {
        if (!begin()) return;

        let previous: DashboardData | undefined;

        try {
            await queryClient.cancelQueries({
                queryKey: key,
                exact: true,
            });

            previous =
                queryClient.getQueryData<DashboardData>(key);

            if (!previous) return;

            const exists = previous.history.some(
                (entry) => entry.id === completionId,
            );

            if (!exists) {
                dismissToast();
                return;
            }

            queryClient.setQueryData(
                key,
                rebuildDashboard(
                    previous,
                    previous.history.filter(
                        (entry) => entry.id !== completionId,
                    ),
                ),
            );

            await api<{ success: boolean }>(
                `/api/completions/${completionId}`,
                {
                    method: "DELETE",
                },
            );

            dismissToast();

            await refresh();
        } catch {
            if (previous) {
                queryClient.setQueryData(key, previous);
            }

            showToast(
                {
                    variant: "error",
                    message:
                        "Não deu pra desfazer. Tente de novo.",
                    actionLabel: "Tentar de novo",
                    onAction: () => {
                        void undo(completionId);
                    },
                },
                0,
            );
        } finally {
            finish();
        }
    }

    async function undoCreated(goalId: string) {
        if (!begin()) return;

        try {
            await api<{ success: boolean }>(
                `/api/goals/${goalId}`,
                {
                    method: "DELETE",
                },
            );

            dismissToast();

            await refresh();
        } catch {
            showToast(
                {
                    variant: "error",
                    message:
                        "Não deu pra desfazer. Tente de novo.",
                    actionLabel: "Tentar de novo",
                    onAction: () => {
                        void undoCreated(goalId);
                    },
                },
                0,
            );
        } finally {
            finish();
        }
    }

    function goalCreated(goal: {
        id: string;
        title: string;
        target: number;
    }) {
        showToast({
            variant: "success",
            message:
                `Meta cadastrada: ${goal.target}x por semana`,
            actionLabel: "Desfazer",
            onAction: () => {
                void undoCreated(goal.id);
            },
        });

        void refresh();
    }

    return {
        busy,
        toast,
        mark,
        undo,
        goalCreated,
        dismissToast,
    };
}