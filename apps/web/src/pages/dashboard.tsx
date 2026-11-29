import { useState } from "react";
import { Plus } from "lucide-react";

import {
    Link,
    useNavigate,
} from "react-router-dom";

import { useQueryClient } from "@tanstack/react-query";

import { Logo } from "../components/ui/logo";
import { Avatar } from "../components/ui/avatar";
import { Button } from "../components/ui/button";
import { Progress } from "../components/ui/progress";
import { Chip } from "../components/ui/chip";
import { Banner } from "../components/ui/banner";
import { HistoryItem } from "../components/ui/history-item";
import { Toast } from "../components/ui/toast";

import { EmptyState } from "../components/dashboard/empty-state";
import { CreateGoalDrawer } from "../components/dashboard/create-goal-drawer";
import { WeekComplete } from "../components/dashboard/week-complete";
import { OfflineBanner } from "../components/dashboard/offline-banner";

import {
    useSession,
    signOut,
} from "../lib/auth-client";

import { useDashboard } from "../hooks/use-dashboard";
import { useDashboardActions } from "../hooks/use-dashboard-actions";

import {
    formatWeek,
    formatTime,
    formatHistoryDate,
} from "../lib/dates";

import type { HistoryEntry } from "../types/dashboard";

export function DashboardPage() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const { data: session } = useSession();
    const dashboard = useDashboard();

    const actions = useDashboardActions(
        session?.user.id ?? "",
    );

    const [createOpen, setCreateOpen] =
        useState(false);

    const [menuOpen, setMenuOpen] =
        useState(false);

    const data = dashboard.data;
    const offline = dashboard.offline;
    const blocked = actions.busy || offline;

    const hasGoals = Boolean(data?.goals.length);

    const groupedHistory =
        data?.history.reduce<
            Record<string, HistoryEntry[]>
        >(
            (groups, entry) => {
                (groups[entry.completionDate] ??= [])
                    .push(entry);

                return groups;
            },
            {},
        ) ?? {};

    async function handleSignOut() {
        if (blocked) return;

        const { error } = await signOut();

        if (error) return;

        queryClient.clear();

        navigate("/entrar", {
            replace: true,
        });
    }

    function openCreate() {
        if (!blocked) {
            setCreateOpen(true);
        }
    }

    function handleCreated(goal: {
        id: string;
        title: string;
        target: number;
    }) {
        setCreateOpen(false);

        actions.goalCreated(goal);
    }

    return (
        <main className="min-h-dvh bg-background">
            <div className="mx-auto w-full max-w-270 px-5 pt-6 pb-28 md:pt-10 md:pb-12">

                <header className="flex items-center justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-2">
                        {hasGoals && data ? (
                            <>
                                <Logo variant="icon" />

                                <h1 className="text-lg leading-6 font-medium">
                                    {formatWeek(
                                        data.week.start,
                                        data.week.end,
                                    )}
                                </h1>
                            </>
                        ) : (
                            <Logo />
                        )}
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                        {hasGoals && (
                            <Button
                                className="hidden! min-h-10! py-2! md:inline-flex!"
                                icon={
                                    <Plus
                                        size={16}
                                        strokeWidth={1.5}
                                    />
                                }
                                disabled={blocked}
                                onClick={openCreate}
                            >
                                Cadastrar meta
                            </Button>
                        )}

                        <div className="relative">
                            <button
                                type="button"
                                aria-label="Menu da conta"
                                aria-expanded={menuOpen}
                                onClick={() =>
                                    setMenuOpen(
                                        (current) => !current,
                                    )
                                }
                                className="rounded-full"
                            >
                                <Avatar
                                    name={
                                        session?.user.name ??
                                        "Usuário"
                                    }
                                />
                            </button>

                            {menuOpen && (
                                <>
                                    <button
                                        type="button"
                                        aria-label="Fechar menu"
                                        className="fixed inset-0 z-20 cursor-default"
                                        onClick={() =>
                                            setMenuOpen(false)
                                        }
                                    />

                                    <div className="absolute top-full right-0 z-30 mt-2 w-56 rounded-md border border-border bg-[#111113] p-2 shadow-lg">
                                        <div className="border-b border-border px-3 py-3">
                                            <p className="truncate text-sm font-medium">
                                                {session?.user.name}
                                            </p>

                                            <p className="truncate text-xs text-muted">
                                                {session?.user.email}
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            disabled={blocked}
                                            className="mt-1 w-full rounded-sm px-3 py-2 text-left text-sm hover:bg-surface disabled:text-disabled"
                                            onClick={handleSignOut}
                                        >
                                            Sair
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                {offline && (
                    <div className="mt-6 md:mt-8">
                        <OfflineBanner
                            page="dashboard"
                            lastSyncedAt={
                                dashboard.lastSyncedAt
                            }
                        />
                    </div>
                )}

                {dashboard.isPending && !offline && (
                    <div
                        role="status"
                        aria-label="Carregando sua semana"
                        className="mt-10 animate-pulse space-y-6 motion-reduce:animate-none"
                    >
                        <div className="h-2 rounded-full bg-surface" />

                        <div className="h-5 w-3/4 rounded bg-surface" />

                        <div className="flex flex-wrap gap-2">
                            {Array.from(
                                { length: 6 },
                                (_, index) => (
                                    <div
                                        key={index}
                                        className="h-9 w-36 rounded-full bg-surface"
                                    />
                                ),
                            )}
                        </div>
                    </div>
                )}

                {dashboard.isError && !data && !offline && (
                    <div className="mt-8 space-y-4">
                        <Banner variant="error">
                            Não deu pra carregar sua semana.
                            Confira a conexão e tente de novo.
                        </Banner>

                        <Button
                            variant="secondary"
                            onClick={() =>
                                void dashboard.refetch()
                            }
                        >
                            Tentar novamente
                        </Button>
                    </div>
                )}

                {data && !hasGoals && (
                    <EmptyState
                        disabled={blocked}
                        onCreate={openCreate}
                    />
                )}

                {data && hasGoals && (
                    <div className="mt-6 grid gap-6 md:mt-8 md:grid-cols-[minmax(0,400px)_minmax(0,1fr)] md:gap-16">

                        <section className="min-w-0">
                            <Progress
                                completed={
                                    data.progress.totalCompleted
                                }
                                total={
                                    data.progress.totalTarget
                                }
                            />

                            {data.progress.isComplete && (
                                <WeekComplete
                                    total={
                                        data.progress.totalTarget
                                    }
                                    weekEnd={data.week.end}
                                />
                            )}

                            <div className="mt-6 border-t border-border pt-6">
                                <div className="flex flex-wrap gap-2">
                                    {data.goals.map((goal) => (
                                        <Chip
                                            key={goal.id}
                                            title={goal.title}
                                            completed={goal.completed}
                                            target={goal.target}
                                            completedToday={
                                                goal.completedToday &&
                                                !offline
                                            }
                                            disabled={blocked}
                                            onClick={() => {
                                                if (!blocked) {
                                                    void actions.mark(goal);
                                                }
                                            }}
                                        />
                                    ))}
                                </div>

                                <Link
                                    to="/metas"
                                    className="mt-6 inline-block text-sm text-muted underline underline-offset-2 hover:text-foreground"
                                >
                                    Gerenciar metas
                                </Link>
                            </div>
                        </section>

                        <section className="min-w-0 md:border-l md:border-surface md:pl-16">
                            <h2 className="text-xl leading-7 font-semibold">
                                Sua semana
                            </h2>

                            {data.history.length === 0 ? (
                                <p className="mt-3 text-base leading-6 text-muted">
                                    Você ainda não completou nenhuma
                                    meta nesta semana. Quando fizer
                                    uma, toque nela aqui em cima.
                                </p>
                            ) : (
                                <div className="mt-6 space-y-6">
                                    {Object.entries(
                                        groupedHistory,
                                    ).map(([date, entries]) => {
                                        const label =
                                            formatHistoryDate(
                                                date,
                                                data.week.today,
                                            );

                                        return (
                                            <div
                                                key={date}
                                                className="space-y-3"
                                            >
                                                <h3 className="flex items-baseline gap-2">
                                                    <span className="text-base font-medium">
                                                        {label.title}
                                                    </span>

                                                    <span className="text-xs text-muted">
                                                        ({label.description})
                                                    </span>
                                                </h3>

                                                {entries.map((entry) => (
                                                    <HistoryItem
                                                        key={entry.id}
                                                        title={entry.title}
                                                        time={formatTime(
                                                            entry.completedAt,
                                                        )}
                                                        disabled={
                                                            blocked ||
                                                            entry.id.startsWith(
                                                                "optimistic-",
                                                            )
                                                        }
                                                        onUndo={() => {
                                                            if (!blocked) {
                                                                void actions.undo(
                                                                    entry.id,
                                                                );
                                                            }
                                                        }}
                                                    />
                                                ))}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </section>

                        <div className="fixed inset-x-0 bottom-0 z-10 border-t border-border bg-background px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] md:hidden">
                            <Button
                                className="w-full"
                                icon={
                                    <Plus
                                        size={18}
                                        strokeWidth={1.5}
                                    />
                                }
                                disabled={blocked}
                                onClick={openCreate}
                            >
                                Cadastrar meta
                            </Button>
                        </div>
                    </div>
                )}
            </div>

            <CreateGoalDrawer
                open={createOpen}
                onClose={() =>
                    setCreateOpen(false)
                }
                onCreated={handleCreated}
            />

            {actions.toast && !offline && (
                <div className="fixed inset-x-5 bottom-24 z-50 flex justify-center md:bottom-6">
                    <Toast
                        message={actions.toast.message}
                        variant={actions.toast.variant}
                        actionLabel={
                            actions.toast.actionLabel
                        }
                        onAction={
                            actions.toast.onAction
                        }
                    />
                </div>
            )}
        </main>
    );
}